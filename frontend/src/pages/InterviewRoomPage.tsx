import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { InterviewQuestion, InterviewSession, InterviewStreamEvent } from '@/types';
import { interviewService } from '@/services/interviewService';
import { VideoInterviewRoom } from '@/components/interview/VideoInterviewRoom';
import { TextInterviewRoom } from '@/components/interview/TextInterviewRoom';
import { AlertTriangle, RefreshCw, ArrowLeft } from 'lucide-react';

export const InterviewRoomPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [session, setSession] = useState<InterviewSession | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<InterviewQuestion | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // SSE Realtime State
  const [streamingText, setStreamingText] = useState<string>('');
  const [isStreaming, setIsStreaming] = useState<boolean>(false);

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
      alert(err?.response?.data?.message || 'Có lỗi xảy ra khi nộp câu trả lời.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // 4. Finish Interview
  const handleFinishInterview = async () => {
    if (!id) return;
    const confirm = window.confirm('Bạn có chắc chắn muốn hoàn thành buổi phỏng vấn này và nhận báo cáo đánh giá?');
    if (!confirm) return;

    setIsSubmitting(true);
    try {
      const isText = session?.mode === 'TEXT_CHAT';
      await interviewService.finishInterview(id, isText ? { focusScore: 0, attireScore: 0 } : {
        focusScore: 94.0,
        attireScore: 96.0,
      });
      navigate(`/interview/report/${id}`, { replace: true });
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Không thể kết thúc phiên phỏng vấn.');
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
        />
      )}
    </div>
  );
};
