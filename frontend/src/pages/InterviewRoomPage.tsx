import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { InterviewQuestion, InterviewSession, InterviewStreamEvent } from '@/types';
import { interviewService } from '@/services/interviewService';
import { VideoInterviewRoom } from '@/components/interview/VideoInterviewRoom';
import { TextInterviewRoom } from '@/components/interview/TextInterviewRoom';
import { FullscreenLockOverlay } from '@/components/interview/FullscreenLockOverlay';
import { useFullscreenProctoring } from '@/hooks/useFullscreenProctoring';
import { InterviewFinishConfirmModal } from '@/components/interview/InterviewFinishConfirmModal';
import { InterviewCancelConfirmModal } from '@/components/interview/InterviewCancelConfirmModal';
import { InterviewErrorModal } from '@/components/interview/InterviewErrorModal';
import { AlertTriangle, RefreshCw, ArrowLeft } from 'lucide-react';

export const InterviewRoomPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [session, setSession] = useState<InterviewSession | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<InterviewQuestion | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const isSubmittingRef = useRef<boolean>(false);
  const [isFinishConfirmOpen, setIsFinishConfirmOpen] = useState<boolean>(false);
  const [isAutoFinish, setIsAutoFinish] = useState<boolean>(false);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [isCancelConfirmOpen, setIsCancelConfirmOpen] = useState<boolean>(false);
  const [isCancelling, setIsCancelling] = useState<boolean>(false);
  const [actionErrorMessage, setActionErrorMessage] = useState<string | null>(null);
  const [coachHint, setCoachHint] = useState<{ keyPoints: string[]; approachTip: string } | null>(null);
  const [isLoadingHint, setIsLoadingHint] = useState<boolean>(false);
  const [transitionData, setTransitionData] = useState<{ transitionText: string; transitionAudioUrl?: string; timestamp?: number } | null>(null);
  const [isPreparingNextQuestion, setIsPreparingNextQuestion] = useState<boolean>(false);
  const isPreparingNextQuestionRef = useRef<boolean>(false);
  const [transitionsMap, setTransitionsMap] = useState<Record<string, string>>(() => {
    try {
      const stored = sessionStorage.getItem(`devready_transitions_${id}`);
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  const recordTransition = (questionId: string, text: string) => {
    setTransitionsMap((prev) => {
      const updated = { ...prev, [questionId]: text };
      try {
        sessionStorage.setItem(`devready_transitions_${id}`, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // Dọn toàn bộ dữ liệu tạm của phiên trong sessionStorage (dùng khi hủy phiên)
  const clearSessionStorage = () => {
    if (!id) return;
    try {
      [
        `devready_transitions_${id}`,
        `devready_focus_${id}`,
        `devready_attire_${id}`,
        `devready_kiosk_focus_${id}`,
        `devready_typed_questions_${id}`,
      ].forEach((key) => sessionStorage.removeItem(key));

      // Bản nháp câu trả lời theo từng câu hỏi: devready_draft_<sessionId>_<questionId>
      const draftPrefix = `devready_draft_${id}_`;
      for (let i = sessionStorage.length - 1; i >= 0; i--) {
        const key = sessionStorage.key(i);
        if (key && key.startsWith(draftPrefix)) {
          sessionStorage.removeItem(key);
        }
      }
    } catch {}
  };

  // SSE Realtime Streaming State (Typewriter effect)
  const [streamingText, setStreamingText] = useState<string>('');
  const [isStreaming, setIsStreaming] = useState<boolean>(false);

  // Edge AI Vision State (MediaPipe FaceMesh & MobileNet Attire)
  const [visionFocusScore, setVisionFocusScore] = useState<number | null>(null);
  const [visionAttireScore, setVisionAttireScore] = useState<number | null>(null);
  const [isTerminatedSession, setIsTerminatedSession] = useState<boolean>(false);

  const visionFocusScoreRef = useRef<number | null>(null);
  const visionAttireScoreRef = useRef<number | null>(null);
  const kioskFocusScoreRef = useRef<number>(100);

  const handleVisionMetricsUpdate = (fScore: number, aScore: number) => {
    visionFocusScoreRef.current = fScore;
    visionAttireScoreRef.current = aScore;
    setVisionFocusScore(fScore);
    setVisionAttireScore(aScore);
    if (id) {
      sessionStorage.setItem(`devready_focus_${id}`, String(fScore));
      sessionStorage.setItem(`devready_attire_${id}`, String(aScore));
    }
  };

  // Đình chỉ ngay lập tức khi phát hiện gian lận quá số lần quy định
  const handleMaxViolationsReached = async (reason: string, count: number) => {
    console.warn(`>>> [PROCTORING] Buổi phỏng vấn bị đình chỉ do vi phạm quy chế (${count}/3): ${reason}`);
    setIsTerminatedSession(true);
    if (!id) return;

    try {
      const isText = session?.mode === 'TEXT_CHAT';
      await exitFullscreen().catch(() => {});
      await interviewService.finishInterview(id, {
        focusScore: 0,
        attireScore: isText ? 0 : (visionAttireScore !== null ? Math.round(visionAttireScore) : 50.0),
      });
      setSession((prev) => (prev ? { ...prev, status: 'COMPLETED' } : null));
    } catch (err) {
      console.error('>>> Lỗi khi gửi kết quả đình chỉ buổi phỏng vấn:', err);
    }
  };

  // Modal xác nhận hủy cũng tạm dừng proctoring: Esc / rời fullscreen lúc này không tính vi phạm
  const isFinishing = isFinishConfirmOpen || isCancelConfirmOpen || isSubmitting || isFinished || isCancelling;

  // Fullscreen Anti-Cheat / Proctoring Hook (Tự động tắt khi hoàn thành sớm hoặc đang chấm điểm)
  const {
    isFullscreen,
    isLocked,
    violationCount,
    lastViolationReason,
    focusScore,
    isTerminated: proctoringTerminated,
    exitFullscreen,
    resumeInterview,
    allowExit,
  } = useFullscreenProctoring({
    enabled:
      !isLoading &&
      !error &&
      session !== null &&
      session.status !== 'COMPLETED' &&
      session.status !== 'CANCELLED' &&
      !isFinishing,
    maxViolations: 3,
    onMaxViolationsReached: handleMaxViolationsReached,
  });

  useEffect(() => {
    kioskFocusScoreRef.current = focusScore;
    if (id && focusScore !== undefined) {
      sessionStorage.setItem(`devready_kiosk_focus_${id}`, String(focusScore));
    }
  }, [id, focusScore]);

  // Helper kiểm tra câu hỏi đã được xử lý: đã trả lời hoặc đã bỏ qua (có điểm, kể cả 0)
  const isQuestionAnswered = (q: InterviewQuestion) => {
    if (!q.answer) return false;
    if (q.answer.skipped) return true;
    if (q.answer.score !== null && q.answer.score !== undefined) return true;
    if (q.answer.transcriptText && q.answer.transcriptText !== 'Chưa nhận được câu trả lời từ ứng viên.') return true;
    return false;
  };

  // 1. Fetch Initial Session Data
  const fetchSession = async (isInitial = false) => {
    if (!id) return;
    if (!isInitial && (isSubmittingRef.current || isPreparingNextQuestionRef.current)) {
      return;
    }
    if (isInitial) {
      setIsLoading(true);
      setError(null);
    }
    try {
      const data = await interviewService.getInterviewSession(id);
      setSession(data);

      if (data.status === 'COMPLETED') {
        await exitFullscreen();
        navigate(`/interview/report/${data.id}`, { replace: true });
        return;
      }

      // Phiên đã hủy: không có báo cáo, quay về trang phỏng vấn
      if (data.status === 'CANCELLED') {
        allowExit();
        clearSessionStorage();
        await exitFullscreen().catch(() => {});
        navigate('/interview', { replace: true });
        return;
      }

      // Chọn câu hỏi đầu tiên chưa trả lời để ứng viên thực hiện phỏng vấn (chỉ khi không đang chờ chuyển câu mượt)
      if (!isPreparingNextQuestionRef.current && data.questions && data.questions.length > 0) {
        const unanswered = data.questions.find((q) => !isQuestionAnswered(q));
        setCurrentQuestion(unanswered || data.questions[0]);
      }
    } catch (err: any) {
      if (isInitial) {
        setError((err?.success === false && err?.message) || err?.response?.data?.message || 'Không thể nạp dữ liệu phòng phỏng vấn.');
      }
    } finally {
      if (isInitial) {
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchSession(true);
  }, [id]);

  useEffect(() => {
    setCoachHint(null);
  }, [currentQuestion?.id]);

  // Luôn đảm bảo thoát toàn màn hình (F11) khi rời khỏi InterviewRoomPage
  useEffect(() => {
    return () => {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    };
  }, []);

  // 2. Connect to SSE Stream for Continuous Realtime Conversation
  useEffect(() => {
    if (!id) return;

    const unsubscribe = interviewService.subscribeSessionStream(
      id,
      (event: InterviewStreamEvent) => {
        const { type, data } = event;

        switch (type) {
          case 'CONNECTED':
            console.info('>>> [SSE] Phòng phỏng vấn kết nối thành công');
            break;

          case 'TRANSITION_START':
            if (data?.transitionText) {
              setTransitionData({
                transitionText: data.transitionText,
                transitionAudioUrl: data.transitionAudioUrl,
                timestamp: Date.now(),
              });
              if (data?.questionId) {
                recordTransition(data.questionId, data.transitionText);
              } else if (currentQuestion?.id) {
                recordTransition(currentQuestion.id, data.transitionText);
              }
            }
            break;

          case 'STAGE_CHANGED':
            if (session) {
              setSession((prev) =>
                prev
                  ? {
                      ...prev,
                      currentStage: data?.stage || prev.currentStage,
                      currentStageTitle: data?.stageTitle || prev.currentStageTitle,
                      progressPercentage: data?.progressPercentage ?? prev.progressPercentage,
                    }
                  : null
              );
            }
            break;

          case 'QUESTION_READY':
            setIsStreaming(false);
            setStreamingText('');
            if (data?.content) {
              setStreamingText(data.content);
            }
            fetchSession(false);
            break;

          case 'QUESTION_READY_CHUNK':
          case 'FOLLOW_UP_QUESTION_CHUNK':
            setIsStreaming(true);
            if (data?.accumulated) {
              setStreamingText(data.accumulated);
            }
            break;

          case 'QUESTION_READY_END':
          case 'FOLLOW_UP_QUESTION_END':
            setIsStreaming(false);
            if (data?.fullText) {
              setStreamingText(data.fullText);
            }
            break;

          case 'FOLLOW_UP_QUESTION':
            setStreamingText(data?.content || '');
            fetchSession(false);
            break;

          case 'SESSION_FINISHED':
          case 'INTERVIEW_COMPLETED':
            if (!isSubmittingRef.current) {
              allowExit();
              setIsAutoFinish(true);
              setIsFinishConfirmOpen(true);
              setIsSubmitting(true);
              exitFullscreen().catch(() => {});
              navigate(`/interview/report/${id}`, { replace: true });
            }
            break;

          default:
            break;
        }
      },
      (err) => {
        console.warn('>>> SSE Stream warning:', err);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [id]);

  // 3. Submit Answer - Xử lý gửi câu trả lời và đối thoại liên tục không gián đoạn
  const handleSubmitAnswer = async (
    answerText: string,
    durationSeconds: number,
    triggerType: 'VAD_SILENCE' | 'MANUAL_CLICK' = 'VAD_SILENCE',
    voice?: string,
    skipped = false
  ): Promise<boolean> => {
    if (!id || !currentQuestion || isSubmitting || isCancelling || isTerminatedSession || proctoringTerminated) return false;

    const answeredQuestion = currentQuestion;
    let delayNextQuestion = false;
    let isAnswerSaved = false;

    // Kiểm tra trước nếu đây là câu hỏi chưa trả lời cuối cùng trong danh sách
    const remainingUnanswered = session?.questions?.filter(
      (q) => q.id !== currentQuestion.id && !isQuestionAnswered(q)
    ) || [];
    const isLastQuestion = remainingUnanswered.length === 0;

    if (isLastQuestion) {
      allowExit();
      setIsAutoFinish(true);
      setIsFinishConfirmOpen(true);
    }
    isSubmittingRef.current = true;
    setIsSubmitting(true);

    try {
      // Gửi câu trả lời để hệ thống lưu và chấm điểm ngầm
      // Bỏ qua: không gửi nội dung đang gõ dở, backend lưu là không trả lời và không chấm AI
      const answerRes = await interviewService.submitAnswer(id, {
        questionId: answeredQuestion.id,
        answerText: skipped ? '' : answerText,
        durationSeconds,
        triggerType,
        voice,
        skipped,
      });
      isAnswerSaved = true;

      if (answerRes?.transitionText) {
        recordTransition(answeredQuestion.id, answerRes.transitionText);
        setTransitionData({
          transitionText: answerRes.transitionText,
          transitionAudioUrl: answerRes.transitionAudioUrl,
          timestamp: Date.now(),
        });
      }

      // Cập nhật session tức thì
      const updated = await interviewService.getInterviewSession(id);
      setSession(updated);

      // Khi backend xác nhận phiên đã hoàn tất hoặc đã trả lời xong câu cuối cùng
      const isCompleted = updated.status === 'COMPLETED' || isLastQuestion;
      if (isCompleted) {
        delayNextQuestion = true;
        allowExit();
        setIsAutoFinish(true);
        setIsFinishConfirmOpen(true);
        await exitFullscreen().catch(() => {});

        const isText = updated.mode === 'TEXT_CHAT';
        const liveVisionFocus = visionFocusScoreRef.current !== null ? visionFocusScoreRef.current : visionFocusScore;
        const liveVisionAttire = visionAttireScoreRef.current !== null ? visionAttireScoreRef.current : visionAttireScore;
        const liveKioskFocus = kioskFocusScoreRef.current;

        const calculatedFocusScore = isText
          ? 0
          : liveVisionFocus !== null
            ? Math.min(Math.round(liveKioskFocus), Math.round(liveVisionFocus))
            : Math.round(liveKioskFocus);

        const calculatedAttireScore = isText
          ? 0
          : liveVisionAttire !== null
            ? Math.round(liveVisionAttire)
            : 96.0;

        try {
          await interviewService.finishInterview(id, {
            focusScore: calculatedFocusScore,
            attireScore: calculatedAttireScore,
          });
        } catch (finishErr) {
          console.warn('>>> finishInterview upon completing last question error:', finishErr);
        }

        navigate(`/interview/report/${id}`, { replace: true });
        return true;
      }

      // Tìm câu hỏi tiếp theo chưa hoàn thành để chuyển câu mượt mà tại chỗ
      const nextUnanswered = updated.questions?.find((q) => !isQuestionAnswered(q));
      const nextQuestion = nextUnanswered || (updated.questions && updated.questions[Math.min(updated.currentQuestionIndex, updated.questions.length - 1)]);

      // Trong phỏng vấn Chat: câu chuyển tiếp (transition) PHẢI xuất hiện trước,
      // sau đó hiển thị hiệu ứng Devie đang soạn câu hỏi trong ~1.2s, rồi mới gõ từng chữ câu hỏi kế tiếp
      if (updated.mode === 'TEXT_CHAT' && answerRes?.transitionText && nextQuestion && nextQuestion.id !== answeredQuestion.id) {
        delayNextQuestion = true;
        setIsPreparingNextQuestion(true);
        isPreparingNextQuestionRef.current = true;
        setTimeout(() => {
          setCurrentQuestion(nextQuestion);
          setStreamingText('');
          setIsPreparingNextQuestion(false);
          isPreparingNextQuestionRef.current = false;
          isSubmittingRef.current = false;
          setIsSubmitting(false);
        }, 1200);
        return true;
      }

      if (nextQuestion) {
        setCurrentQuestion(nextQuestion);
        setStreamingText('');
      }
    } catch (err: any) {
      // Câu cuối gửi lỗi: đóng pop-up tổng hợp kết quả để ứng viên gửi lại
      if (isLastQuestion && !isAnswerSaved) {
        setIsFinishConfirmOpen(false);
        setIsAutoFinish(false);
      }
      setActionErrorMessage((err?.success === false && err?.message) || err?.response?.data?.message || 'Có lỗi xảy ra khi nộp câu trả lời.');
    } finally {
      if (!delayNextQuestion) {
        isSubmittingRef.current = false;
        setIsSubmitting(false);
      }
    }
    return isAnswerSaved;
  };

  // 4. Finish Interview - Mở Pop-up xác nhận thay thế window.confirm
  const handleFinishInterview = async () => {
    allowExit();
    setIsAutoFinish(false);
    setIsFinishConfirmOpen(true);
  };

  // 5. Xác nhận kết thúc và nhận báo cáo đánh giá
  const handleConfirmFinish = async () => {
    if (!id) return;

    allowExit();
    setIsFinished(true);
    setIsSubmitting(true);
    try {
      const isText = session?.mode === 'TEXT_CHAT';
      const liveVisionFocus = visionFocusScoreRef.current !== null ? visionFocusScoreRef.current : visionFocusScore;
      const liveVisionAttire = visionAttireScoreRef.current !== null ? visionAttireScoreRef.current : visionAttireScore;
      const liveKioskFocus = kioskFocusScoreRef.current;

      const calculatedFocusScore = isText
        ? 0
        : liveVisionFocus !== null
          ? Math.min(Math.round(liveKioskFocus), Math.round(liveVisionFocus))
          : Math.round(liveKioskFocus);

      const calculatedAttireScore = isText
        ? 0
        : liveVisionAttire !== null
          ? Math.round(liveVisionAttire)
          : 96.0;

      await interviewService.finishInterview(id, {
        focusScore: calculatedFocusScore,
        attireScore: calculatedAttireScore,
      });
      setSession((prev) => (prev ? { ...prev, status: 'COMPLETED' } : null));
      await exitFullscreen().catch(() => {});
      navigate(`/interview/report/${id}`, { replace: true });
    } catch (err: any) {
      setIsFinished(false);
      setIsSubmitting(false);
      setIsFinishConfirmOpen(false);
      setActionErrorMessage((err?.success === false && err?.message) || err?.response?.data?.message || 'Không thể kết thúc phiên phỏng vấn. Vui lòng thử lại sau.');
    }
  };

  // 6. Hủy phỏng vấn - Mở hộp xác nhận (không chấm điểm, không tạo báo cáo)
  const handleCancelInterview = () => {
    if (isSubmitting || isCancelling) return;
    setIsCancelConfirmOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (!id || isCancelling) return;

    // Cho phép rời fullscreen mà không bị tính là vi phạm giám sát
    allowExit();
    setIsCancelling(true);
    try {
      await interviewService.cancelInterview(id);
    } catch (err: any) {
      // Phiên đã hoàn thành trong lúc chờ (mã 4002 INTERVIEW_ALREADY_FINISHED): không hủy được, đưa ứng viên tới báo cáo
      // axiosClient reject bằng body ApiResponse ({ status, message }); vẫn đọc response.data phòng khi là AxiosError gốc
      const body = err?.response?.data ?? err;
      const message: string = body?.message || '';
      if (body?.status === 4002) {
        clearSessionStorage();
        await exitFullscreen().catch(() => {});
        navigate(`/interview/report/${id}`, { replace: true });
        return;
      }
      setIsCancelling(false);
      setIsCancelConfirmOpen(false);
      setActionErrorMessage(message || 'Không thể hủy phiên phỏng vấn. Vui lòng thử lại sau.');
      return;
    }

    clearSessionStorage();
    await exitFullscreen().catch(() => {});
    navigate('/interview', { replace: true });
  };

  const handleRequestHint = async () => {
    if (!id || !currentQuestion?.id) return;
    setIsLoadingHint(true);
    try {
      const res = await interviewService.generateQuestionHint(id, currentQuestion.id);
      setCoachHint(res);
    } catch {
      setActionErrorMessage('Không thể lấy gợi ý AI Coach lúc này.');
    } finally {
      setIsLoadingHint(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center gap-4 animate-fadeIn">
        <div className="w-12 h-12 rounded-2xl bg-brand-500/15 text-brand-600 dark:text-brand-400 flex items-center justify-center animate-bounce">
          <RefreshCw className="w-6 h-6 animate-spin" />
        </div>
        <div className="text-center space-y-1">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Đang kết nối phòng phỏng vấn AI Devie...
          </h2>
          <p className="text-xs text-slate-500">Đang chuẩn bị bộ câu hỏi và phòng thực hành</p>
        </div>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="max-w-md mx-auto my-16 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl text-center space-y-4 animate-scaleUp">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-500 mx-auto flex items-center justify-center">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Không tìm thấy phiên phỏng vấn</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">{error}</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/interview')}
          className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại trang chính</span>
        </button>
      </div>
    );
  }

  const isTerminated = proctoringTerminated || isTerminatedSession || violationCount >= 3;

  return (
    <>
      {/* Màn che khóa giám sát toàn màn hình F11 chống gian lận (Không kích hoạt khi đang hoàn thành sớm hoặc đang chấm điểm) */}
      <FullscreenLockOverlay
        isLocked={(isLocked || isTerminated) && !isFinishing}
        violationCount={violationCount}
        maxViolations={3}
        lastViolationReason={lastViolationReason}
        focusScore={isTerminated ? 0 : focusScore}
        onResume={resumeInterview}
        isInitialPrompt={!isFullscreen && violationCount === 0 && !isFinishing}
        isTerminated={isTerminated && !isFinishing}
        onViewReport={() => {
          exitFullscreen().catch(() => {});
          navigate(`/interview/report/${id}`, { replace: true });
        }}
        onExitSession={() => {
          exitFullscreen().catch(() => {});
          navigate('/interview', { replace: true });
        }}
      />


      {/* Hộp thông báo xác nhận kết thúc sớm & Đang tổng hợp kết quả khi xong phiên */}
      <InterviewFinishConfirmModal
        isOpen={isFinishConfirmOpen}
        onClose={() => {
          if (!isSubmitting) {
            setIsFinishConfirmOpen(false);
            setIsAutoFinish(false);
          }
        }}
        onConfirm={handleConfirmFinish}
        isLoading={isSubmitting}
        isAutoFinish={isAutoFinish}
      />

      {/* Hộp xác nhận hủy phiên: thoát ngay, không lưu điểm và không tạo báo cáo */}
      <InterviewCancelConfirmModal
        isOpen={isCancelConfirmOpen}
        onClose={() => {
          if (!isCancelling) setIsCancelConfirmOpen(false);
        }}
        onConfirm={handleConfirmCancel}
        isLoading={isCancelling}
      />

      {/* Pop-up tối giản thông báo lỗi khi thực hiện thao tác trong phòng */}
      <InterviewErrorModal
        isOpen={Boolean(actionErrorMessage)}
        onClose={() => setActionErrorMessage(null)}
        title="Thông báo phòng phỏng vấn"
        message={actionErrorMessage || ''}
      />

      <div
        className={
          session.mode === 'TEXT_CHAT'
            ? 'min-h-dvh w-full bg-slate-100 dark:bg-slate-950 overflow-x-hidden'
            : 'w-full overflow-x-hidden'
        }
      >
        <div className="w-full max-w-[1600px] 2xl:max-w-[1720px] mx-auto px-2.5 sm:px-4 lg:px-6 py-2 sm:py-3 space-y-4 animate-fadeIn overflow-x-hidden box-border">
          {session.mode === 'TEXT_CHAT' ? (
          <TextInterviewRoom
            session={session}
            currentQuestion={currentQuestion}
            onSubmitAnswer={handleSubmitAnswer}
            onFinishInterview={handleFinishInterview}
            onCancelInterview={handleCancelInterview}
            isSubmitting={isSubmitting}
            isPreparingNextQuestion={isPreparingNextQuestion}
            violationCount={violationCount}
            focusScore={focusScore}
            isFullscreen={isFullscreen}
            isOverlayBlocking={(isLocked || isTerminated) && !isFinishing}
            isTerminated={isTerminated}
            transitionData={transitionData}
            transitionsMap={transitionsMap}
            coachHint={coachHint}
            isLoadingHint={isLoadingHint}
            onRequestHint={handleRequestHint}
            onClearHint={() => setCoachHint(null)}
          />
        ) : (
          <VideoInterviewRoom
            session={session}
            currentQuestion={currentQuestion}
            streamingText={streamingText}
            isStreaming={isStreaming}
            onSubmitAnswer={handleSubmitAnswer}
            onFinishInterview={handleFinishInterview}
            onCancelInterview={handleCancelInterview}
            isSubmitting={isSubmitting}
            violationCount={violationCount}
            focusScore={focusScore}
            isFullscreen={isFullscreen}
            onVisionMetricsUpdate={handleVisionMetricsUpdate}
            isTerminated={isTerminated}
            transitionData={transitionData}
            coachHint={coachHint}
            isLoadingHint={isLoadingHint}
            onRequestHint={handleRequestHint}
            onClearHint={() => setCoachHint(null)}
          />
          )}
        </div>
      </div>
    </>
  );
};
