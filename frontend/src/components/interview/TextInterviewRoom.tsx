import React, { useEffect, useRef, useState } from 'react';
import {
  Send,
  Bot,
  User,
  Clock,
  BrainCircuit,
  Sparkles,
  Check,
  AlertTriangle,
} from 'lucide-react';
import { InterviewQuestion, InterviewSession } from '@/types';
import { FormattedInterviewContent } from './FormattedInterviewContent';
import { InterviewCodeSnippetInput, formatAnswerWithCode } from './InterviewCodeSnippetInput';

interface TextInterviewRoomProps {
  session: InterviewSession;
  currentQuestion: InterviewQuestion | null;
  streamingText: string;
  isStreaming: boolean;
  onSubmitAnswer: (answerText: string, durationSeconds: number, triggerType?: 'VAD_SILENCE' | 'MANUAL_CLICK') => Promise<void>;
  onFinishInterview: () => Promise<void>;
  isSubmitting: boolean;
  isPreparingNextQuestion?: boolean;
  violationCount?: number;
  focusScore?: number;
  isFullscreen?: boolean;
  isTerminated?: boolean;
  transitionData?: { transitionText: string; transitionAudioUrl?: string; timestamp?: number } | null;
  transitionsMap?: Record<string, string>;
}

interface ChatMessage {
  id: string;
  sender: 'DEVIE' | 'CANDIDATE';
  content: string;
  timestamp: string;
  isPending?: boolean;
}

export const TextInterviewRoom: React.FC<TextInterviewRoomProps> = ({
  session,
  currentQuestion,
  streamingText,
  isStreaming,
  onSubmitAnswer,
  onFinishInterview,
  isSubmitting,
  isPreparingNextQuestion = false,
  violationCount = 0,
  focusScore: _focusScore = 100,
  isFullscreen: _isFullscreen = true,
  isTerminated = false,
  transitionData: _transitionData,
  transitionsMap,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState<string>('');
  const [codeSnippet, setCodeSnippet] = useState<string>('');
  const [codeLanguage, setCodeLanguage] = useState<string>('java');
  const [showCodeInput, setShowCodeInput] = useState<boolean>(false);
  const [questionDuration, setQuestionDuration] = useState<number>(0);
  const chatContainerRef = useRef<HTMLDivElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Synchronize server questions into chat list smoothly
  useEffect(() => {
    const list: ChatMessage[] = [];

    // 1. Greeting Message from Devie
    list.push({
      id: 'greeting',
      sender: 'DEVIE',
      content: `Xin chào! Tôi là Devie - Trợ lý Phỏng vấn Tuyển dụng Công nghệ cho vị trí ${session.position} (${session.level}). Chúng ta sẽ bắt đầu buổi phỏng vấn từng câu một nhé!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });

    // 2. Loop through session questions sequentially
    if (session.questions && session.questions.length > 0) {
      for (const q of session.questions) {
        if (q.answer) {
          // Question has already been answered
          list.push({
            id: `q-${q.id}`,
            sender: 'DEVIE',
            content: q.content,
            timestamp: q.createdAt ? new Date(q.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
          });

          list.push({
            id: `a-${q.answer.id || q.id}`,
            sender: 'CANDIDATE',
            content: q.answer.transcriptText,
            timestamp: q.answer.answeredAt ? new Date(q.answer.answeredAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
          });

          const transitionContent = q.answer.transitionText || transitionsMap?.[q.id];
          if (transitionContent) {
            list.push({
              id: `trans-${q.answer.id || q.id}`,
              sender: 'DEVIE',
              content: transitionContent,
              timestamp: q.answer.answeredAt ? new Date(q.answer.answeredAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
            });
          }
        } else if (currentQuestion && q.id === currentQuestion.id && !isPreparingNextQuestion) {
          // Current active unanswered question -> display it ONLY when not waiting for transition
          list.push({
            id: `q-${q.id}`,
            sender: 'DEVIE',
            content: q.content,
            timestamp: q.createdAt ? new Date(q.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
          });
          break;
        }
      }
    }

    setMessages(list);
  }, [session.questions, currentQuestion?.id, transitionsMap, isPreparingNextQuestion]);

  // Smooth scroll to bottom whenever messages or typing state changes
  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages.length, streamingText, isSubmitting]);

  // Question Duration timer
  useEffect(() => {
    setQuestionDuration(0);
    const timer = setInterval(() => {
      setQuestionDuration((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [currentQuestion?.id]);

  const handleSend = async () => {
    const textToSend = formatAnswerWithCode(inputText, codeSnippet, codeLanguage);
    if (!textToSend.trim() || isSubmitting || isPreparingNextQuestion) return;

    setInputText('');
    setCodeSnippet('');
    setShowCodeInput(false);

    // 1. Optimistic candidate message (Realtime Instant Appearance like Zalo / Messenger)
    const optimisticMsg: ChatMessage = {
      id: `temp-${Date.now()}`,
      sender: 'CANDIDATE',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isPending: true,
    };

    setMessages((prev) => [...prev, optimisticMsg]);

    // 2. Submit to backend
    await onSubmitAnswer(textToSend, questionDuration, 'MANUAL_CLICK');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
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
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-xs ${msg.sender === 'DEVIE'
                  ? 'bg-gradient-to-tr from-brand-600 to-indigo-600 text-white'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                }`}
            >
              {msg.sender === 'DEVIE' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
            </div>

            {/* Message Bubble */}
            <div className={`space-y-1 max-w-[85%] sm:max-w-[75%]`}>
              <div
                className={`p-3.5 sm:p-4 rounded-2xl text-sm leading-relaxed shadow-xs transition-all ${msg.sender === 'DEVIE'
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-bl-xs'
                    : 'bg-gradient-to-r from-brand-600 to-indigo-600 text-white rounded-br-xs font-medium'
                  }`}
              >
                <FormattedInterviewContent content={msg.content} />
              </div>

              {msg.timestamp && (
                <div className={`text-[10px] text-slate-400 px-1 flex items-center gap-1 ${msg.sender === 'CANDIDATE' ? 'justify-end' : 'justify-start'}`}>
                  <span>{msg.timestamp}</span>
                  {msg.sender === 'CANDIDATE' && (
                    <Check className="w-3 h-3 text-emerald-500" />
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Realtime Streaming Typewriter Bubble */}
        {isStreaming && streamingText && (
          <div className="flex items-end gap-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs animate-pulse">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-bl-xs text-sm leading-relaxed max-w-[85%]">
              <p className="whitespace-pre-wrap">
                {streamingText}
                <span className="inline-block w-2 h-4 ml-1 bg-brand-500 animate-pulse" />
              </p>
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

        {/* Code Snippet Input Component */}
        <InterviewCodeSnippetInput
          code={codeSnippet}
          onChangeCode={setCodeSnippet}
          language={codeLanguage}
          onChangeLanguage={setCodeLanguage}
          isOpen={showCodeInput}
          onToggle={() => setShowCodeInput((prev) => !prev)}
        />

        <div className="flex items-end gap-2">
          {/* Text Area */}
          <textarea
            ref={textareaRef}
            rows={2}
            value={inputText}
            disabled={isSubmitting || isPreparingNextQuestion || isTerminated}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isTerminated
                ? "Buổi phỏng vấn đã bị đình chỉ..."
                : isPreparingNextQuestion
                  ? "Devie đang chuẩn bị câu hỏi tiếp theo..."
                  : "Nhập câu trả lời của bạn... (Nhấn Enter để gửi ngay, Shift+Enter để xuống dòng)"
            }
            className="flex-1 p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/40 resize-none transition disabled:opacity-50"
          />

          {/* Send Button */}
          <button
            type="button"
            onClick={handleSend}
            disabled={isSubmitting || isPreparingNextQuestion || isTerminated || (!inputText.trim() && !codeSnippet.trim())}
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
