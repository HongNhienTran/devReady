import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { InterviewQuestion, InterviewSession, InterviewStreamEvent } from '@/types';
import { interviewService } from '@/services/interviewService';
import { VideoInterviewRoom } from '@/components/interview/VideoInterviewRoom';
import { TextInterviewRoom } from '@/components/interview/TextInterviewRoom';
import { FullscreenLockOverlay } from '@/components/interview/FullscreenLockOverlay';
import { useFullscreenProctoring } from '@/hooks/useFullscreenProctoring';
import { InterviewNavigationBlockedModal } from '@/components/interview/InterviewNavigationBlockedModal';
import { InterviewFinishConfirmModal } from '@/components/interview/InterviewFinishConfirmModal';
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
  const [isNavBlockedModalOpen, setIsNavBlockedModalOpen] = useState<boolean>(false);
  const [isFinishConfirmOpen, setIsFinishConfirmOpen] = useState<boolean>(false);
  const [actionErrorMessage, setActionErrorMessage] = useState<string | null>(null);

  // SSE Realtime State
  const [streamingText, setStreamingText] = useState<string>('');
  const [isStreaming, setIsStreaming] = useState<boolean>(false);

  // Fullscreen Anti-Cheat / Proctoring Hook
  const {
    isFullscreen,
    isLocked,
    violationCount,
    lastViolationReason,
    focusScore,
    exitFullscreen,
    resumeInterview,
  } = useFullscreenProctoring({
    enabled: !isLoading && !error && session !== null,
    maxViolations: 3,
  });

  // 1. Fetch Initial Session Data (Only show full-page loading on initial mount)
  const fetchSession = async (isInitial = false) => {
    if (!id) return;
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

      // Pick first unanswered question or latest
      if (data.questions && data.questions.length > 0) {
        const unanswered = data.questions.find((q) => !q.answer);
        setCurrentQuestion(unanswered || data.questions[data.questions.length - 1]);
      }
    } catch (err: any) {
      if (isInitial) {
        setError(err?.response?.data?.message || 'Không thể nạp dữ liệu phòng phỏng vấn.');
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

  // Luôn đảm bảo thoát toàn màn hình (F11) khi rời khỏi InterviewRoomPage
  useEffect(() => {
    return () => {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    };
  }, []);

  // Chặn hành vi click vào Header hoặc Footer khi đang trong phòng phỏng vấn
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Kiểm tra nếu click nằm trong thẻ header hoặc footer của trang
      const isHeaderOrFooter = target.closest('header, footer');
      if (isHeaderOrFooter) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        setIsNavBlockedModalOpen(true);
      }
    };

    // Lắng nghe ở capture phase để chặn ngay trước khi Link/Button trong header/footer kịp xử lý
    document.addEventListener('click', handleGlobalClick, true);

    return () => {
      document.removeEventListener('click', handleGlobalClick, true);
    };
  }, []);

  // 2. Connect to SSE Stream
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

          case 'SESSION_FINISHED':
          case 'INTERVIEW_COMPLETED':
            exitFullscreen().catch(() => {});
            navigate(`/interview/report/${id}`, { replace: true });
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

  // 3. Submit Answer
  const handleSubmitAnswer = async (answerText: string, durationSeconds: number) => {
    if (!id || !currentQuestion) return;
    setIsSubmitting(true);
    try {
      await interviewService.submitAnswer(id, {
        questionId: currentQuestion.id,
        answerText,
        durationSeconds,
      });

      // Refetch updated session with new answer & next question silently
      await fetchSession(false);
    } catch (err: any) {
      setActionErrorMessage(err?.response?.data?.message || 'Có lỗi xảy ra khi nộp câu trả lời.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // 4. Finish Interview - Mở Pop-up xác nhận thay thế window.confirm
  const handleFinishInterview = async () => {
    setIsFinishConfirmOpen(true);
  };

  // Edge AI Vision State (MediaPipe FaceMesh & MobileNet Attire)
  const [visionFocusScore, setVisionFocusScore] = useState<number | null>(null);
  const [visionAttireScore, setVisionAttireScore] = useState<number | null>(null);

  const handleVisionMetricsUpdate = (fScore: number, aScore: number) => {
    setVisionFocusScore(fScore);
    setVisionAttireScore(aScore);
  };

  // 5. Xác nhận kết thúc và nhận báo cáo đánh giá
  const handleConfirmFinish = async () => {
    if (!id) return;

    setIsSubmitting(true);
    try {
      // Thoát fullscreen an toàn trước khi chuyển trang báo cáo
      await exitFullscreen();

      const isText = session?.mode === 'TEXT_CHAT';
      // Kết hợp điểm Focus từ MediaPipe FaceMesh và F11 Kiosk Proctoring
      const calculatedFocusScore = isText
        ? 0
        : visionFocusScore !== null
          ? Math.min(Math.round(focusScore), Math.round(visionFocusScore))
          : Math.round(focusScore);

      const calculatedAttireScore = isText
        ? 0
        : visionAttireScore !== null
          ? Math.round(visionAttireScore)
          : 96.0;

      await interviewService.finishInterview(id, {
        focusScore: calculatedFocusScore,
        attireScore: calculatedAttireScore,
      });
      setIsFinishConfirmOpen(false);
      navigate(`/interview/report/${id}`, { replace: true });
    } catch (err: any) {
      setIsFinishConfirmOpen(false);
      setActionErrorMessage(err?.response?.data?.message || 'Không thể kết thúc phiên phỏng vấn. Vui lòng thử lại sau.');
    } finally {
      setIsSubmitting(false);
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

  return (
    <>
      {/* Màn che khóa giám sát toàn màn hình F11 chống gian lận */}
      <FullscreenLockOverlay
        isLocked={isLocked}
        violationCount={violationCount}
        maxViolations={3}
        lastViolationReason={lastViolationReason}
        focusScore={focusScore}
        onResume={resumeInterview}
        isInitialPrompt={!isFullscreen && violationCount === 0}
      />

      {/* Pop-up tối giản cảnh báo khi bấm vào Header hoặc Footer */}
      <InterviewNavigationBlockedModal
        isOpen={isNavBlockedModalOpen}
        onClose={() => setIsNavBlockedModalOpen(false)}
      />

      {/* Pop-up tối giản xác nhận kết thúc phỏng vấn sớm */}
      <InterviewFinishConfirmModal
        isOpen={isFinishConfirmOpen}
        onClose={() => setIsFinishConfirmOpen(false)}
        onConfirm={handleConfirmFinish}
        isLoading={isSubmitting}
      />

      {/* Pop-up tối giản thông báo lỗi khi thực hiện thao tác trong phòng */}
      <InterviewErrorModal
        isOpen={Boolean(actionErrorMessage)}
        onClose={() => setActionErrorMessage(null)}
        title="Thông báo phòng phỏng vấn"
        message={actionErrorMessage || ''}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-fadeIn">
        {session.mode === 'TEXT_CHAT' ? (
          <TextInterviewRoom
            session={session}
            currentQuestion={currentQuestion}
            streamingText={streamingText}
            isStreaming={isStreaming}
            onSubmitAnswer={handleSubmitAnswer}
            onFinishInterview={handleFinishInterview}
            isSubmitting={isSubmitting}
            violationCount={violationCount}
            focusScore={focusScore}
            isFullscreen={isFullscreen}
          />
        ) : (
          <VideoInterviewRoom
            session={session}
            currentQuestion={currentQuestion}
            streamingText={streamingText}
            isStreaming={isStreaming}
            onSubmitAnswer={handleSubmitAnswer}
            onFinishInterview={handleFinishInterview}
            isSubmitting={isSubmitting}
            violationCount={violationCount}
            focusScore={focusScore}
            isFullscreen={isFullscreen}
            onVisionMetricsUpdate={handleVisionMetricsUpdate}
          />
        )}
      </div>
    </>
  );
};
