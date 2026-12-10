import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart2,
  BookOpen,
  Briefcase,
  ClipboardCheck,
  Clock,
  Info,
  PlayCircle,
  RefreshCw,
  Star,
  Target,
} from 'lucide-react';
import { quizService, QuizAttemptHistoryItem, QuizItem } from '@/services/quizService';
import { useAuthStore } from '@/store/authStore';
import {
  getQuizLevelMeta,
  QUIZ_DEFAULT_DURATION_MINUTES,
  QUIZ_LEVEL_BADGE_CLASSES,
} from '@/utils/quizLevelUtils';
import { QuizQuestionPreviewList } from '@/components/quiz/QuizQuestionPreviewList';
import { QuizAttemptHistoryList } from '@/components/quiz/QuizAttemptHistoryList';
import { formatPositionToVietnamese } from '@/utils/positionUtils';

type DetailTab = 'preview' | 'history';
const TABS: DetailTab[] = ['preview', 'history'];
const DEFAULT_PASSING_SCORE = 70;

const readTab = (value: string | null): DetailTab => (value === 'history' ? 'history' : 'preview');

const isNotFoundError = (err: any) =>
  err?.status === 404 || err?.response?.status === 404 || err?.status === 400;

const DetailSkeleton: React.FC = () => (
  <div role="status" aria-label="Đang tải chi tiết bài trắc nghiệm" className="space-y-6 motion-safe:animate-pulse">
    <div className="rounded-3xl border border-slate-400 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-5 shadow-xl">
      <div className="grid grid-cols-1 md:grid-cols-[17rem_minmax(0,1fr)] gap-5 items-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-20 w-16 rounded-2xl bg-slate-200 dark:bg-slate-700" />
          <div className="h-5 w-48 rounded bg-slate-200 dark:bg-slate-700" />
          <div className="h-4 w-20 rounded bg-slate-100 dark:bg-slate-800" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 rounded-2xl bg-slate-100 dark:bg-slate-800" />
          ))}
        </div>
      </div>
      <div className="h-16 rounded-2xl bg-slate-100 dark:bg-slate-800" />
    </div>
    <div className="h-11 w-2/3 rounded-xl bg-slate-100 dark:bg-slate-800" />
    <div className="grid grid-cols-1 lg:grid-cols-[17rem_minmax(0,1fr)] gap-5">
      <div className="h-64 rounded-3xl bg-slate-100 dark:bg-slate-800" />
      <div className="h-80 rounded-3xl bg-slate-100 dark:bg-slate-800" />
    </div>
  </div>
);

export const QuizDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = readTab(searchParams.get('tab'));
  const { isAuthenticated } = useAuthStore();

  const [quiz, setQuiz] = useState<QuizItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<{ message: string; notFound: boolean } | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [attempts, setAttempts] = useState<QuizAttemptHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [historyReloadKey, setHistoryReloadKey] = useState(0);

  const tabRefs = useRef<Record<DetailTab, HTMLButtonElement | null>>({ preview: null, history: null });

  const quizId = id && /^\d+$/.test(id) ? Number(id) : null;

  // Tải chi tiết đề
  useEffect(() => {
    let cancelled = false;
    setQuiz(null);
    setError(null);
    if (quizId == null) {
      setIsLoading(false);
      setError({ message: 'Đường dẫn bài trắc nghiệm không hợp lệ.', notFound: true });
      return;
    }
    setIsLoading(true);
    quizService
      .getQuizById(quizId)
      .then((data) => {
        if (!cancelled) setQuiz(data);
      })
      .catch((err) => {
        if (cancelled) return;
        console.warn('>>> Không thể tải chi tiết Quiz:', err);
        const notFound = isNotFoundError(err);
        setError({
          message: notFound
            ? 'Bài trắc nghiệm không tồn tại hoặc đã ngừng hoạt động.'
            : 'Không thể tải chi tiết bài trắc nghiệm. Vui lòng thử lại.',
          notFound,
        });
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [quizId, reloadKey]);

  // Tải lịch sử làm bài của riêng đề này
  useEffect(() => {
    let cancelled = false;
    setAttempts([]);
    setHistoryError(null);
    if (quizId == null || !isAuthenticated) {
      setHistoryLoading(false);
      return;
    }
    setHistoryLoading(true);
    quizService
      .getMyHistory(quizId, { throwOnError: true })
      .then((data) => {
        if (cancelled) return;
        // Chỉ hiển thị các lượt đã nộp bài; sắp xếp mới nhất -> cũ nhất
        const time = (a: QuizAttemptHistoryItem) => {
          const t = new Date(a.startedAt).getTime();
          return Number.isNaN(t) ? 0 : t;
        };
        setAttempts(data.filter((a) => a.quizId === quizId && a.status === 'COMPLETED').sort((a, b) => time(b) - time(a)));
      })
      .catch((err) => {
        if (cancelled) return;
        console.warn('>>> Không thể tải lịch sử làm bài của Quiz:', err);
        setHistoryError('Không thể tải lịch sử làm bài. Vui lòng thử lại.');
      })
      .finally(() => {
        if (!cancelled) setHistoryLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [quizId, isAuthenticated, historyReloadKey]);

  const selectTab = useCallback(
    (tab: DetailTab, focus = false) => {
      const next = new URLSearchParams(searchParams);
      if (tab === 'preview') next.delete('tab');
      else next.set('tab', tab);
      setSearchParams(next, { replace: true });
      if (focus) tabRefs.current[tab]?.focus();
    },
    [searchParams, setSearchParams]
  );

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const index = TABS.indexOf(activeTab);
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % TABS.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + TABS.length) % TABS.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = TABS.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    selectTab(TABS[nextIndex], true);
  };

  const startQuiz = (mode: 'EXAM' | 'PRACTICE') => {
    if (quizId != null) navigate(`/quizzes/${quizId}/take?mode=${mode}`);
  };

  const FOCUS_RING =
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900';

  // Tiêu đề trang: nút quay lại vuông + tiêu đề (đồng bộ trang kết quả)
  const pageTitle = (
    <div className="flex items-center gap-3">
      <Link
        to="/quizzes"
        aria-label="Về danh sách đề thi"
        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition ${FOCUS_RING}`}
      >
        <ArrowLeft className="w-5 h-5" aria-hidden="true" />
      </Link>
      <h1 className="min-w-0 truncate text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-white">
        Chi tiết bài trắc nghiệm
      </h1>
    </div>
  );

  const containerClass =
    'max-w-6xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5 sm:space-y-6 pb-[calc(16px+env(safe-area-inset-bottom))] overflow-x-hidden';

  if (isLoading) {
    return (
      <div className={containerClass}>
        {pageTitle}
        <DetailSkeleton />
      </div>
    );
  }

  if (error || !quiz) {
    return (
      <div className={containerClass}>
        {pageTitle}
        <div
          role="alert"
          className="p-6 sm:p-12 text-center rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl"
        >
          <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto mb-3" aria-hidden="true" />
          <p className="text-sm font-semibold text-rose-700 dark:text-rose-300 mb-4">
            {error?.message ?? 'Không tìm thấy bài trắc nghiệm.'}
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            {!error?.notFound && (
              <button
                type="button"
                onClick={() => setReloadKey((k) => k + 1)}
                className={`inline-flex min-h-[44px] items-center justify-center gap-2 px-4 py-2 text-sm font-bold rounded-xl bg-brand-600 text-white hover:bg-brand-700 transition cursor-pointer ${FOCUS_RING}`}
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                Thử lại
              </button>
            )}
            <Link
              to="/quizzes"
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 px-4 py-2 text-sm font-bold rounded-xl border border-brand-200 dark:border-brand-800 bg-white dark:bg-slate-900 text-brand-700 dark:text-brand-300 hover:bg-brand-50 dark:hover:bg-brand-950/40 transition ${FOCUS_RING}`}
            >
              Quay lại danh sách đề
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const questions = quiz.questions ?? [];
  const levelMeta = getQuizLevelMeta(quiz.level);
  const topicName = quiz.topic || 'Chung';
  const displayTitle = (typeof quiz.title === 'string' && quiz.title.trim()) || `Quiz – ${topicName}`;
  const questionCount = quiz.totalQuestions || questions.length;
  const duration = quiz.durationMinutes || QUIZ_DEFAULT_DURATION_MINUTES;
  const passingScore = quiz.passingScore ?? DEFAULT_PASSING_SCORE;
  const canStart = questionCount > 0;

  const STAT_TONES = {
    brand: { box: 'border-brand-200 dark:border-brand-800 bg-brand-50/70 dark:bg-brand-950/30', label: 'text-brand-700 dark:text-brand-300' },
    slate: { box: 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900', label: 'text-slate-700 dark:text-slate-300' },
    emerald: { box: 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30', label: 'text-emerald-700 dark:text-emerald-300' },
    amber: { box: 'border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30', label: 'text-amber-700 dark:text-amber-300' },
  } as const;
  const stats: Array<{
    label: string;
    value: string;
    Icon: React.ComponentType<{ className?: string }>;
    tone: keyof typeof STAT_TONES;
  }> = [
    { label: 'Số câu', value: `${questionCount} câu`, Icon: BookOpen, tone: 'brand' },
    { label: 'Thời gian', value: `${duration} phút`, Icon: Clock, tone: 'slate' },
    { label: 'Điểm đạt', value: `${passingScore}%`, Icon: Target, tone: 'emerald' },
  ];
  if (quiz.targetPosition) {
    stats.push({ label: 'Vị trí', value: formatPositionToVietnamese(quiz.targetPosition), Icon: Briefcase, tone: 'amber' });
  }

  const tabLabels: Record<DetailTab, string> = {
    preview: `Câu hỏi (${questions.length})`,
    history: isAuthenticated && !historyLoading && !historyError ? `Lịch sử làm bài (${attempts.length})` : 'Lịch sử làm bài',
  };

  return (
    <div className={containerClass}>
      {pageTitle}

      {/* Thẻ tổng quan đề */}
      <section
        aria-labelledby="quiz-detail-title"
        className="rounded-3xl border border-slate-400 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-xl space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] gap-5 md:gap-0 items-center">
          {/* Đề thi */}
          <div className="flex flex-col items-center text-center px-2 md:pr-6 md:border-r md:border-slate-200/80 dark:md:border-slate-800">
            <div aria-hidden="true" className="relative mb-3 flex h-24 w-32 items-center justify-center">
              <span className="absolute inset-x-2 bottom-1 h-14 rounded-full bg-brand-100/70 dark:bg-brand-950/50 blur-[2px]" />
              <span className="relative flex h-20 w-16 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-lg -rotate-6">
                <ClipboardCheck className="w-9 h-9" strokeWidth={2.2} />
              </span>
              <span className="absolute bottom-2 right-5 flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-white shadow-md ring-2 ring-white dark:ring-slate-900">
                <Star className="w-4 h-4 fill-white" />
              </span>
            </div>
            <h2
              id="quiz-detail-title"
              className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug break-words"
            >
              {displayTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{questionCount} câu hỏi</p>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
              <span className="inline-flex items-center rounded-full bg-brand-50 dark:bg-brand-950/60 px-2.5 py-0.5 text-xs font-bold text-brand-700 dark:text-brand-300">
                {topicName}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ring-inset ${QUIZ_LEVEL_BADGE_CLASSES[levelMeta.tone]}`}
                title={quiz.level ? `Mức độ: ${quiz.level}` : undefined}
              >
                <BarChart2 className="w-3.5 h-3.5" aria-hidden="true" />
                {levelMeta.label}
              </span>
            </div>
          </div>

          {/* Thông số */}
          <dl className={`grid grid-cols-2 gap-2.5 sm:gap-3 md:pl-6 ${stats.length > 3 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
            {stats.map(({ label, value, Icon, tone }) => (
              <div
                key={label}
                className={`min-w-0 rounded-2xl border px-3.5 py-3 sm:px-4 sm:py-4 ${STAT_TONES[tone].box}`}
              >
                <dt className={`flex items-center gap-1.5 text-xs sm:text-sm font-bold ${STAT_TONES[tone].label}`}>
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {label}
                </dt>
                <dd className="mt-1.5 text-base sm:text-xl font-black text-slate-900 dark:text-white break-words leading-tight">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Gợi ý + hành động */}
        <div className="flex flex-col md:flex-row md:items-center gap-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 p-3 sm:p-4">
          <p className="flex flex-1 items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
            <Info className="w-5 h-5 shrink-0 text-brand-600 dark:text-brand-400" aria-hidden="true" />
            <span>Xem trước danh sách câu hỏi. Đáp án và giải thích chi tiết sẽ hiển thị sau khi bạn làm bài.</span>
          </p>
          <div className="grid grid-cols-2 gap-3 md:flex md:shrink-0">
            <button
              type="button"
              onClick={() => startQuiz('PRACTICE')}
              disabled={!canStart}
              className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-brand-200 dark:border-brand-800 bg-white dark:bg-slate-900 px-5 text-sm sm:text-base font-bold text-brand-700 dark:text-brand-300 hover:bg-brand-50 dark:hover:bg-brand-950/40 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer ${FOCUS_RING}`}
            >
              <BookOpen className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Luyện tập</span>
            </button>
            <button
              type="button"
              onClick={() => startQuiz('EXAM')}
              disabled={!canStart}
              className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-500 px-5 sm:px-6 text-sm sm:text-base font-extrabold text-slate-900 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer ${FOCUS_RING}`}
            >
              <PlayCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Bắt đầu thi thử</span>
            </button>
          </div>
        </div>
      </section>

      {/* Tabs: Câu hỏi / Lịch sử làm bài (dạng gạch chân để không lẫn với bộ lọc câu hỏi) */}
      <div>
        <div
          role="tablist"
          aria-label="Nội dung đề"
          className="flex gap-1 overflow-x-auto border-b border-slate-200 dark:border-slate-800 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {TABS.map((tab) => {
            const selected = activeTab === tab;
            return (
              <button
                key={tab}
                ref={(el) => {
                  tabRefs.current[tab] = el;
                }}
                type="button"
                role="tab"
                id={`quiz-tab-${tab}`}
                aria-selected={selected}
                aria-controls={`quiz-tabpanel-${tab}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => selectTab(tab)}
                onKeyDown={handleTabKeyDown}
                className={`-mb-px min-h-[44px] shrink-0 whitespace-nowrap border-b-[3px] px-3 sm:px-4 text-sm sm:text-base font-bold transition cursor-pointer rounded-t-lg ${FOCUS_RING} ${
                  selected
                    ? 'border-brand-600 text-brand-700 dark:border-brand-400 dark:text-brand-300'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {tabLabels[tab]}
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id={`quiz-tabpanel-${activeTab}`}
          aria-labelledby={`quiz-tab-${activeTab}`}
          tabIndex={0}
          className="mt-5 focus-visible:outline-none"
        >
          {activeTab === 'preview' ? (
            <QuizQuestionPreviewList questions={questions} />
          ) : (
            <QuizAttemptHistoryList
              attempts={attempts}
              isLoading={historyLoading}
              error={historyError}
              isAuthenticated={isAuthenticated}
              onRetry={() => setHistoryReloadKey((k) => k + 1)}
              onStart={() => startQuiz('EXAM')}
            />
          )}
        </div>
      </div>
    </div>
  );
};
