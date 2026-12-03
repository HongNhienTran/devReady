import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, FileQuestion, FileText, Info } from 'lucide-react';
import { QuizQuestionItem } from '@/services/quizService';
import { parseCodeSnippetDisplay } from '@/utils/codeSnippet';

interface QuizQuestionPreviewListProps {
  questions: QuizQuestionItem[];
}

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900';

const scrollBehavior = (): ScrollBehavior =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

/**
 * Xem trước danh sách câu hỏi ở chế độ chỉ đọc: KHÔNG hiển thị đáp án đúng hay giải thích
 * (bố cục đồng bộ trang kết quả Quiz).
 */
export const QuizQuestionPreviewList: React.FC<QuizQuestionPreviewListProps> = ({ questions }) => {
  const [activeQuestionId, setActiveQuestionId] = useState<number | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const detailRef = useRef<HTMLElement | null>(null);

  const numberById = useMemo(() => {
    const map = new Map<number, number>();
    questions.forEach((q, idx) => map.set(q.id, idx + 1));
    return map;
  }, [questions]);

  const filteredQuestions = questions;

  // Giữ câu đang xem hợp lệ khi đổi bộ lọc
  useEffect(() => {
    if (filteredQuestions.length === 0) {
      setActiveQuestionId(null);
      return;
    }
    if (activeQuestionId == null || !filteredQuestions.some((q) => q.id === activeQuestionId)) {
      setActiveQuestionId(filteredQuestions[0].id);
    }
  }, [filteredQuestions, activeQuestionId]);

  // Giữ dòng câu đang xem nằm trong vùng nhìn của danh sách
  useEffect(() => {
    const list = listRef.current;
    if (!list || activeQuestionId == null) return;
    const row = list.querySelector<HTMLElement>(`[data-question-id="${activeQuestionId}"]`);
    if (!row) return;
    const top = row.offsetTop - list.offsetTop;
    if (top < list.scrollTop || top + row.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTo({ top: top - list.clientHeight / 2 + row.offsetHeight / 2, behavior: scrollBehavior() });
    }
  }, [activeQuestionId]);

  if (questions.length === 0) {
    return (
      <div className="p-6 sm:p-10 text-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
        <FileQuestion className="w-10 h-10 text-slate-400 mx-auto mb-3" aria-hidden="true" />
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Đề này chưa có câu hỏi</h3>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
          Nội dung đang được cập nhật. Vui lòng quay lại sau hoặc chọn một đề khác.
        </p>
      </div>
    );
  }

  const activeIndex = filteredQuestions.findIndex((q) => q.id === activeQuestionId);
  const activeQuestion = activeIndex >= 0 ? filteredQuestions[activeIndex] : undefined;

  const goToQuestion = (questionId: number) => {
    setActiveQuestionId(questionId);
    // Trên mobile danh sách nằm trên thẻ chi tiết: cuộn xuống chi tiết sau khi chọn
    if (detailRef.current && !window.matchMedia?.('(min-width: 1024px)').matches) {
      detailRef.current.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    }
  };

  const goRelative = (delta: number) => {
    const next = filteredQuestions[activeIndex + delta];
    if (!next) return;
    setActiveQuestionId(next.id);
    const el = detailRef.current;
    if (el && el.getBoundingClientRect().top < 0) {
      el.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Tiêu đề + bộ lọc */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <h2 className="flex items-center gap-2 text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
          <FileText className="w-6 h-6 text-brand-600 dark:text-brand-400" aria-hidden="true" />
          <span>Danh sách câu hỏi</span>
        </h2>
        <p className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          <Info className="w-4 h-4 shrink-0 text-brand-600 dark:text-brand-400" aria-hidden="true" />
          Đáp án và giải thích sẽ hiển thị ở trang lịch sử làm bài.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[17rem_minmax(0,1fr)] gap-4 sm:gap-5 items-start">
        {/* Danh sách số câu */}
        <nav
          aria-label="Danh sách câu hỏi"
          className="rounded-3xl border-2 border-[#ADCCF0] dark:border-slate-800 bg-white dark:bg-slate-900 p-3 sm:p-4 shadow-xl lg:sticky lg:top-20"
        >
          <div className="flex min-h-[44px] items-center pl-1">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Danh sách câu hỏi</h3>
          </div>
          {/* data-lenis-prevent: để con lăn chuột cuộn danh sách thay vì bị Lenis chiếm */}
          <ul
            ref={listRef}
            data-lenis-prevent
            className="mt-1 space-y-1.5 max-h-[45dvh] lg:max-h-[calc(100dvh-12rem)] overflow-y-auto overscroll-contain p-0.5"
          >
            {filteredQuestions.map((q) => {
              const isActive = q.id === activeQuestionId;
              const number = numberById.get(q.id);
              return (
                <li key={q.id} data-question-id={q.id}>
                  <button
                    type="button"
                    onClick={() => goToQuestion(q.id)}
                    aria-current={isActive ? 'true' : undefined}
                    aria-label={`Câu ${number}`}
                    className={`flex w-full min-h-[44px] items-center gap-3 rounded-xl border-2 px-3 text-left text-sm transition cursor-pointer ${FOCUS_RING} ${isActive
                        ? 'border-brand-600 bg-white dark:bg-slate-900'
                        : 'border-transparent bg-slate-50 hover:bg-brand-50/60 dark:bg-slate-800/50 dark:hover:bg-brand-950/30'
                      }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-7 min-w-[28px] shrink-0 items-center justify-center rounded-lg px-1 text-sm font-black ${isActive
                          ? 'bg-brand-600 text-white'
                          : 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300'
                        }`}
                    >
                      {number}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`min-w-0 flex-1 truncate ${isActive ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300'
                        }`}
                    >
                      {q.content}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Chi tiết một câu */}
        {activeQuestion &&
          (() => {
            const q = activeQuestion;
            const number = numberById.get(q.id);
            const parsedCode = parseCodeSnippetDisplay(q.codeSnippet);
            const isFirst = activeIndex <= 0;
            const isLast = activeIndex >= filteredQuestions.length - 1;

            return (
              <section
                ref={detailRef}
                aria-label={`Chi tiết câu ${number}`}
                className="min-w-0 scroll-mt-20 rounded-3xl border-2 border-[#ADCCF0] dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-xl space-y-4"
              >
                <span className="inline-flex px-3.5 py-1.5 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 font-extrabold text-sm">
                  Câu {number} / {questions.length}
                </span>

                <div className="space-y-3">
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug whitespace-pre-line break-words">
                    {q.content}
                  </h3>
                  {parsedCode?.code && (
                    <div className="rounded-2xl bg-slate-950 text-slate-100 overflow-hidden border border-slate-800">
                      {parsedCode.lang && (
                        <div className="flex items-center px-3.5 py-1.5 bg-slate-900 border-b border-slate-800 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                          {parsedCode.lang}
                        </div>
                      )}
                      <pre className="max-h-[35dvh] overflow-auto overscroll-contain p-3 sm:p-4 font-mono text-xs sm:text-sm leading-relaxed">
                        <code>{parsedCode.code}</code>
                      </pre>
                    </div>
                  )}
                </div>

                <ul className="space-y-2.5" aria-label="Các lựa chọn">
                  {q.options.map((opt, optIdx) => {
                    const letter = String.fromCharCode(65 + optIdx);
                    return (
                      <li
                        key={opt.id}
                        className="flex items-center gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2.5 sm:px-4 sm:py-3"
                      >
                        <span
                          aria-hidden="true"
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-sm font-bold text-slate-700 dark:text-slate-300"
                        >
                          {letter}
                        </span>
                        <span className="min-w-0 flex-1 break-words text-sm sm:text-base leading-snug text-slate-800 dark:text-slate-200">
                          <span className="sr-only">{letter}. </span>
                          {opt.content}
                        </span>
                      </li>
                    );
                  })}
                </ul>

                {/* Chuyển câu: chỉ hiện trên mobile/tablet, desktop dùng danh sách bên trái */}
                <nav aria-label="Chuyển câu" className="grid grid-cols-2 gap-3 border-t border-slate-200 dark:border-slate-800 pt-4 lg:hidden">
                  <button
                    type="button"
                    onClick={() => goRelative(-1)}
                    disabled={isFirst}
                    className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer disabled:cursor-not-allowed disabled:text-slate-400 ${FOCUS_RING}`}
                  >
                    <ArrowLeft className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>Câu trước</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => goRelative(1)}
                    disabled={isLast}
                    className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-500 px-3 text-sm font-extrabold text-slate-900 shadow-sm transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${FOCUS_RING}`}
                  >
                    <span>Câu tiếp theo</span>
                    <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
                  </button>
                </nav>
              </section>
            );
          })()}
      </div>
    </div>
  );
};
