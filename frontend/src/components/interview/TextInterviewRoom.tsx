import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Send,
  Bot,
  User,
  Clock,
  BrainCircuit,
  Sparkles,
  Check,
  AlertTriangle,
  Mic,
  MicOff,
  Volume2,
  Lightbulb,
  Loader2,
  X,
} from 'lucide-react';
import { InterviewQuestion, InterviewSession } from '@/types';
import { interviewService } from '@/services/interviewService';
import { FormattedInterviewContent } from './FormattedInterviewContent';
import { InterviewCodeSnippetInput, formatAnswerWithCode } from './InterviewCodeSnippetInput';

interface TextInterviewRoomProps {
  session: InterviewSession;
  currentQuestion: InterviewQuestion | null;
  onSubmitAnswer: (answerText: string, durationSeconds: number, triggerType?: 'VAD_SILENCE' | 'MANUAL_CLICK') => Promise<void>;
  onFinishInterview: () => Promise<void>;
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
}

const hasRealAnswer = (q: InterviewQuestion): boolean => {
  if (!q.answer) return false;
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
  } | null>(null);

  const [inputText, setInputText] = useState<string>('');
  const [codeSnippet, setCodeSnippet] = useState<string>('');
  const [codeLanguage, setCodeLanguage] = useState<string>('java');
  const [showCodeInput, setShowCodeInput] = useState<boolean>(false);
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
  }, [inputText, stopVoiceDictation]);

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
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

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
            timestamp: q.createdAt
              ? new Date(q.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : '',
          });

          list.push({
            id: `a-${q.answer.id || q.id}`,
            sender: 'CANDIDATE',
            content: q.answer.transcriptText,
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
    setInputText('');
    setCodeSnippet('');
    setShowCodeInput(false);

    setOptimisticAnswer({
      questionId,
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });

    try {
      await onSubmitAnswer(textToSend, questionDuration, 'MANUAL_CLICK');
    } finally {
      setOptimisticAnswer(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isTypingQuestion) {
        handleSend();
      }
    }
  };

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-4 max-w-4xl mx-auto animate-fadeIn">
      {/* Top Header Card */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-brand-500/10 border border-brand-500/30 flex items-center justify-center text-brand-600 dark:text-brand-400 font-bold">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-brand-600 dark:text-brand-400 uppercase tracking-wider">
                {session.position} ({session.level})
              </span>
            </div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Câu hỏi {currentQuestion?.orderIndex || session.currentQuestionIndex + 1} / {session.totalQuestions || session.questions?.length || 5}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Cảnh báo vi phạm nếu có */}
          {violationCount > 0 && !isSubmitting && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 text-xs font-bold">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
              <span>Vi phạm: {violationCount}/3</span>
            </div>
          )}

          {/* Số thứ tự câu hỏi */}
          {currentQuestion && (
            <div className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-xs font-bold text-blue-700 dark:text-blue-300 shadow-2xs">
              <span>Câu {currentQuestion.orderIndex || session.currentQuestionIndex + 1}</span>
              {session.totalQuestions ? (
                <span className="text-[11px] font-normal text-blue-500 dark:text-blue-400">
                  /{session.totalQuestions}
                </span>
              ) : null}
            </div>
          )}

          {/* Đồng hồ đếm thời gian trả lời câu hỏi */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-2xs">
            <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>{formatTimer(questionDuration)}</span>
          </div>

          <button
            type="button"
            onClick={onFinishInterview}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-xs hover:shadow-md transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Hoàn thành & Xem kết quả</span>
          </button>
        </div>
      </div>

      {/* Chat Messages Feed Container - isolated internal scroll like Messenger/Zalo */}
      <div
        ref={chatContainerRef}
        className="p-4 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm min-h-[480px] max-h-[580px] overflow-y-auto space-y-4 scroll-smooth"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-end gap-2.5 ${msg.sender === 'CANDIDATE' ? 'flex-row-reverse' : 'flex-row'} transition-all duration-200`}
          >
            {/* Avatar */}
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-xs ${
                msg.sender === 'DEVIE'
                  ? 'bg-gradient-to-tr from-brand-600 to-indigo-600 text-white'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              {msg.sender === 'DEVIE' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
            </div>

            {/* Message Bubble */}
            <div className="space-y-1 max-w-[85%] sm:max-w-[75%]">
              <div
                className={`p-3.5 sm:p-4 rounded-2xl text-sm leading-relaxed shadow-xs transition-all ${
                  msg.sender === 'DEVIE'
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-bl-xs'
                    : 'bg-gradient-to-r from-brand-600 to-indigo-600 text-white rounded-br-xs font-medium'
                }`}
              >
                <FormattedInterviewContent content={msg.content} />
              </div>

              <div
                className={`text-[10px] text-slate-400 px-1 flex flex-wrap items-center gap-2 ${
                  msg.sender === 'CANDIDATE' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.timestamp && <span>{msg.timestamp}</span>}
                {msg.sender === 'CANDIDATE' && <Check className="w-3 h-3 text-emerald-500" />}
                {msg.sender === 'DEVIE' && (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handlePlayMessageAudio(msg.id, msg.content)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 hover:bg-sky-50 dark:bg-slate-800 dark:hover:bg-sky-950/50 text-slate-600 hover:text-sky-700 dark:text-slate-300 dark:hover:text-sky-300 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold transition-colors cursor-pointer"
                      title="Nghe đọc tin nhắn này"
                    >
                      <Volume2 className={`w-3 h-3 ${playingMsgId === msg.id ? 'animate-pulse text-sky-600' : ''}`} />
                      <span>{playingMsgId === msg.id ? 'Dừng' : 'Nghe đọc'}</span>
                    </button>
                    {(['0.85', '1.0', '1.15'] as const).map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => setTtsRate(rate)}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-colors cursor-pointer ${
                          ttsRate === rate
                            ? 'bg-sky-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200'
                        }`}
                      >
                        {rate}x
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Bong bóng gõ chữ câu hỏi hiện tại: chạy hết 100% mới chuyển sang bong bóng câu hỏi đầy đủ */}
        {isTypingQuestion && (
          <div className="flex items-end gap-2.5 flex-row">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs animate-pulse">
              <Bot className="w-4 h-4" />
            </div>
            <div className="space-y-1 max-w-[85%] sm:max-w-[75%]">
              <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-bl-xs text-sm leading-relaxed shadow-xs">
                <p className="whitespace-pre-wrap">
                  {typingText}
                  <span className="inline-block w-2 h-4 ml-1 bg-brand-500 animate-pulse align-middle" />
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Realistic Devie Typing Indicator (Zalo / Messenger Style) */}
        {(isSubmitting || isPreparingNextQuestion) && (
          <div className="flex items-end gap-2.5 animate-fadeIn">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs animate-bounce">
              <Bot className="w-4 h-4" />
            </div>
            <div className="px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 rounded-bl-xs flex items-center gap-2">
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {isPreparingNextQuestion
                  ? 'Devie đang chuẩn bị câu hỏi tiếp theo...'
                  : 'Devie đang lắng nghe & suy nghĩ...'}
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Text Box Bar */}
      <div className="p-3 sm:p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg space-y-2.5">
        {isTerminated && (
          <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
            <span>Buổi phỏng vấn đã bị đình chỉ do vi phạm quy chế quá số lần cho phép.</span>
          </div>
        )}

        {/* AI Coach Hint Banner inside Candidate Input Area */}
        {coachHint && (
          <div className="rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 px-3 py-2 text-xs text-amber-950 dark:text-amber-200 flex items-start justify-between gap-2 animate-fadeIn">
            <div className="space-y-1">
              <div className="font-bold flex flex-wrap items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>Gợi ý ý chính:</span>
                {coachHint.keyPoints.map((kp, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800 font-semibold"
                  >
                    {kp}
                  </span>
                ))}
              </div>
              <p className="text-slate-700 dark:text-slate-300">{coachHint.approachTip}</p>
            </div>
            {onClearHint && (
              <button
                type="button"
                onClick={onClearHint}
                className="p-1 rounded hover:bg-amber-200/50 text-amber-700 dark:text-amber-300 shrink-0"
                title="Đóng gợi ý"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Code Snippet Input Component */}
        <InterviewCodeSnippetInput
          code={codeSnippet}
          onChangeCode={setCodeSnippet}
          language={codeLanguage}
          onChangeLanguage={setCodeLanguage}
          isOpen={showCodeInput}
          onToggle={() => setShowCodeInput((prev) => !prev)}
        />

        {isListening && (
          <div className="px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center justify-between gap-2 animate-fadeIn">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              <span>Đang lắng nghe giọng nói của bạn... Hãy nói để chuyển thành văn bản</span>
            </div>
            <button
              type="button"
              onClick={stopVoiceDictation}
              className="text-[11px] font-bold underline hover:text-rose-700 dark:hover:text-rose-300 cursor-pointer"
            >
              Dừng thu
            </button>
          </div>
        )}

        <div className="flex items-end gap-2">
          {/* Text Area */}
          <textarea
            ref={textareaRef}
            rows={2}
            value={inputText}
            disabled={isSubmitting || isPreparingNextQuestion || isTerminated}
            onChange={(e) => {
              const val = e.target.value;
              setInputText(val);
              if (isListeningRef.current) {
                baseInputBeforeVoiceRef.current = val.trim();
                accumulatedVoiceTextRef.current = '';
              }
            }}
            onKeyDown={handleKeyDown}
            placeholder={
              isTerminated
                ? 'Buổi phỏng vấn đã bị đình chỉ...'
                : isPreparingNextQuestion
                  ? 'Devie đang chuẩn bị câu hỏi tiếp theo...'
                  : isTypingQuestion
                    ? 'Devie đang đặt câu hỏi...'
                    : isListening
                      ? 'Đang thu âm giọng nói... Bạn vẫn có thể gõ hoặc chỉnh sửa trực tiếp tại đây'
                      : 'Nhập câu trả lời hoặc bấm biểu tượng Micro để nói... (Enter để gửi, Shift+Enter xuống dòng)'
            }
            className="flex-1 p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/40 resize-none transition disabled:opacity-50"
          />

          {/* AI Coach Hint Button */}
          {onRequestHint && currentQuestion && (
            <button
              type="button"
              onClick={onRequestHint}
              disabled={isSubmitting || isPreparingNextQuestion || isLoadingHint || isTerminated}
              title="Gợi ý ý chính (AI Coach)"
              className="p-3 rounded-2xl border bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 dark:hover:bg-amber-900/50 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 transition active:scale-95 disabled:opacity-50 shrink-0 cursor-pointer"
            >
              {isLoadingHint ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Lightbulb className="w-5 h-5" />
              )}
            </button>
          )}

          {/* Voice Dictation Button */}
          <button
            type="button"
            onClick={toggleVoiceDictation}
            disabled={isSubmitting || isPreparingNextQuestion || isTypingQuestion || isTerminated}
            title={isListening ? 'Dừng nhập bằng giọng nói' : 'Nhập câu trả lời bằng giọng nói'}
            className={`p-3 rounded-2xl border transition active:scale-95 disabled:opacity-50 shrink-0 cursor-pointer ${
              isListening
                ? 'bg-rose-500 hover:bg-rose-600 border-rose-500 text-white shadow-md shadow-rose-500/30 animate-pulse'
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* Send Button */}
          <button
            type="button"
            onClick={handleSend}
            disabled={
              isSubmitting ||
              isPreparingNextQuestion ||
              isTypingQuestion ||
              isTerminated ||
              (!inputText.trim() && !codeSnippet.trim())
            }
            className="p-3 rounded-2xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white shadow-md shadow-brand-500/25 active:scale-95 transition disabled:opacity-50 shrink-0 cursor-pointer"
          >
            {isSubmitting ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin block" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
