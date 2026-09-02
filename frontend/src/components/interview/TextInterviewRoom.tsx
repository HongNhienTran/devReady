import React, { useEffect, useRef, useState } from 'react';
import {
  Send,
  Mic,
  MicOff,
  Bot,
  User,
  Clock,
  Flame,
  BrainCircuit,
  Sparkles,
} from 'lucide-react';
import { InterviewQuestion, InterviewSession } from '@/types';

interface TextInterviewRoomProps {
  session: InterviewSession;
  currentQuestion: InterviewQuestion | null;
  streamingText: string;
  isStreaming: boolean;
  onSubmitAnswer: (answerText: string, durationSeconds: number) => Promise<void>;
  onFinishInterview: () => Promise<void>;
  isSubmitting: boolean;
}

interface ChatMessage {
  id: string;
  sender: 'DEVIE' | 'CANDIDATE';
  content: string;
  timestamp: string;
  isFollowUp?: boolean;
}

export const TextInterviewRoom: React.FC<TextInterviewRoomProps> = ({
  session,
  currentQuestion,
  streamingText,
  isStreaming,
  onSubmitAnswer,
  onFinishInterview,
  isSubmitting,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState<string>('');
  const [isMicOn, setIsMicOn] = useState<boolean>(false);
  const [questionDuration, setQuestionDuration] = useState<number>(0);
  const chatContainerRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<any>(null);

  // Initialize messages: ONLY past answered questions + the 1 current active question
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
            isFollowUp: q.isFollowUp,
          });

          list.push({
            id: `a-${q.answer.id || q.id}`,
            sender: 'CANDIDATE',
            content: q.answer.transcriptText,
            timestamp: q.answer.answeredAt ? new Date(q.answer.answeredAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
          });
        } else if (currentQuestion && q.id === currentQuestion.id) {
          // Current active unanswered question -> display it and stop (do not reveal future questions!)
          list.push({
            id: `q-${q.id}`,
            sender: 'DEVIE',
            content: q.content,
            timestamp: q.createdAt ? new Date(q.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
            isFollowUp: q.isFollowUp,
          });
          break;
        }
      }
    }

    setMessages(list);
  }, [session.questions, currentQuestion?.id]);

  // Scroll ONLY inside the inner chat container, preventing the outer browser page from jumping down
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, streamingText, isSubmitting]);

  // Question Duration timer
  useEffect(() => {
    setQuestionDuration(0);
    const timer = setInterval(() => {
      setQuestionDuration((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [currentQuestion?.id]);

  // Setup STT for voice typing in chat
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'vi-VN';

      recognition.onresult = (event: any) => {
        let finalTrans = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTrans += event.results[i][0].transcript + ' ';
          }
        }
        if (finalTrans) {
          setInputText((prev) => (prev ? prev + ' ' + finalTrans.trim() : finalTrans.trim()));
        }
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleMic = () => {
    if (isMicOn) {
      try {
        recognitionRef.current?.stop();
      } catch {}
      setIsMicOn(false);
    } else {
      try {
        recognitionRef.current?.start();
      } catch {}
      setIsMicOn(true);
    }
  };

  const handleSend = async () => {
    if (!inputText.trim() || isSubmitting) return;
    const textToSend = inputText.trim();
    setInputText('');
    await onSubmitAnswer(textToSend, questionDuration);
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
    <div className="space-y-4 max-w-4xl mx-auto">
      {/* Top Header Card */}
      {/* Top Header */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-brand-500/10 border border-brand-500/30 flex items-center justify-center text-brand-600 dark:text-brand-400 font-bold">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-brand-600 dark:text-brand-400 uppercase tracking-wider">
                Phòng Chat Phỏng Vấn AI
              </span>
              {currentQuestion?.category && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                  {currentQuestion.category}
                </span>
              )}
              {currentQuestion?.isFollowUp && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center gap-1">
                  <Flame className="w-3 h-3 fill-current" /> Hỏi Xoáy Follow-up
                </span>
              )}
            </div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              {session.currentStageTitle || session.currentStage}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <Clock className="w-4 h-4 text-brand-500" />
            <span>{formatTimer(questionDuration)}</span>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <div className="w-24 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-brand-600 to-indigo-500 transition-all duration-500 rounded-full"
                style={{ width: `${session.progressPercentage}%` }}
              />
            </div>
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
              {session.progressPercentage}%
            </span>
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

      {/* Chat Messages Feed Container - isolated internal scroll */}
      <div
        ref={chatContainerRef}
        className="p-4 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm min-h-[480px] max-h-[580px] overflow-y-auto space-y-5"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${msg.sender === 'CANDIDATE' ? 'flex-row-reverse' : ''}`}
          >
            {/* Avatar */}
            <div
              className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
                msg.sender === 'DEVIE'
                  ? 'bg-gradient-to-tr from-brand-600 to-indigo-600 text-white'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              {msg.sender === 'DEVIE' ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
            </div>

            {/* Bubble */}
            <div className={`space-y-1 max-w-[82%] sm:max-w-[75%]`}>
              <div
                className={`p-4 rounded-3xl text-sm leading-relaxed shadow-xs ${
                  msg.sender === 'DEVIE'
                    ? msg.isFollowUp
                      ? 'bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/60 text-slate-900 dark:text-amber-100 rounded-tl-none'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-tl-none'
                    : 'bg-gradient-to-r from-brand-600 to-indigo-600 text-white rounded-tr-none'
                }`}
              >
                {msg.isFollowUp && (
                  <div className="flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 mb-1">
                    <Flame className="w-3.5 h-3.5 fill-current" />
                    <span>HỎI XOÁY ĐÀO SÂU KIẾN THỨC:</span>
                  </div>
                )}
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>

              {msg.timestamp && (
                <div className={`text-[10px] text-slate-400 px-2 ${msg.sender === 'CANDIDATE' ? 'text-right' : 'text-left'}`}>
                  {msg.timestamp}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Realtime Streaming Typewriter Bubble */}
        {isStreaming && streamingText && (
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm animate-pulse">
              <Bot className="w-5 h-5" />
            </div>
            <div className="p-4 rounded-3xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-tl-none text-sm leading-relaxed max-w-[82%]">
              <p className="whitespace-pre-wrap">
                {streamingText}
                <span className="inline-block w-2 h-4 ml-1 bg-brand-500 animate-pulse" />
              </p>
            </div>
          </div>
        )}

        {/* Submitting Loading Indicator */}
        {isSubmitting && (
          <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-xs text-slate-500 max-w-fit animate-pulse">
            <Sparkles className="w-4 h-4 text-brand-500 animate-spin" />
            <span>Devie đang lắng nghe và chuẩn bị câu hỏi tiếp theo...</span>
          </div>
        )}
      </div>

      {/* Input Text Box Bar */}
      <div className="p-3 sm:p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg space-y-2">
        <div className="flex items-end gap-2">
          {/* Mic Button */}
          <button
            type="button"
            onClick={toggleMic}
            className={`p-3 rounded-2xl transition shrink-0 ${
              isMicOn
                ? 'bg-rose-500/15 text-rose-500 border border-rose-500/30 animate-pulse'
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
            }`}
            title={isMicOn ? 'Tắt nhận diện giọng nói' : 'Bật nhận diện giọng nói (STT)'}
          >
            {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </button>

          {/* Text Area */}
          <textarea
            rows={2}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Nhập câu trả lời của bạn... (Nhấn Enter để gửi, Shift+Enter để xuống dòng)"
            className="flex-1 p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/40 resize-none transition"
          />

          {/* Send Button */}
          <button
            type="button"
            onClick={handleSend}
            disabled={isSubmitting || !inputText.trim()}
            className="p-3 rounded-2xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white shadow-md shadow-brand-500/25 active:scale-95 transition disabled:opacity-50 shrink-0 cursor-pointer"
          >
            {isSubmitting ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin block" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-400 px-2">
          <span>{isMicOn ? '🎙️ Đang nghe giọng nói của bạn...' : '💡 Hãy trả lời chi tiết và bấm gửi để chuyển sang câu tiếp theo'}</span>
          <span>{inputText.length} ký tự</span>
        </div>
      </div>
    </div>
  );
};
