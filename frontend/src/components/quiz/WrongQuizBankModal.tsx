import React, { useEffect, useState } from 'react';
import { X, CheckCircle2, XCircle, ArrowRight, RotateCcw, BookOpen, Loader2 } from 'lucide-react';
import { quizService } from '@/services/quizService';

interface WrongQuestionItem {
  questionId: number;
  quizId: number;
  quizTitle: string;
  content: string;
  codeSnippet?: string;
  answerSummary?: string;
  lastSelectedOptionId?: number;
  options: Array<{
    id: number;
    content: string;
    isCorrect: boolean;
    explanation?: string;
  }>;
}

interface WrongQuizBankModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WrongQuizBankModal: React.FC<WrongQuizBankModalProps> = ({ isOpen, onClose }) => {
  const [questions, setQuestions] = useState<WrongQuestionItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setIsLoading(true);
    setCurrentIdx(0);
    setSelectedOptionId(null);
    quizService
      .getWrongQuestions()
      .then((list) => setQuestions(list))
      .finally(() => setIsLoading(false));
  }, [isOpen]);

  if (!isOpen) return null;

  const current = questions[currentIdx];
  const chosenOption = current?.options.find((o) => o.id === selectedOptionId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
          <div className="flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-rose-600" />
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
              Ôn tập câu hỏi từng làm sai (Wrong Answer Bank)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 max-h-[75vh] overflow-y-auto">
          {isLoading ? (
            <div className="py-12 flex flex-col items-center gap-3 text-slate-500 text-sm">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
              <span>Đang tải các câu bạn từng trả lời sai...</span>
            </div>
          ) : questions.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <BookOpen className="w-10 h-10 text-emerald-500 mx-auto" />
              <p className="font-bold text-slate-900 dark:text-white">
                Tuyệt vời! Chưa ghi nhận câu hỏi nào bạn làm sai.
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Các câu trả lời nhầm trong những bài Quiz sau này sẽ tự động được gom tại đây để bạn ôn lại.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
                <span>Đề: {current.quizTitle}</span>
                <span>
                  Câu {currentIdx + 1} / {questions.length}
                </span>
              </div>

              <div className="text-base font-bold text-slate-900 dark:text-white leading-relaxed">
                {current.content}
              </div>

              {current.codeSnippet && (
                <pre className="p-3 rounded-xl bg-slate-900 text-slate-100 text-xs overflow-x-auto">
                  <code>{current.codeSnippet}</code>
                </pre>
              )}

              <div className="space-y-2">
                {current.options.map((opt) => {
                  const isPicked = selectedOptionId === opt.id;
                  const showResult = selectedOptionId !== null;
                  let style =
                    'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-sky-400';
                  if (showResult) {
                    if (opt.isCorrect) {
                      style =
                        'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200';
                    } else if (isPicked) {
                      style =
                        'border-rose-500 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={selectedOptionId !== null}
                      onClick={() => setSelectedOptionId(opt.id)}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition flex items-center justify-between gap-2 ${style}`}
                    >
                      <span>{opt.content}</span>
                      {showResult && opt.isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                      {showResult && isPicked && !opt.isCorrect && (
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOptionId !== null && (
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3.5 text-xs space-y-1">
                  <div className="font-bold text-slate-900 dark:text-white">
                    {chosenOption?.isCorrect ? 'Chính xác!' : 'Chưa đúng rồi!'}
                  </div>
                  {(chosenOption?.explanation || current.answerSummary) && (
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {chosenOption?.explanation || current.answerSummary}
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => {
                    setCurrentIdx((i) => Math.max(0, i - 1));
                    setSelectedOptionId(null);
                  }}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 disabled:opacity-40"
                >
                  Câu trước
                </button>
                <button
                  type="button"
                  disabled={currentIdx >= questions.length - 1}
                  onClick={() => {
                    setCurrentIdx((i) => Math.min(questions.length - 1, i + 1));
                    setSelectedOptionId(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs font-bold disabled:opacity-40"
                >
                  Câu tiếp theo
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
