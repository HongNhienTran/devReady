import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Eye,
  Lightbulb,
  Loader2,
  Mic,
  MicOff,
  PenLine,
  Send,
  SkipForward,
  X,
} from 'lucide-react';
import { InterviewQuestion } from '@/types';
import { FormattedInterviewContent } from './FormattedInterviewContent';
import { InterviewQuestionBadges } from './InterviewQuestionBadges';
import { InterviewCodeSnippetInput, formatAnswerWithCode } from './InterviewCodeSnippetInput';

interface TextAnswerComposerProps {
  question: InterviewQuestion | null;
  /** Câu hỏi đã hiển thị đầy đủ (hết hiệu ứng gõ chữ và không còn đang chuyển câu) */
  isQuestionReady: boolean;
  text: string;
  onChangeText: (text: string) => void;
  code: string;
  onChangeCode: (code: string) => void;
  language: string;
  onChangeLanguage: (language: string) => void;
  onSend: () => void;
  /** Bỏ qua câu hỏi hiện tại (tính là không trả lời) */
  onSkip?: () => void;
  isSubmitting: boolean;
  isPreparingNextQuestion: boolean;
  isTerminated: boolean;
  isListening: boolean;
  onToggleVoice: () => void;
  onStopVoice: () => void;
  coachHint?: { keyPoints: string[]; approachTip: string } | null;
  isLoadingHint?: boolean;
  onRequestHint?: () => void;
  onClearHint?: () => void;
}

const STAR_STEPS = [
  {
    letter: 'S',
    label: 'Tình huống',
    pillClass: 'bg-[#DCEBFE] dark:bg-blue-950/60 text-[#175CD3] dark:text-blue-300',
    badgeClass: 'bg-[#1D68E8] text-white',
  },
  {
    letter: 'T',
    label: 'Nhiệm vụ',
    pillClass: 'bg-[#FCEAD2] dark:bg-amber-950/60 text-[#B95E10] dark:text-amber-300',
    badgeClass: 'bg-[#E07C1F] text-white',
  },
  {
    letter: 'A',
    label: 'Hành động',
    pillClass: 'bg-[#ECE2FE] dark:bg-purple-950/60 text-[#6938CC] dark:text-purple-300',
    badgeClass: 'bg-[#7843E6] text-white',
  },
  {
    letter: 'R',
    label: 'Kết quả',
    pillClass: 'bg-[#DCF5E7] dark:bg-emerald-950/60 text-[#157A46] dark:text-emerald-300',
    badgeClass: 'bg-[#1D9A58] text-white',
  },
];

export const TextAnswerComposer: React.FC<TextAnswerComposerProps> = ({
  question,
  isQuestionReady,
  text,
  onChangeText,
  code,
  onChangeCode,
  language,
  onChangeLanguage,
  onSend,
  onSkip,
  isSubmitting,
  isPreparingNextQuestion,
  isTerminated,
  isListening,
  onToggleVoice,
  onStopVoice,
  coachHint,
  isLoadingHint = false,
  onRequestHint,
  onClearHint,
}) => {
  const [view, setView] = useState<'write' | 'preview'>('write');
  const [showCodeInput, setShowCodeInput] = useState<boolean>(() => Boolean(code.trim()));
  const [showQuestion, setShowQuestion] = useState<boolean>(true);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const isLocked = isSubmitting || isPreparingNextQuestion || isTerminated;

  useEffect(() => {
    setView('write');
    setShowQuestion(true);
    setShowCodeInput(Boolean(code.trim()));
  }, [question?.id]);

  // Đưa con trỏ về khung soạn thảo mỗi khi sẵn sàng trả lời
  useEffect(() => {
    const el = textareaRef.current;
    if (!el || isLocked || !isQuestionReady) return;
    el.focus({ preventScroll: true });
    el.setSelectionRange(el.value.length, el.value.length);
  }, [question?.id, isLocked, isQuestionReady]);
  const hasContent = Boolean(text.trim() || code.trim());
  const canSend = hasContent && isQuestionReady && !isLocked;
  // Bỏ qua không cần nhập nội dung: chỉ cần câu hỏi đã hiển thị và chưa bị khóa
  const canSkip = Boolean(onSkip) && Boolean(question) && isQuestionReady && !isLocked;
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      if (canSend) onSend();
    }
  };

  const tabClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
      active
        ? 'bg-[#FAFCFF] dark:bg-blue-900/60 text-[#1B5AD4] dark:text-blue-300 shadow-2xs'
        : 'text-[#243B61] dark:text-slate-300 hover:text-[#0F1E38] dark:hover:text-white'
    }`;

  return (
    <section
      onKeyDown={handleKeyDown}
      aria-label="Khung soạn câu trả lời"
      className="flex flex-col min-h-[560px] lg:min-h-0 rounded-2xl bg-[#F5F9FF] dark:bg-slate-900 border border-[#CFE0FA] dark:border-slate-800 shadow-[0_2px_12px_rgba(37,99,235,0.06)] overflow-hidden"
    >
      {/* Câu hỏi đang trả lời: luôn nằm ngay trên khung soạn thảo để tiện đối chiếu */}
      <div className="border-b border-[#D2E3FA] dark:border-slate-800 bg-[#E5F0FE] dark:bg-blue-950/30 px-5 py-3.5">
        <button
          type="button"
          onClick={() => setShowQuestion((prev) => !prev)}
          aria-expanded={showQuestion}
          className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 text-[15px] sm:text-base font-extrabold text-[#0F1E38] dark:text-blue-200">
            <span
              aria-hidden="true"
              className="w-5 h-5 rounded-full bg-[#296EE8] text-white text-xs font-extrabold inline-flex items-center justify-center shrink-0 shadow-2xs"
            >
              ?
            </span>
            <span>Câu hỏi đang trả lời</span>
          </span>
          {showQuestion ? (
            <ChevronUp className="w-4 h-4 text-[#2C4B7E] dark:text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#2C4B7E] dark:text-slate-400" />
          )}
        </button>
        {question && isQuestionReady && (
          <InterviewQuestionBadges question={question} className="mt-2" />
        )}
        {showQuestion && (
          <div className="mt-2 max-h-32 2xl:max-h-48 overflow-y-auto custom-scrollbar text-sm sm:text-[14.5px] font-medium text-[#14253E] dark:text-slate-100 leading-relaxed break-words">
            {question && isQuestionReady ? (
              <FormattedInterviewContent content={question.content} />
            ) : (
              <p className="italic text-[#536D94] dark:text-slate-400">Devie đang đặt câu hỏi...</p>
            )}
          </div>
        )}
      </div>

      {/* Thanh công cụ */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-3.5">
        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#E3EEFC] dark:bg-slate-800 border border-[#D0E1FA] dark:border-slate-700">
          <button type="button" onClick={() => setView('write')} className={tabClass(view === 'write')}>
            <PenLine className="w-3.5 h-3.5" />
            <span>Soạn thảo</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onStopVoice();
              setView('preview');
            }}
            className={tabClass(view === 'preview')}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Xem lại</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {onRequestHint && question && (
            <button
              type="button"
              onClick={onRequestHint}
              disabled={isLocked || isLoadingHint || !isQuestionReady}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border bg-[#FAEECE] hover:bg-[#F5E3B3] dark:bg-amber-950/45 dark:hover:bg-amber-900/55 border-[#EDE0BA] dark:border-amber-800 text-[#9A5B13] dark:text-amber-300 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isLoadingHint ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Lightbulb className="w-4 h-4" />
              )}
              <span>Gợi ý</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setView('write');
              onToggleVoice();
            }}
            disabled={isLocked || !isQuestionReady}
            aria-pressed={isListening}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors disabled:opacity-50 cursor-pointer ${
              isListening
                ? 'bg-rose-500 hover:bg-rose-600 border-rose-500 text-white'
                : 'bg-[#E5EFFD] hover:bg-[#D8E7FC] dark:bg-slate-800 dark:hover:bg-slate-700 border-[#CEDFF9] dark:border-slate-700 text-[#152847] dark:text-slate-200 shadow-2xs'
            }`}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            <span>{isListening ? 'Dừng thu' : 'Nói'}</span>
          </button>
        </div>
      </div>

      {/* Vùng soạn thảo */}
      <div className="flex-1 min-h-0 flex flex-col gap-3 overflow-y-auto custom-scrollbar px-5 py-3">
        {isTerminated && (
          <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
            <span>Buổi phỏng vấn đã bị đình chỉ do vi phạm quy chế quá số lần cho phép.</span>
          </div>
        )}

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
                className="p-1 rounded hover:bg-amber-200/50 text-amber-700 dark:text-amber-300 shrink-0 cursor-pointer"
                title="Đóng gợi ý"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {question?.starApplicable && isQuestionReady && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-[#1B3153] dark:text-slate-300 mr-0.5">
              Nên trả lời theo STAR:
            </span>
            {STAR_STEPS.map((step) => (
              <span
                key={step.letter}
                className={`inline-flex items-center gap-1.5 pl-1.5 pr-2.5 py-0.5 rounded-full font-bold ${step.pillClass}`}
              >
                <span
                  className={`w-4 h-4 rounded-full text-[10px] font-extrabold flex items-center justify-center shrink-0 ${step.badgeClass}`}
                >
                  {step.letter}
                </span>
                <span>{step.label}</span>
              </span>
            ))}
          </div>
        )}

        {isListening && (
          <div className="px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2 animate-fadeIn">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            <span>Đang lắng nghe giọng nói của bạn... Bạn vẫn có thể gõ hoặc chỉnh sửa trực tiếp.</span>
          </div>
        )}

        {view === 'write' ? (
          <>
            <textarea
              ref={textareaRef}
              value={text}
              disabled={isLocked}
              spellCheck={false}
              autoCorrect="off"
              autoCapitalize="off"
              onChange={(e) => onChangeText(e.target.value)}
              aria-label="Nội dung câu trả lời"
              placeholder={
                isTerminated
                  ? 'Buổi phỏng vấn đã bị đình chỉ...'
                  : isPreparingNextQuestion
                    ? 'Devie đang chuẩn bị câu hỏi tiếp theo...'
                    : 'Soạn câu trả lời của bạn tại đây, hoặc bấm "Nói" để nhập bằng giọng nói.\n\nEnter để xuống dòng, Ctrl + Enter để gửi.'
              }
              className="flex-1 w-full min-h-[220px] p-4 rounded-2xl bg-[#EAF2FE] focus:bg-[#EEF5FF] dark:bg-slate-950 border-[1.5px] border-[#79A6F2] dark:border-blue-500/80 text-[15px] sm:text-base leading-7 text-[#0F1E38] dark:text-white placeholder:text-[#5B7296] focus:outline-none focus:border-[#2367D8] focus:ring-4 focus:ring-blue-500/15 resize-none transition-colors disabled:opacity-60"
            />
            <InterviewCodeSnippetInput
              code={code}
              onChangeCode={onChangeCode}
              language={language}
              onChangeLanguage={onChangeLanguage}
              isOpen={showCodeInput}
              onToggle={() => setShowCodeInput((prev) => !prev)}
            />
          </>
        ) : (
          <div
            tabIndex={0}
            className="flex-1 min-h-[220px] overflow-y-auto custom-scrollbar p-4 rounded-2xl bg-[#EAF2FE] dark:bg-slate-950 border-[1.5px] border-dashed border-[#79A6F2] dark:border-blue-500/50 text-[15px] sm:text-base leading-7 text-[#0F1E38] dark:text-white break-words focus:outline-none"
          >
            {hasContent ? (
              <FormattedInterviewContent
                content={formatAnswerWithCode(text, code, language)}
                codeCaption="Đoạn mã của bạn"
              />
            ) : (
              <p className="text-sm italic text-[#5B7296]">Chưa có nội dung để xem lại.</p>
            )}
          </div>
        )}
      </div>

      {/* Thanh gửi */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 bg-[#EDF4FE] dark:bg-slate-900 border-t border-[#D6E5FA] dark:border-slate-800">
        <div className="text-xs text-[#516B91] dark:text-slate-400">
          <span className="font-bold text-[#122442] dark:text-slate-200">{wordCount} từ</span>
          <span> • {text.length} ký tự</span>
          {hasContent && <span> • Bản nháp được lưu tự động</span>}
        </div>
        <div className="flex items-center gap-3 ml-auto">
          {onSkip && (
            <button
              type="button"
              onClick={onSkip}
              disabled={!canSkip}
              title="Bỏ qua câu này (tính là không trả lời, 0 điểm)"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-bold border border-[#CEDFF9] dark:border-slate-700 bg-[#F6FAFF] hover:bg-[#E2EEFD] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#2C466F] dark:text-slate-200 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
              <span>Bỏ qua</span>
            </button>
          )}
          <button
            type="button"
            onClick={onSend}
            disabled={!canSend}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold bg-[#2367D8] hover:bg-[#1B56BC] text-white shadow-sm shadow-blue-700/20 active:scale-[0.96] transition disabled:opacity-80 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            <span>{isSubmitting ? 'Đang gửi...' : 'Gửi câu trả lời'}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
