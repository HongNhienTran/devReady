import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  User,
  Clock,
  Code2,
  Sparkles,
  Check,
  AlertTriangle,
  Volume2,
  MessagesSquare,
  LogOut,
  SkipForward,
} from 'lucide-react';
import { InterviewQuestion, InterviewSession } from '@/types';
import { interviewService } from '@/services/interviewService';
import { FormattedInterviewContent } from './FormattedInterviewContent';
import { formatAnswerWithCode } from './InterviewCodeSnippetInput';
import { TextAnswerComposer } from './TextAnswerComposer';
import { InterviewQuestionBadges } from './InterviewQuestionBadges';
import { useAnswerDraft } from '@/hooks/useAnswerDraft';

/** Nội dung hiển thị phía ứng viên khi bỏ qua câu hỏi */
const SKIPPED_MESSAGE = 'Đã bỏ qua câu hỏi này';

interface TextInterviewRoomProps {
  session: InterviewSession;
  currentQuestion: InterviewQuestion | null;
  /** Trả về false khi câu trả lời chưa được lưu, để giữ nguyên bản nháp */
  onSubmitAnswer: (
    answerText: string,
    durationSeconds: number,
    triggerType?: 'VAD_SILENCE' | 'MANUAL_CLICK',
    voice?: string,
    skipped?: boolean
  ) => Promise<boolean>;
  onFinishInterview: () => Promise<void>;
  /** Mở hộp xác nhận hủy phiên phỏng vấn */
  onCancelInterview?: () => void;
  isSubmitting: boolean;
  isPreparingNextQuestion?: boolean;
  violationCount?: number;
  focusScore?: number;
  isFullscreen?: boolean;
  isOverlayBlocking?: boolean;
  isTerminated?: boolean;
  transitionData?: { transitionText: string; transitionAudioUrl?: string; timestamp?: number } | null;
  transitionsMap?: Record<string, string>;
  coachHint?: { keyPoints: string[]; approachTip: string } | null;
  isLoadingHint?: boolean;
  onRequestHint?: () => void;
  onClearHint?: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'DEVIE' | 'CANDIDATE';
  content: string;
  timestamp: string;
  isPending?: boolean;
  /** Tin nhắn của ứng viên khi bỏ qua câu hỏi */
  isSkipped?: boolean;
  /** Câu hỏi gắn với tin nhắn của Devie (để hiển thị nhãn loại câu hỏi) */
  question?: InterviewQuestion;
}

/** Câu đã được xử lý: đã trả lời hoặc đã bỏ qua (có điểm, kể cả 0) */
const hasRealAnswer = (q: InterviewQuestion): boolean => {
  if (!q.answer) return false;
  if (q.answer.skipped) return true;
  if (q.answer.score !== null && q.answer.score !== undefined) return true;
  if (q.answer.transcriptText && q.answer.transcriptText !== 'Chưa nhận được câu trả lời từ ứng viên.') {
    return true;
  }
  return false;
};

export const TextInterviewRoom: React.FC<TextInterviewRoomProps> = ({
  session,
  currentQuestion,
  onSubmitAnswer,
  onFinishInterview,
  onCancelInterview,
  isSubmitting,
  isPreparingNextQuestion = false,
  violationCount = 0,
  focusScore: _focusScore = 100,
  isFullscreen: _isFullscreen = true,
  isOverlayBlocking = false,
  isTerminated = false,
  transitionData: _transitionData,
  transitionsMap,
  coachHint,
  isLoadingHint = false,
  onRequestHint,
  onClearHint,
}) => {
  const [ttsRate, setTtsRate] = useState<'0.85' | '1.0' | '1.15'>('1.0');
  const [playingMsgId, setPlayingMsgId] = useState<string | null>(null);
  const ttsAudioRef = useRef<HTMLAudioElement | null>(null);

  const handlePlayMessageAudio = async (msgId: string, text: string) => {
    if (!text.trim()) return;
    if (playingMsgId === msgId && ttsAudioRef.current) {
      ttsAudioRef.current.pause();
      setPlayingMsgId(null);
      return;
    }
    setPlayingMsgId(msgId);
    try {
      const rateParam = ttsRate === '0.85' ? '-15%' : ttsRate === '1.15' ? '+15%' : '+0%';
      const blob = await interviewService.getTtsAudioStream(text, undefined, rateParam);
      const url = URL.createObjectURL(blob);
      if (ttsAudioRef.current) {
        ttsAudioRef.current.pause();
      }
      const audio = new Audio(url);
      ttsAudioRef.current = audio;
      audio.onended = () => {
        setPlayingMsgId(null);
        URL.revokeObjectURL(url);
      };
      audio.onerror = () => {
        setPlayingMsgId(null);
        URL.revokeObjectURL(url);
      };
      await audio.play();
    } catch {
      setPlayingMsgId(null);
    }
  };
  const storageKey = `devready_typed_questions_${session.id}`;

  const [typedQuestionIds, setTypedQuestionIds] = useState<Set<string>>(() => {
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return new Set<string>(parsed);
        }
      }
    } catch {}
    return new Set<string>();
  });

  const [typingText, setTypingText] = useState<string>('');
  const [optimisticAnswer, setOptimisticAnswer] = useState<{
    questionId: string;
    content: string;
    timestamp: string;
    isSkipped?: boolean;
  } | null>(null);

  const {
    text: inputText,
    code: codeSnippet,
    language: codeLanguage,
    setText: setInputText,
    setCode: setCodeSnippet,
    setLanguage: setCodeLanguage,
    clearDraft,
  } = useAnswerDraft(session.id, currentQuestion?.id || '');
  const [questionDuration, setQuestionDuration] = useState<number>(0);
  const [isListening, setIsListening] = useState<boolean>(false);

  const recognitionRef = useRef<any>(null);
  const isListeningRef = useRef<boolean>(false);
  const baseInputBeforeVoiceRef = useRef<string>('');
  const accumulatedVoiceTextRef = useRef<string>('');

  const stopVoiceDictation = useCallback(() => {
    isListeningRef.current = false;
    setIsListening(false);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }
  }, []);

  const toggleVoiceDictation = useCallback(() => {
    if (isListeningRef.current) {
      stopVoiceDictation();
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Trình duyệt của bạn không hỗ trợ nhận diện giọng nói. Vui lòng sử dụng Google Chrome hoặc Microsoft Edge.');
      return;
    }

    baseInputBeforeVoiceRef.current = inputText.trim();
    accumulatedVoiceTextRef.current = '';

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'vi-VN';
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: any) => {
      if (!isListeningRef.current) return;
      let interim = '';
      let newlyFinal = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const trans = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          newlyFinal += trans + ' ';
        } else {
          interim += trans;
        }
      }

      if (newlyFinal) {
        accumulatedVoiceTextRef.current += newlyFinal;
      }

      const spokenPart = (accumulatedVoiceTextRef.current + (interim ? ' ' + interim : ''))
        .replace(/\s+/g, ' ')
        .trim();
      const prefix = baseInputBeforeVoiceRef.current;
      const combined = prefix && spokenPart ? `${prefix} ${spokenPart}` : prefix || spokenPart;
      setInputText(combined);
    };

    recognition.onerror = (e: any) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        stopVoiceDictation();
      }
    };

    recognition.onend = () => {
      if (isListeningRef.current) {
        try {
          recognition.start();
        } catch {
          stopVoiceDictation();
        }
      }
    };

    try {
      recognitionRef.current = recognition;
      isListeningRef.current = true;
      setIsListening(true);
      recognition.start();
    } catch {
      stopVoiceDictation();
    }
  }, [inputText, setInputText, stopVoiceDictation]);

  useEffect(() => {
    return () => {
      stopVoiceDictation();
    };
  }, [stopVoiceDictation]);

  const greetingTimestampRef = useRef<string>(
    session.startedAt
      ? new Date(session.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );
  const chatContainerRef = useRef<HTMLDivElement | null>(null);

  const markQuestionTyped = useCallback(
    (questionId: string) => {
      setTypedQuestionIds((prev) => {
        if (prev.has(questionId)) return prev;
        const next = new Set(prev);
        next.add(questionId);
        try {
          sessionStorage.setItem(storageKey, JSON.stringify(Array.from(next)));
        } catch {}
        return next;
      });
    },
    [storageKey]
  );

  // Câu hỏi hiện tại chưa trả lời và đã sẵn sàng xuất hiện
  const activeUnansweredQuestion =
    currentQuestion && !hasRealAnswer(currentQuestion) && !isPreparingNextQuestion
      ? currentQuestion
      : null;

  const isCurrentQuestionTyped = activeUnansweredQuestion
    ? typedQuestionIds.has(activeUnansweredQuestion.id)
    : true;

  const isTypingQuestion = Boolean(
    activeUnansweredQuestion && !isCurrentQuestionTyped && !isOverlayBlocking && !isSubmitting
  );

  // Hiệu ứng gõ chữ (Typewriter) tuần tự cho câu hỏi mới: gõ đến hết 100% mới hiển thị bong bóng câu hỏi đầy đủ
  useEffect(() => {
    if (!activeUnansweredQuestion || isCurrentQuestionTyped || isOverlayBlocking || isSubmitting) {
      setTypingText('');
      return;
    }

    const targetId = activeUnansweredQuestion.id;
    const fullContent = activeUnansweredQuestion.content || '';
    if (!fullContent.trim()) {
      markQuestionTyped(targetId);
      return;
    }

    const tokens = fullContent.match(/\S+\s*/g) || [fullContent];
    const step = tokens.length > 120 ? Math.ceil(tokens.length / 80) : 1;
    const totalSteps = Math.ceil(tokens.length / step);
    const intervalMs = Math.max(18, Math.min(32, Math.floor(2200 / Math.max(1, totalSteps))));

    let currentIdx = Math.min(step, tokens.length);
    setTypingText(tokens.slice(0, currentIdx).join(''));

    const timer = setInterval(() => {
      if (currentIdx >= tokens.length) {
        clearInterval(timer);
        setTypingText('');
        markQuestionTyped(targetId);
        return;
      }
      currentIdx = Math.min(currentIdx + step, tokens.length);
      setTypingText(tokens.slice(0, currentIdx).join(''));
    }, intervalMs);

    return () => clearInterval(timer);
  }, [activeUnansweredQuestion?.id, isCurrentQuestionTyped, isOverlayBlocking, isSubmitting, markQuestionTyped]);

  // Xây dựng danh sách tin nhắn đồng bộ tức thì (không hiển thị câu hỏi đầy đủ khi đang chạy hiệu ứng gõ chữ)
  const messages = useMemo<ChatMessage[]>(() => {
    const list: ChatMessage[] = [
      {
        id: 'greeting',
        sender: 'DEVIE',
        content: `Xin chào! Tôi là Devie - Trợ lý Phỏng vấn Tuyển dụng Công nghệ cho vị trí ${session.position} (${session.level}). Chúng ta sẽ bắt đầu buổi phỏng vấn từng câu một nhé!`,
        timestamp: greetingTimestampRef.current,
      },
    ];

    if (session.questions && session.questions.length > 0) {
      for (const q of session.questions) {
        if (hasRealAnswer(q) && q.answer) {
          list.push({
            id: `q-${q.id}`,
            sender: 'DEVIE',
            content: q.content,
            question: q,
            timestamp: q.createdAt
              ? new Date(q.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : '',
          });

          list.push({
            id: `a-${q.answer.id || q.id}`,
            sender: 'CANDIDATE',
            content: q.answer.skipped ? SKIPPED_MESSAGE : q.answer.transcriptText,
            isSkipped: Boolean(q.answer.skipped),
            timestamp: q.answer.answeredAt
              ? new Date(q.answer.answeredAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : '',
          });

          const transitionContent = q.answer.transitionText || transitionsMap?.[q.id];
          if (transitionContent) {
            list.push({
              id: `trans-${q.answer.id || q.id}`,
              sender: 'DEVIE',
              content: transitionContent,
              timestamp: q.answer.answeredAt
                ? new Date(q.answer.answeredAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : '',
            });
          }
        } else if (currentQuestion && q.id === currentQuestion.id && !isPreparingNextQuestion) {
          // Chỉ hiển thị câu hỏi đầy đủ sau khi hiệu ứng gõ chữ hoàn tất 100%
          if (typedQuestionIds.has(q.id)) {
            list.push({
              id: `q-${q.id}`,
              sender: 'DEVIE',
              content: q.content,
              question: q,
              timestamp: q.createdAt
                ? new Date(q.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : '',
            });

            if (optimisticAnswer && optimisticAnswer.questionId === q.id) {
              list.push({
                id: `temp-${q.id}`,
                sender: 'CANDIDATE',
                content: optimisticAnswer.content,
                timestamp: optimisticAnswer.timestamp,
                isPending: true,
                isSkipped: optimisticAnswer.isSkipped,
              });
            }
          }
          break;
        }
      }
    }

    return list;
  }, [
    session.position,
    session.level,
    session.questions,
    currentQuestion,
    transitionsMap,
    isPreparingNextQuestion,
    typedQuestionIds,
    optimisticAnswer,
  ]);

  // Tự động cuộn xuống cuối mượt mà
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: isTypingQuestion ? 'auto' : 'smooth',
      });
    }
  }, [messages.length, typingText, isSubmitting, isPreparingNextQuestion, isTypingQuestion]);

  // Đặt lại bộ đếm thời gian và tắt mic thu âm khi chuyển câu hỏi mới hoặc bị đình chỉ
  useEffect(() => {
    setQuestionDuration(0);
    stopVoiceDictation();
  }, [currentQuestion?.id, isTerminated, stopVoiceDictation]);

  // Chỉ đếm thời gian trả lời sau khi câu hỏi đã hiển thị đầy đủ
  useEffect(() => {
    if (!currentQuestion || isPreparingNextQuestion || !isCurrentQuestionTyped || isOverlayBlocking) {
      return;
    }
    const timer = setInterval(() => {
      setQuestionDuration((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [currentQuestion?.id, isPreparingNextQuestion, isCurrentQuestionTyped, isOverlayBlocking]);

  const handleSend = async () => {
    stopVoiceDictation();
    const textToSend = formatAnswerWithCode(inputText, codeSnippet, codeLanguage);
    if (
      !textToSend.trim() ||
      !currentQuestion ||
      isSubmitting ||
      isPreparingNextQuestion ||
      isTypingQuestion
    ) {
      return;
    }

    const questionId = currentQuestion.id;
    setOptimisticAnswer({
      questionId,
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });

    try {
      // Chỉ xoá bản nháp khi câu trả lời đã được lưu; gửi lỗi thì nội dung vẫn còn trong khung soạn thảo
      const saved = await onSubmitAnswer(textToSend, questionDuration, 'MANUAL_CLICK');
      if (saved) clearDraft(questionId);
    } finally {
      setOptimisticAnswer(null);
    }
  };

  // Bỏ qua câu hỏi: không cần nội dung, xoá bản nháp và gửi dạng không trả lời
  const handleSkip = async () => {
    stopVoiceDictation();
    if (!currentQuestion || isSubmitting || isPreparingNextQuestion || isTypingQuestion || isTerminated) {
      return;
    }

    const questionId = currentQuestion.id;
    clearDraft(questionId);
    setOptimisticAnswer({
      questionId,
      content: SKIPPED_MESSAGE,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isSkipped: true,
    });

    try {
      await onSubmitAnswer('', questionDuration, 'MANUAL_CLICK', undefined, true);
    } finally {
      setOptimisticAnswer(null);
    }
  };

  // Hủy phỏng vấn: tắt mic và giọng đọc trước khi mở hộp xác nhận
  const handleCancel = () => {
    if (!onCancelInterview) return;
    stopVoiceDictation();
    if (ttsAudioRef.current) {
      ttsAudioRef.current.pause();
      setPlayingMsgId(null);
    }
    onCancelInterview();
  };

  const handleChangeText = (value: string) => {
    setInputText(value);
    if (isListeningRef.current) {
      baseInputBeforeVoiceRef.current = value.trim();
      accumulatedVoiceTextRef.current = '';
    }
  };

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const questionNumber = currentQuestion?.orderIndex || session.currentQuestionIndex + 1;
  const totalQuestions = session.totalQuestions || session.questions?.length || 5;
  const answeredCount = session.questions?.filter(hasRealAnswer).length || 0;
  const progress = Math.min(100, Math.round((answeredCount / totalQuestions) * 100));

  return (
    <div className="flex flex-col gap-3.5 lg:h-[calc(100dvh-1.5rem)] lg:min-h-[620px] p-1 sm:p-1.5 rounded-3xl bg-transparent animate-fadeIn">
      {/* Top Header Card */}
      <div className="shrink-0 rounded-2xl bg-[#F5F9FF] dark:bg-slate-900 border border-[#CFE0FA] dark:border-slate-800 shadow-[0_2px_12px_rgba(37,99,235,0.06)] overflow-hidden">
        <div className="px-4 sm:px-5 pt-3 pb-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#82B1F8] dark:bg-blue-900/70 border border-[#6FA3F5] dark:border-blue-700/70 flex items-center justify-center text-white shadow-2xs">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[11px] sm:text-xs font-extrabold text-[#25549E] dark:text-blue-400 uppercase tracking-wide">
                {session.position} ({session.level})
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-[17px] font-extrabold text-[#0F1E38] dark:text-white leading-snug">
                  Câu hỏi {questionNumber} / {totalQuestions}
                </h2>
                <InterviewQuestionBadges question={currentQuestion} hideModule />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Cảnh báo vi phạm nếu có */}
            {violationCount > 0 && !isSubmitting && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 text-xs font-bold">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                <span>Vi phạm: {violationCount}/3</span>
              </div>
            )}

            {/* Đồng hồ đếm thời gian trả lời câu hỏi */}
            <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#E5EFFD] dark:bg-slate-800 border border-[#CEDFF9] dark:border-slate-700 text-xs font-bold text-[#142646] dark:text-slate-200">
              <Clock className="w-4 h-4 text-[#2559AE] dark:text-blue-400" />
              <span className="tabular-nums">{formatTimer(questionDuration)}</span>
              {currentQuestion?.estimatedDurationMinutes ? (
                <span className="font-medium text-[#4D668C] dark:text-slate-400">
                  / gợi ý {currentQuestion.estimatedDurationMinutes} phút
                </span>
              ) : null}
            </div>

            {onCancelInterview && (
              <button
                type="button"
                onClick={handleCancel}
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold border border-rose-200 dark:border-rose-900/60 bg-[#F6FAFF] dark:bg-slate-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Hủy phỏng vấn</span>
              </button>
            )}

            <button
              type="button"
              onClick={onFinishInterview}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold bg-[#1D835C] hover:bg-[#176C4B] text-white shadow-xs transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Hoàn thành & Xem kết quả</span>
            </button>
          </div>
        </div>

        {/* Thanh tiến độ số câu đã trả lời */}
        <div className="px-3 sm:px-4 pb-2">
          <div
            role="progressbar"
            aria-label="Số câu đã trả lời"
            aria-valuemin={0}
            aria-valuemax={totalQuestions}
            aria-valuenow={answeredCount}
            className="h-1.5 rounded-full bg-[#DCE8FB] dark:bg-slate-800 overflow-hidden"
          >
            <div
              className="h-full bg-[#2769DE] rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Hai cột: hội thoại bên trái, khung soạn thảo bên phải */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-1 gap-3.5">
        <section
          aria-label="Hội thoại phỏng vấn"
          className="lg:col-span-5 flex flex-col h-[440px] lg:h-auto min-h-0 min-w-0 rounded-2xl bg-[#F6FAFF] dark:bg-slate-900 border border-[#CFE0FA] dark:border-slate-800 shadow-[0_2px_12px_rgba(37,99,235,0.06)] overflow-hidden"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#ECF4FE] dark:bg-slate-900 border-b border-[#D6E5FA] dark:border-slate-800">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F1E38] dark:text-white">
              <MessagesSquare className="w-4 h-4 text-[#235DBB] dark:text-blue-400" />
              <span>Hội thoại</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-xs text-[#516B91] dark:text-slate-400 mr-1">Tốc độ đọc:</span>
              {(['0.85', '1.0', '1.15'] as const).map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setTtsRate(rate)}
                  aria-pressed={ttsRate === rate}
                  className={`px-2 py-0.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                    ttsRate === rate
                      ? 'bg-[#2367D8] border-[#2367D8] text-white shadow-2xs'
                      : 'bg-[#F6FAFF] dark:bg-slate-800 border-[#CEDFF9] dark:border-slate-700 text-[#2C466F] dark:text-slate-300 hover:bg-[#E2EEFD] dark:hover:bg-slate-700'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>
          </div>

          {/* Danh sách tin nhắn cuộn độc lập trong khung chat */}
          <div
            ref={chatContainerRef}
            className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-4 space-y-4 scroll-smooth bg-[#F7FAFF] dark:bg-slate-900"
          >
            {messages.map((msg) => {
              const isTransitionMsg = msg.sender === 'DEVIE' && msg.id.startsWith('trans-');
              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2.5 ${
                    msg.sender === 'CANDIDATE' ? 'flex-row-reverse' : 'flex-row'
                  } transition-colors duration-200`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      msg.sender === 'DEVIE'
                        ? 'bg-[#2567D8] text-white shadow-xs'
                        : 'bg-[#E5EFFD] dark:bg-slate-800 border border-[#CEDFF9] dark:border-slate-700 text-[#243E66] dark:text-slate-200'
                    }`}
                  >
                    {msg.sender === 'DEVIE' ? (
                      <Bot className="w-4 h-4" />
                    ) : (
                      <User className="w-4 h-4" />
                    )}
                  </div>

                  {/* Message Bubble */}
                  <div className="space-y-1.5 min-w-0 max-w-[85%]">
                    {msg.question && <InterviewQuestionBadges question={msg.question} />}
                    <div
                      className={`p-3.5 sm:p-4 rounded-2xl text-sm leading-relaxed break-words ${
                        msg.sender === 'CANDIDATE' && msg.isSkipped
                          ? 'bg-slate-100 dark:bg-slate-800/70 border border-dashed border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400 italic rounded-br-sm'
                          : msg.sender === 'CANDIDATE'
                          ? 'bg-[#E2EEFD] dark:bg-blue-950/45 border border-[#CEE0FA] dark:border-blue-800/60 text-[#12233E] dark:text-slate-100 rounded-br-sm'
                          : isTransitionMsg
                            ? 'bg-[#E1F6EA] dark:bg-emerald-950/35 border border-[#C9EBD8] dark:border-emerald-800/50 text-[#12263A] dark:text-slate-100 rounded-bl-sm'
                            : 'bg-[#E3EFFD] dark:bg-slate-800/90 border border-[#CFE1FA] dark:border-slate-700/70 text-[#12233E] dark:text-slate-100 rounded-bl-sm'
                      }`}
                    >
                      {msg.isSkipped ? (
                        <span className="inline-flex items-center gap-1.5">
                          <SkipForward className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          {msg.content}
                        </span>
                      ) : (
                        <FormattedInterviewContent
                          content={msg.content}
                          codeCaption={msg.sender === 'CANDIDATE' ? 'Code của bạn' : undefined}
                        />
                      )}
                    </div>

                    <div
                      className={`text-[11px] text-[#566F94] dark:text-slate-400 px-1 flex flex-wrap items-center gap-2 ${
                        msg.sender === 'CANDIDATE' ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      {msg.timestamp && <span>{msg.timestamp}</span>}
                      {msg.sender === 'CANDIDATE' && (
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      )}
                      {msg.sender === 'DEVIE' && (
                        <button
                          type="button"
                          onClick={() => handlePlayMessageAudio(msg.id, msg.content)}
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E5EFFD] hover:bg-[#D7E6FC] dark:bg-slate-800 dark:hover:bg-blue-950/50 text-[#172B4D] hover:text-[#1D5BD6] dark:text-slate-200 dark:hover:text-blue-300 border border-[#CEDFF9] dark:border-slate-700 text-[11px] font-bold transition-colors cursor-pointer"
                          title="Nghe đọc tin nhắn này"
                        >
                          <Volume2
                            className={`w-3 h-3 ${
                              playingMsgId === msg.id ? 'animate-pulse text-[#2367D8]' : ''
                            }`}
                          />
                          <span>{playingMsgId === msg.id ? 'Dừng' : 'Nghe đọc'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Bong bóng gõ chữ câu hỏi hiện tại: chạy hết 100% mới chuyển sang bong bóng câu hỏi đầy đủ */}
            {isTypingQuestion && (
              <div className="flex items-end gap-2.5 flex-row">
                <div className="w-8 h-8 rounded-full bg-[#2567D8] text-white flex items-center justify-center shrink-0 shadow-xs animate-pulse">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="space-y-1 min-w-0 max-w-[85%]">
                  <div className="p-3.5 sm:p-4 rounded-2xl bg-[#E3EFFD] dark:bg-slate-800/90 border border-[#CFE1FA] dark:border-slate-700/70 text-[#12233E] dark:text-white rounded-bl-sm text-sm leading-relaxed">
                    <p className="whitespace-pre-wrap">
                      {typingText}
                      <span className="inline-block w-2 h-4 ml-1 bg-[#2367D8] animate-pulse align-middle" />
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Realistic Devie Typing Indicator (Zalo / Messenger Style) */}
            {(isSubmitting || isPreparingNextQuestion) && (
              <div className="flex items-end gap-2.5 animate-fadeIn">
                <div className="w-8 h-8 rounded-full bg-[#2567D8] text-white flex items-center justify-center shrink-0 shadow-xs animate-bounce">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="px-4 py-3 rounded-2xl bg-[#E3EFFD] dark:bg-slate-800 border border-[#CFE1FA] dark:border-slate-700/80 rounded-bl-sm flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <span
                      className="w-2 h-2 rounded-full bg-[#2367D8] animate-bounce"
                      style={{ animationDelay: '0ms' }}
                    />
                    <span
                      className="w-2 h-2 rounded-full bg-[#2367D8] animate-bounce"
                      style={{ animationDelay: '150ms' }}
                    />
                    <span
                      className="w-2 h-2 rounded-full bg-[#2367D8] animate-bounce"
                      style={{ animationDelay: '300ms' }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-[#2E4870] dark:text-slate-300">
                    {isPreparingNextQuestion
                      ? 'Devie đang chuẩn bị câu hỏi tiếp theo...'
                      : 'Devie đang lắng nghe & suy nghĩ...'}
                  </span>
                </div>
              </div>
            )}
          </div>
        </section>

        <div className="lg:col-span-7 flex flex-col min-h-0 min-w-0 [&>section]:flex-1">
          <TextAnswerComposer
            question={currentQuestion}
            isQuestionReady={isCurrentQuestionTyped && !isPreparingNextQuestion}
            text={inputText}
            onChangeText={handleChangeText}
            code={codeSnippet}
            onChangeCode={setCodeSnippet}
            language={codeLanguage}
            onChangeLanguage={setCodeLanguage}
            onSend={handleSend}
            onSkip={handleSkip}
            isSubmitting={isSubmitting}
            isPreparingNextQuestion={isPreparingNextQuestion}
            isTerminated={isTerminated}
            isListening={isListening}
            onToggleVoice={toggleVoiceDictation}
            onStopVoice={stopVoiceDictation}
            coachHint={coachHint}
            isLoadingHint={isLoadingHint}
            onRequestHint={onRequestHint}
            onClearHint={onClearHint}
          />
        </div>
      </div>
    </div>
  );
};
