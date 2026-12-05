import React, { useState, useEffect, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  Check,
  Copy,
} from 'lucide-react';
import clsx from 'clsx';
import { Modal } from '@/components/ui/Modal';
import { formatLevelToVietnamese } from '@/utils/levelUtils';
import { parseCodeSnippet } from '@/utils/codeSnippetUtils';
import { InlineCodeText } from '@/components/flashcards/InlineCodeText';
import { QuizDisplayQuestion } from './quizDashboardTypes';

interface QuizQuickPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  questions: QuizDisplayQuestion[];
  initialIndex: number;
  onEditQuestion: (question: QuizDisplayQuestion) => void;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];

export const QuizQuickPreviewModal: React.FC<QuizQuickPreviewModalProps> = ({
  isOpen,
  onClose,
  questions,
  initialIndex,
  onEditQuestion,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(
        Math.min(Math.max(0, initialIndex), Math.max(0, questions.length - 1))
      );
      setCopiedCode(false);
    }
  }, [isOpen, initialIndex, questions.length]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentIndex((prev) => prev - 1);
        setCopiedCode(false);
      } else if (e.key === 'ArrowRight' && currentIndex < questions.length - 1) {
        setCurrentIndex((prev) => prev + 1);
        setCopiedCode(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex, questions.length]);

  const currentQuestion = questions[currentIndex];

  const parsedSnippet = useMemo(() => {
    if (!currentQuestion) return { lang: 'ts', code: '', isJson: false };
    return parseCodeSnippet(currentQuestion.codeSnippet, currentQuestion.topicName);
  }, [currentQuestion]);

  if (!currentQuestion) return null;

  const handleCopySnippet = async () => {
    if (!parsedSnippet.code) return;
    try {
      await navigator.clipboard.writeText(parsedSnippet.code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Xem trước câu hỏi Quiz"
      maxWidth="2xl"
    >
      <div className="space-y-3.5">
        {/* Top Meta Bar */}
        <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
          <div className="flex items-center gap-3 flex-wrap text-slate-600">
            <span className="font-semibold text-slate-900">
              {currentQuestion.topicName}
            </span>
            {currentQuestion.quizTitle && (
              <span>
                Bộ đề: <strong className="font-medium text-slate-700">{currentQuestion.quizTitle}</strong>
              </span>
            )}
            {currentQuestion.level && (
              <span>
                Cấp bậc: <strong className="font-medium text-slate-700">{formatLevelToVietnamese(currentQuestion.level)}</strong>
              </span>
            )}
          </div>

          <span className="font-semibold text-slate-500 tabular-nums">
            {currentIndex + 1} / {questions.length}
          </span>
        </div>

        {/* Scrollable Question + Code + Options + Explanation */}
        <div className="max-h-[62vh] overflow-y-auto pr-1 space-y-3">
          {/* Question Prompt */}
          <div className="rounded-xl bg-slate-50/90 border border-slate-200/80 px-4 py-3">
            <div className="text-[14px] sm:text-[14.5px] font-bold text-slate-900 leading-relaxed break-words text-pretty">
              <InlineCodeText
                text={currentQuestion.questionText || '(Chưa có nội dung câu hỏi)'}
              />
            </div>
          </div>

          {/* Code Snippet (if present) */}
          {parsedSnippet.code && (
            <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-900">
              <div className="flex items-center justify-between px-3 py-1.5 bg-slate-800/90 border-b border-slate-800 text-[10.5px] font-semibold text-slate-300">
                <span className="uppercase tracking-wider">
                  {parsedSnippet.lang || 'CODE'}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopySnippet()}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-700 text-slate-300 hover:text-white transition-colors duration-150 cursor-pointer"
                >
                  {copiedCode ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" strokeWidth={2} />
                      <span className="text-emerald-400">Đã chép</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" strokeWidth={1.75} />
                      <span>Sao chép</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-3 overflow-x-auto text-xs font-mono leading-relaxed text-emerald-300">
                <code>{parsedSnippet.code}</code>
              </pre>
            </div>
          )}

          {/* Answer Options */}
          <div className="space-y-1.5">
            {currentQuestion.options.map((opt, optIdx) => {
              const label = OPTION_LABELS[optIdx] || String(optIdx + 1);
              const isCorrect = Boolean(opt.isCorrect);

              return (
                <div
                  key={opt.id || optIdx}
                  className={clsx(
                    'rounded-lg border px-3 py-2.5 flex items-start justify-between gap-3',
                    isCorrect
                      ? 'bg-emerald-50/80 border-emerald-300'
                      : 'bg-white border-slate-200/80'
                  )}
                >
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <span
                      className={clsx(
                        'w-6 h-6 rounded-md text-xs font-bold inline-flex items-center justify-center shrink-0 mt-0.5',
                        isCorrect
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-600'
                      )}
                    >
                      {label}
                    </span>

                    <div
                      className={clsx(
                        'text-[13px] leading-relaxed break-words min-w-0 flex-1 text-pretty',
                        isCorrect
                          ? 'font-semibold text-emerald-950'
                          : 'font-medium text-slate-700'
                      )}
                    >
                      <InlineCodeText text={opt.content || '(Trống)'} />
                    </div>
                  </div>

                  {isCorrect && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[11px] font-semibold shrink-0 mt-0.5">
                      <Check className="w-3 h-3" strokeWidth={2.2} />
                      <span>Đúng</span>
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Explanation / Answer Summary */}
          {currentQuestion.answerSummary.trim() && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Giải thích
              </span>
              <div className="text-[12.5px] text-slate-800 leading-relaxed break-words text-pretty">
                <InlineCodeText text={currentQuestion.answerSummary} />
              </div>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => {
              onClose();
              onEditQuestion(currentQuestion);
            }}
            className="h-9 pl-3 pr-3.5 rounded-lg border border-slate-200/90 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 transition-[background-color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5 text-slate-500" strokeWidth={1.75} />
            <span>Chỉnh sửa</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentIndex <= 0}
              onClick={() => {
                setCurrentIndex((prev) => Math.max(0, prev - 1));
                setCopiedCode(false);
              }}
              className="h-9 pl-2.5 pr-3 rounded-lg border border-slate-200/90 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 transition-[background-color,transform] duration-150 ease-out active:not-disabled:scale-[0.96] cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Trước</span>
            </button>

            <button
              type="button"
              disabled={currentIndex >= questions.length - 1}
              onClick={() => {
                setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1));
                setCopiedCode(false);
              }}
              className="h-9 pl-3 pr-2.5 rounded-lg border border-slate-200/90 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 transition-[background-color,transform] duration-150 ease-out active:not-disabled:scale-[0.96] cursor-pointer"
            >
              <span>Tiếp</span>
              <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
