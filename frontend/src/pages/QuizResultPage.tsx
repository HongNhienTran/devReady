import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { quizService, QuizResultResponse, QuestionReviewItem } from '@/services/quizService';
import {
  CheckCircle2,
  XCircle,
  Clock,
  RotateCcw,
  BookOpen,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  Check,
  X,
  Lightbulb,
  ChevronDown,
  ClipboardCheck,
  Star,
  FileText,
} from 'lucide-react';
import { parseCodeSnippetDisplay } from '@/utils/codeSnippet';

type FilterType = 'ALL' | 'CORRECT' | 'WRONG';

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900';

const scrollBehavior = (): ScrollBehavior =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

/** Trạng thái của một câu trong bài đã nộp */
const getQuestionStatus = (q: QuestionReviewItem) => {
  if (q.isCorrect) return { label: 'Đúng', tone: 'correct' as const };
  if (q.selectedOptionId == null) return { label: 'Bỏ qua', tone: 'wrong' as const };
  return { label: 'Chưa đúng', tone: 'wrong' as const };
};

const parseReferences = (raw?: string): { url: string; label: string }[] => {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((ref) => ref && typeof ref.url === 'string') : [];
  } catch {
    return [];
  }
};

export const QuizResultPage: React.FC = () => {
  const { attemptId } = useParams<{ attemptId: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const [result, setResult] = useState<QuizResultResponse | null>(
    (location.state as any)?.result || null
  );
  const [isLoading, setIsLoading] = useState<boolean>(!result);
  const [error, setError] = useState<string | null>(null);

  const [filterType, setFilterType] = useState<FilterType>('ALL');
  const [activeQuestionId, setActiveQuestionId] = useState<number | null>(null);
  // Giải thích chỉ mở cho đúng câu người dùng vừa bấm; chuyển câu là tự đóng, không lưu trạng thái
  const [openExplanationId, setOpenExplanationId] = useState<number | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const detailRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (result || !attemptId) return;

    let cancelled = false;
    setIsLoading(true);
    setError(null);
    quizService.getAttemptResult(attemptId)
      .then((res) => {
        if (!cancelled) setResult(res);
      })
      .catch((err) => {
        console.error('>>> Lỗi tải kết quả Quiz:', err);
        if (!cancelled) setError('Không thể tải kết quả bài trắc nghiệm. Vui lòng thử lại!');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [attemptId, result]);

  const score = result?.score || 0;
  const totalQuestions = result?.totalQuestions || 0;
  const totalCorrect = result?.totalCorrect || 0;
  const totalWrong = totalQuestions - totalCorrect;
  const timeSpent = result?.timeSpentSeconds || 0;
  const passingScore = result?.passingScore || 70;
  const isPassed = score >= passingScore;
  const isExcellent = score >= Math.min(100, Math.max(passingScore + 10, 85));

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m} phút ${s} giây`;
  };

  const allQuestions = useMemo(() => result?.questionReviews ?? [], [result]);

  // Số thứ tự hiển thị cố định theo đề (không đổi khi lọc)
  const questionNumberById = useMemo(() => {
    const map = new Map<number, number>();
    allQuestions.forEach((q, idx) => map.set(q.questionId, q.orderIndex || idx + 1));
    return map;
  }, [allQuestions]);

  const filteredQuestions = useMemo(() => {
    if (filterType === 'CORRECT') return allQuestions.filter((q) => q.isCorrect);
    if (filterType === 'WRONG') return allQuestions.filter((q) => !q.isCorrect);
    return allQuestions;
  }, [allQuestions, filterType]);

  // Giữ câu đang xem hợp lệ khi đổi bộ lọc
  useEffect(() => {
    if (filteredQuestions.length === 0) {
      setActiveQuestionId(null);
      return;
    }
    if (activeQuestionId == null || !filteredQuestions.some((q) => q.questionId === activeQuestionId)) {
      setActiveQuestionId(filteredQuestions[0].questionId);
    }
  }, [filteredQuestions, activeQuestionId]);

  // Giữ dòng câu đang xem luôn nằm trong vùng nhìn của danh sách (khi bấm Câu trước / Câu tiếp theo)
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

  const activeIndex = filteredQuestions.findIndex((q) => q.questionId === activeQuestionId);
  const activeQuestion = activeIndex >= 0 ? filteredQuestions[activeIndex] : undefined;

  const goToQuestion = (questionId: number, scrollToDetail = false) => {
    setActiveQuestionId(questionId);
    if (scrollToDetail && detailRef.current && !window.matchMedia?.('(min-width: 1024px)').matches) {
      detailRef.current.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    }
  };

  const goRelative = (delta: number) => {
    const next = filteredQuestions[activeIndex + delta];
    if (!next) return;
    setActiveQuestionId(next.questionId);
    // Đưa đầu thẻ chi tiết vào tầm nhìn nếu nó đã trôi lên trên
    const el = detailRef.current;
    if (el && el.getBoundingClientRect().top < 0) {
      el.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    }
  };

  if (isLoading) {
    return (
      <div role="status" className="min-h-[80dvh] px-4 flex flex-col items-center justify-center space-y-4 text-center">
        <RefreshCw className="w-10 h-10 text-brand-600 motion-safe:animate-spin" aria-hidden="true" />
        <p className="text-base font-semibold text-slate-700 dark:text-slate-300">
          Đang nạp kết quả chấm điểm bài trắc nghiệm...
        </p>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="max-w-xl mx-4 sm:mx-auto my-16 p-6 sm:p-8 text-center rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" aria-hidden="true" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Không tìm thấy kết quả</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">{error || 'Lượt làm bài không tồn tại.'}</p>
        <button
          type="button"
          onClick={() => navigate('/quizzes')}
          className={`min-h-[44px] px-5 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-sm hover:bg-brand-700 transition cursor-pointer ${FOCUS_RING}`}
        >
          Về danh sách Quiz
        </button>
      </div>
    );
  }

  const filterTabs: { key: FilterType; label: string; count: number; active: string; idle: string }[] = [
    {
      key: 'ALL',
      label: 'Tất cả',
      count: totalQuestions,
      active: 'bg-brand-600 border-brand-600 text-white shadow-sm',
      idle: 'border-brand-200 text-brand-700 hover:bg-brand-50 dark:border-brand-800 dark:text-brand-300 dark:hover:bg-brand-950/40',
    },
    {
      key: 'CORRECT',
      label: 'Câu đúng',
      count: totalCorrect,
      active: 'bg-emerald-600 border-emerald-600 text-white shadow-sm',
      idle: 'border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-950/40',
    },
    {
      key: 'WRONG',
      label: 'Câu sai',
      count: totalWrong,
      active: 'bg-rose-600 border-rose-600 text-white shadow-sm',
      idle: 'border-rose-300 text-rose-600 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/40',
    },
  ];


  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5 sm:space-y-6 pb-[calc(24px+env(safe-area-inset-bottom))]">

      {/* 1. Tiêu đề trang */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => {
            // Quay về trang trước đó trong app (vd: chi tiết đề / lịch sử); vào thẳng bằng link thì về danh sách
            if ((window.history.state?.idx ?? 0) > 0) navigate(-1);
            else navigate('/quizzes');
          }}
          aria-label="Quay lại trang trước"
          className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer ${FOCUS_RING}`}
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        </button>
        <h1 className="min-w-0 truncate text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-white">
          Kết quả bài trắc nghiệm
        </h1>
      </div>

      {/* 2. Thẻ tổng kết */}
      <section
        aria-label="Tổng kết bài làm"
        className={`rounded-3xl border border-slate-400 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-xl space-y-5`}
      >
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1.35fr] gap-5 md:gap-0 items-center">
          {/* Đề thi */}
          <div className="flex flex-col items-center text-center px-2 md:px-4">
            <div aria-hidden="true" className="relative mb-3 flex h-24 w-32 items-center justify-center">
              <span className="absolute inset-x-2 bottom-1 h-14 rounded-full bg-brand-100/70 dark:bg-brand-950/50 blur-[2px]" />
              <span className="relative flex h-20 w-16 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-lg -rotate-6">
                <ClipboardCheck className="w-9 h-9" strokeWidth={2.2} />
              </span>
              <span className="absolute bottom-2 right-5 flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-white shadow-md ring-2 ring-white dark:ring-slate-900">
                <Star className="w-4 h-4 fill-white" />
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug break-words">
              {result.quizTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{totalQuestions} câu hỏi</p>
          </div>

          {/* Điểm */}
          <div className="flex flex-col items-center text-center px-2 md:px-4 md:border-x md:border-slate-200/80 dark:md:border-slate-800 md:py-4">
            <span className="text-sm sm:text-base font-extrabold text-slate-800 dark:text-slate-200">Điểm tổng kết</span>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-5xl sm:text-6xl font-black tracking-tight text-slate-900 dark:text-white tabular-nums">
                {Math.round(score)}
              </span>
              <span className="text-2xl sm:text-3xl font-medium text-slate-400">/100</span>
            </div>
            <span
              className={`mt-3 inline-flex px-4 py-1.5 rounded-full text-sm font-extrabold ${isPassed
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                }`}
            >
              {isExcellent ? 'Xuất sắc' : isPassed ? `Đạt (≥ ${passingScore}%)` : `Chưa đạt (< ${passingScore}%)`}
            </span>
          </div>

          {/* Thống kê nhanh */}
          <dl className="space-y-2.5 md:pl-6">
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 px-4 py-2.5">
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <dt className="flex-1 text-sm font-bold text-emerald-800 dark:text-emerald-300">Đúng</dt>
              <dd className="text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap">
                <span className="text-lg font-black text-slate-900 dark:text-white">{totalCorrect}</span> /{totalQuestions}
              </dd>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 px-4 py-2.5">
              <XCircle className="w-5 h-5 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              <dt className="flex-1 text-sm font-bold text-rose-700 dark:text-rose-300">Sai / Bỏ qua</dt>
              <dd className="text-sm text-rose-700 dark:text-rose-300 whitespace-nowrap">
                <span className="text-lg font-black">{totalWrong}</span> câu
              </dd>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 px-4 py-2.5">
              <Clock className="w-5 h-5 shrink-0 text-slate-600 dark:text-slate-300" aria-hidden="true" />
              <dt className="flex-1 text-sm font-bold text-slate-800 dark:text-slate-200">Thời gian làm bài</dt>
              <dd className="text-sm font-black text-slate-900 dark:text-white whitespace-nowrap">{formatTime(timeSpent)}</dd>
            </div>
          </dl>
        </div>

        {/* Gợi ý + hành động */}
        <div className="flex flex-col md:flex-row md:items-center gap-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 p-3 sm:p-4">
          <p className="flex flex-1 items-start gap-2.5 text-basic text-slate-700 dark:text-slate-300">
            <Lightbulb className="w-5 h-5 shrink-0 text-amber-500 fill-amber-300" aria-hidden="true" />
            <span>
              {isPassed
                ? 'Làm tốt lắm! Thi lại để giữ phong độ hoặc luyện tập để nắm chắc các câu còn sai.'
                : 'Bạn có thể luyện tập lại bài này để củng cố kiến thức và cải thiện điểm số.'}
            </span>
          </p>
          <div className="grid grid-cols-2 gap-3 md:flex md:shrink-0">
            <button
              type="button"
              onClick={() => navigate(`/quizzes/${result.quizId}/take?mode=PRACTICE`)}
              className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-brand-200 dark:border-brand-800 bg-white dark:bg-slate-900 px-5 text-sm sm:text-base font-bold text-brand-700 dark:text-brand-300 hover:bg-brand-50 dark:hover:bg-brand-950/40 transition cursor-pointer ${FOCUS_RING}`}
            >
              <BookOpen className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Luyện tập</span>
            </button>
            <button
              type="button"
              onClick={() => navigate(`/quizzes/${result.quizId}/take?mode=EXAM`)}
              className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-500 px-6 text-sm sm:text-base font-extrabold text-slate-900 shadow-sm transition cursor-pointer ${FOCUS_RING}`}
            >
              <RotateCcw className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Thi lại</span>
            </button>
          </div>
        </div>
      </section>

      {/* 3. Chi tiết câu hỏi: tiêu đề + bộ lọc */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <h2 className="flex items-center gap-2 text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
          <FileText className="w-6 h-6 text-brand-600 dark:text-brand-400" aria-hidden="true" />
          <span>Chi tiết câu hỏi</span>
        </h2>
        <div
          role="group"
          aria-label="Lọc câu hỏi"
          className="-mx-3 flex gap-2 overflow-x-auto overscroll-x-contain px-3 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {filterTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilterType(tab.key)}
              aria-pressed={filterType === tab.key}
              className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-xl border px-4 sm:px-6 text-sm font-bold transition cursor-pointer ${FOCUS_RING} ${filterType === tab.key ? tab.active : `bg-white dark:bg-slate-900 ${tab.idle}`
                }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
      </div>

      {filteredQuestions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 p-6 sm:p-8 text-center space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {filterType === 'CORRECT'
              ? 'Chưa có câu trả lời đúng.'
              : filterType === 'WRONG'
                ? 'Không có câu sai. Làm tốt lắm!'
                : 'Bài làm chưa có câu hỏi nào.'}
          </p>
          {filterType !== 'ALL' && (
            <button
              type="button"
              onClick={() => setFilterType('ALL')}
              className={`min-h-[44px] px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold transition cursor-pointer ${FOCUS_RING}`}
            >
              Xem tất cả
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[17rem_minmax(0,1fr)] gap-4 sm:gap-5 items-start ">
          {/* 4a. Danh sách câu hỏi */}
          <nav
            aria-label="Danh sách câu hỏi"
            className={`rounded-3xl border-2 border-[#ADCCF0]  dark:border-slate-800 bg-white dark:bg-slate-900 p-3 sm:p-4 shadow-xl lg:sticky lg:top-20`}
          >
            <div className="flex min-h-[44px] items-center pl-1">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Danh sách câu hỏi</h3>
            </div>

            {/* data-lenis-prevent: để con lăn chuột cuộn danh sách thay vì bị Lenis (cuộn mượt toàn trang) chiếm */}
            <ul
              ref={listRef}
              data-lenis-prevent
              className="mt-1 space-y-1.5 max-h-[45dvh] lg:max-h-[calc(100dvh-12rem)] overflow-y-auto overscroll-contain p-0.5"
            >
              {filteredQuestions.map((q) => {
                const status = getQuestionStatus(q);
                const isActive = q.questionId === activeQuestionId;
                const number = questionNumberById.get(q.questionId);
                return (
                  <li key={q.questionId} data-question-id={q.questionId}>
                    <button
                      type="button"
                      onClick={() => goToQuestion(q.questionId, true)}
                      aria-current={isActive ? 'true' : undefined}
                      aria-label={`Câu ${number}: ${status.label}`}
                      className={`flex w-full min-h-[44px] items-center justify-between gap-2 rounded-xl border-2 px-3 text-sm transition cursor-pointer ${FOCUS_RING} ${isActive
                        ? 'border-brand-600 bg-white dark:bg-slate-900'
                        : status.tone === 'correct'
                          ? 'border-transparent bg-emerald-50/70 hover:bg-emerald-50 dark:bg-emerald-950/30'
                          : 'border-transparent bg-rose-50/60 hover:bg-rose-50 dark:bg-rose-950/20'
                        }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`inline-flex h-7 min-w-[28px] items-center justify-center rounded-lg px-1 text-sm font-black ${status.tone === 'correct'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-300'
                          }`}
                      >
                        {number}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`inline-flex items-center gap-1.5 text-xs font-bold ${status.tone === 'correct' ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                          }`}
                      >
                        {status.tone === 'correct' ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                        {status.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* 4b. Chi tiết một câu */}
          {activeQuestion && (() => {
            const q = activeQuestion;
            const status = getQuestionStatus(q);
            const number = questionNumberById.get(q.questionId);
            const correctOption = q.options.find((o) => o.isCorrect);
            const explanationText = q.explanation || correctOption?.explanation || q.shortAnswer;
            const references = parseReferences(q.referencesUrl);
            const isExplanationOpen = openExplanationId === q.questionId;
            const parsedCode = parseCodeSnippetDisplay(q.codeSnippet);
            const isFirst = activeIndex <= 0;
            const isLast = activeIndex >= filteredQuestions.length - 1;

            return (
              <section
                ref={detailRef}
                aria-label={`Chi tiết câu ${number}`}
                className={`scroll-mt-20 rounded-3xl border-2 border-[#ADCCF0] dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-xl space-y-4`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex px-3.5 py-1.5 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 font-extrabold text-sm">
                    Câu {number} / {totalQuestions}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-bold ${status.tone === 'correct'
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300'
                      }`}
                  >
                    {status.tone === 'correct' ? <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> : <XCircle className="w-4 h-4" aria-hidden="true" />}
                    {status.label}
                  </span>
                </div>

                <div className="space-y-3">
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug whitespace-pre-line">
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
                    const isRight = Boolean(opt.isCorrect);
                    const isWrongPick = q.selectedOptionId === opt.id && !isRight;
                    return (
                      <li
                        key={opt.id}
                        className={`flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border px-3 py-2.5 sm:px-4 sm:py-3 ${isRight
                          ? 'border-emerald-400 bg-emerald-50/80 dark:border-emerald-700 dark:bg-emerald-950/40'
                          : isWrongPick
                            ? 'border-rose-400 bg-rose-50/80 dark:border-rose-700 dark:bg-rose-950/40'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                          }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${isRight
                            ? 'bg-emerald-700 text-white'
                            : isWrongPick
                              ? 'bg-rose-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                            }`}
                        >
                          {letter}
                        </span>
                        <span className={`min-w-0 flex-1 basis-40 break-words text-sm sm:text-base leading-snug ${isRight || isWrongPick ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-800 dark:text-slate-200'
                          }`}>
                          <span className="sr-only">{letter}. </span>
                          {opt.content}
                        </span>
                        {isRight && (
                          <span className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-100/80 dark:bg-emerald-900/50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            Đáp án đúng
                          </span>
                        )}
                        {isWrongPick && (
                          <span className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-lg bg-rose-100/80 dark:bg-rose-900/50 px-2.5 py-1 text-xs font-bold text-rose-700 dark:text-rose-300">
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                            Bạn chọn
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>

                {(explanationText || references.length > 0) && (
                  <div className="rounded-2xl border-2 border-amber-300 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 px-4 py-2 sm:px-5 shadow-[0_3px_12px_rgba(245,158,11,0.12)]
  dark:shadow-[0_3px_12px_rgba(245,158,11,0.06)]">
                    <h4>
                      <button
                        type="button"
                        onClick={() => setOpenExplanationId(isExplanationOpen ? null : q.questionId)}
                        aria-expanded={isExplanationOpen}
                        aria-controls={`quiz-result-explanation-${q.questionId}`}
                        className={`flex w-full min-h-[44px] items-center justify-between gap-3 rounded-xl text-left text-base font-extrabold text-slate-900 dark:text-amber-50 cursor-pointer ${FOCUS_RING}`}
                      >
                        <span className="flex items-center gap-2">
                          <Lightbulb className="w-5 h-5 shrink-0 text-amber-500 fill-amber-300" aria-hidden="true" />
                          Giải thích chi tiết
                        </span>
                        <ChevronDown
                          className={`w-5 h-5 shrink-0 text-slate-600 dark:text-amber-200 transition-transform ${isExplanationOpen ? 'rotate-180' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    </h4>
                    {isExplanationOpen && (
                      <div id={`quiz-result-explanation-${q.questionId}`} className="space-y-2.5 pb-3 pt-1">
                        {explanationText && (
                          <p className="text-basic text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                            {explanationText}
                          </p>
                        )}
                        {references.length > 0 && (
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-sm">
                            <span className="text-slate-500 dark:text-slate-400">Nguồn tham khảo:</span>
                            {references.map((ref, rIdx) => (
                              <a
                                key={rIdx}
                                href={ref.url}
                                target="_blank"
                                rel="noreferrer"
                                className={`inline-flex min-h-[44px] max-w-full items-center gap-1.5 rounded font-bold text-brand-700 dark:text-brand-400 hover:underline ${FOCUS_RING}`}
                              >
                                <span className="min-w-0 truncate">{ref.label || ref.url}</span>
                                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <nav aria-label="Chuyển câu" className="grid grid-cols-2 gap-3 border-t border-slate-200 dark:border-slate-800 pt-4">
                  <button
                    type="button"
                    onClick={() => goRelative(-1)}
                    disabled={isFirst}
                    className={`shadow-xl inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-slate-500 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm sm:text-base font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700 transition cursor-pointer disabled:cursor-not-allowed disabled:text-slate-400 disabled:hover:bg-slate-50 dark:disabled:text-slate-500 ${FOCUS_RING}`}
                  >
                    <ArrowLeft className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>Câu trước</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => goRelative(1)}
                    disabled={isLast}
                    className={`shadow-xl inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-500 px-3 text-sm sm:text-base font-extrabold text-slate-900 shadow-sm transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-amber-400 ${FOCUS_RING}`}
                  >
                    <span>Câu tiếp theo</span>
                    <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
                  </button>
                </nav>
              </section>
            );
          })()}
        </div>
      )}
    </div>
  );
};
