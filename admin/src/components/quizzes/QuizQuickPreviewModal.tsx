import React, { useState, useEffect, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  CheckCircle2,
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
        <div className="flex items-center justify-between gap-2 flex-wrap text-[11.5px]">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#2563EB] font-bold">
              {currentQuestion.topicName}
            </span>
            {currentQuestion.quizTitle && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#F1F5F9] text-[#475569] font-semibold">
                {currentQuestion.quizTitle}
              </span>
            )}
            {currentQuestion.level && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#F1F5F9] text-[#475569] font-medium">
                {formatLevelToVietnamese(currentQuestion.level)}
              </span>
            )}
          </div>

          <span className="font-semibold text-[#64748B]">
            Câu {currentIndex + 1} / {questions.length}
          </span>
        </div>

        {/* Scrollable Question + Code + Options + Explanation */}
        <div className="max-h-[62vh] overflow-y-auto pr-1 space-y-3">
          {/* Question Prompt */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/70 px-4 py-3">
            <div className="text-[14px] sm:text-[14.5px] font-bold text-[#0F172A] leading-relaxed break-words">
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
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  {copiedCode ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400">Đã chép</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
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

          {/* Answer Options (Correct Answer Highlighted) */}
          <div className="space-y-2">
            {currentQuestion.options.map((opt, optIdx) => {
              const label = OPTION_LABELS[optIdx] || String(optIdx + 1);
              const isCorrect = Boolean(opt.isCorrect);

              return (
                <div
                  key={opt.id || optIdx}
                  className={clsx(
                    'rounded-xl border px-3.5 py-2.5 flex items-start justify-between gap-3',
                    isCorrect
                      ? 'bg-[#ECFDF5] border-[#6EE7B7]'
                      : 'bg-white border-[#E2E8F0]'
                  )}
                >
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <span
                      className={clsx(
                        'w-6 h-6 rounded-lg text-[11.5px] font-bold inline-flex items-center justify-center shrink-0 mt-0.5',
                        isCorrect
                          ? 'bg-[#10B981] text-white'
                          : 'bg-[#F1F5F9] text-[#475569]'
                      )}
                    >
                      {label}
                    </span>

                    <div
                      className={clsx(
                        'text-[13px] leading-relaxed break-words min-w-0 flex-1',
                        isCorrect
                          ? 'font-semibold text-[#065F46]'
                          : 'font-medium text-[#334155]'
                      )}
                    >
                      <InlineCodeText text={opt.content || '(Trống)'} />
                    </div>
                  </div>

                  {isCorrect && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#D1FAE5] text-[#047857] text-[11px] font-bold shrink-0 mt-0.5">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Đáp án đúng</span>
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Explanation / Answer Summary */}
          {currentQuestion.answerSummary.trim() && (
            <div className="rounded-xl border border-[#DBEAFE] bg-[#EEF4FF]/70 px-3.5 py-2.5 space-y-1">
              <span className="text-[11px] font-bold text-[#1D4ED8] uppercase tracking-wide">
                Giải thích đáp án
              </span>
              <div className="text-[12.5px] text-[#1E3A8A] leading-relaxed break-words">
                <InlineCodeText text={currentQuestion.answerSummary} />
              </div>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="pt-2 border-t border-[#F1F5F9] flex items-center justify-between gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => {
              onClose();
              onEditQuestion(currentQuestion);
            }}
            className="h-9 px-3 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs font-semibold text-[#334155] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Chỉnh sửa câu hỏi</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentIndex <= 0}
              onClick={() => {
                setCurrentIndex((prev) => Math.max(0, prev - 1));
                setCopiedCode(false);
              }}
              className="h-9 px-3 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs font-semibold text-[#0F172A] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Trước</span>
            </button>

            <button
              type="button"
              disabled={currentIndex >= questions.length - 1}
              onClick={() => {
                setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1));
                setCopiedCode(false);
              }}
              className="h-9 px-3 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs font-semibold text-[#0F172A] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>Tiếp</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
