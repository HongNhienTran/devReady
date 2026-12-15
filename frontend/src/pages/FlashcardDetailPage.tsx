import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart2,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Flame,
  Info,
  Layers,
  PlayCircle,
  RefreshCw,
  Search,
  Star,
} from 'lucide-react';
import {
  flashcardService,
  FlashcardStudySessionResponse,
} from '@/services/flashcardService';
import { InlineCodeText } from '@/components/flashcard/InlineCodeText';
import { getQuizLevelMeta, QUIZ_LEVEL_BADGE_CLASSES } from '@/utils/quizLevelUtils';
import { formatPositionToVietnamese } from '@/utils/positionUtils';

type CardFilter = 'all' | 'difficult';

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900';

const isNotFoundError = (err: any) =>
  err?.status === 404 || err?.response?.status === 404 || err?.status === 400;

const DetailSkeleton: React.FC = () => (
  <div role="status" aria-label="Đang tải chi tiết bộ flashcard" className="space-y-6 motion-safe:animate-pulse">
    <div className="rounded-3xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-5 shadow-xl">
      <div className="grid grid-cols-1 md:grid-cols-[17rem_minmax(0,1fr)] gap-5 items-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-20 w-16 rounded-2xl bg-slate-200 dark:bg-slate-700" />
          <div className="h-5 w-48 rounded bg-slate-200 dark:bg-slate-700" />
          <div className="h-4 w-24 rounded bg-slate-100 dark:bg-slate-800" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 rounded-2xl bg-slate-100 dark:bg-slate-800" />
          ))}
        </div>
      </div>
      <div className="h-16 rounded-2xl bg-slate-100 dark:bg-slate-800" />
    </div>
    <div className="space-y-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-24 rounded-2xl bg-slate-100 dark:bg-slate-800" />
      ))}
    </div>
  </div>
);

export const FlashcardDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [flashcardSet, setFlashcardSet] = useState<FlashcardStudySessionResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<{ message: string; notFound: boolean } | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [filterMode, setFilterMode] = useState<CardFilter>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showDefinitions, setShowDefinitions] = useState(true);

  const setId = id && id.trim() ? id.trim() : null;

  useEffect(() => {
    let cancelled = false;
    setFlashcardSet(null);
    setError(null);
    if (!setId) {
      setIsLoading(false);
      setError({ message: 'Đường dẫn bộ flashcard không hợp lệ.', notFound: true });
      return;
    }

    setIsLoading(true);
    flashcardService
      .getFlashcardSetDetail(setId)
      .then((data) => {
        if (!cancelled) setFlashcardSet(data);
      })
      .catch((err) => {
        if (cancelled) return;
        console.warn('>>> Không thể tải chi tiết bộ Flashcard:', err);
        const notFound = isNotFoundError(err);
        setError({
          message: notFound
            ? 'Bộ flashcard không tồn tại hoặc đã ngừng hoạt động.'
            : 'Không thể tải chi tiết bộ flashcard. Vui lòng thử lại.',
          notFound,
        });
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [setId, reloadKey]);

  const cards = useMemo(() => {
    const raw = flashcardSet?.cards ?? [];
    return [...raw].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  }, [flashcardSet?.cards]);

  const difficultCount = useMemo(
    () => cards.filter((c) => Boolean(c.difficult)).length,
    [cards],
  );

  const filteredCards = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return cards.filter((c) => {
      if (filterMode === 'difficult' && !c.difficult) return false;
      if (!q) return true;
      return (
        (c.term ?? '').toLowerCase().includes(q) ||
        (c.definition ?? '').toLowerCase().includes(q)
      );
    });
  }, [cards, filterMode, searchTerm]);

  const containerClass = 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-6';

  const headerNav = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Link
        to="/flashcards"
        className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-sm font-bold text-slate-600 hover:text-brand-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-brand-400 dark:hover:bg-slate-800/70 transition ${FOCUS_RING}`}
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Quay lại danh sách Flashcard</span>
      </Link>
    </div>
  );

  if (isLoading) {
    return (
      <div className={containerClass}>
        {headerNav}
        <DetailSkeleton />
      </div>
    );
  }

  if (error || !flashcardSet) {
    return (
      <div className={containerClass}>
        {headerNav}
        <div
          role="alert"
          className="rounded-3xl border border-red-200 dark:border-red-900/60 bg-white dark:bg-slate-900 p-6 sm:p-8 text-center space-y-4 shadow-sm"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <p className="text-base font-bold text-slate-900 dark:text-white">
            {error?.message || 'Không tìm thấy bộ flashcard.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {!error?.notFound && (
              <button
                type="button"
                onClick={() => setReloadKey((k) => k + 1)}
                className={`inline-flex min-h-[44px] items-center justify-center gap-2 px-4 py-2 text-sm font-bold rounded-xl bg-brand-600 hover:bg-brand-700 text-white transition cursor-pointer ${FOCUS_RING}`}
              >
                <RefreshCw className="w-4 h-4" />
                Thử lại
              </button>
            )}
            <Link
              to="/flashcards"
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 px-4 py-2 text-sm font-bold rounded-xl border border-brand-200 dark:border-brand-800 bg-white dark:bg-slate-900 text-brand-700 dark:text-brand-300 hover:bg-brand-50 dark:hover:bg-brand-950/40 transition ${FOCUS_RING}`}
            >
              Quay lại danh sách Flashcard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totalCards = flashcardSet.totalCards || cards.length;
  const masteredCards = flashcardSet.masteredCards ?? 0;
  const durationMinutes = Math.max(10, Math.round(totalCards * 1.2));
  const levelMeta = getQuizLevelMeta(flashcardSet.level);
  const topicName = flashcardSet.topic || 'Chung';
  const displayTitle =
    (typeof flashcardSet.title === 'string' && flashcardSet.title.trim()) ||
    `Flashcard – ${topicName}`;
  const canStart = totalCards > 0;
  const isCompleted = flashcardSet.status === 'COMPLETED';
  const isInProgress = flashcardSet.status === 'IN_PROGRESS';

  const startLabel = isInProgress ? 'Tiếp tục học' : isCompleted ? 'Học lại bộ thẻ' : 'Bắt đầu học';

  const STAT_TONES = {
    brand: {
      box: 'border-brand-200 dark:border-brand-800 bg-brand-50/70 dark:bg-brand-950/30',
      label: 'text-brand-700 dark:text-brand-300',
    },
    slate: {
      box: 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900',
      label: 'text-slate-700 dark:text-slate-300',
    },
    emerald: {
      box: 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30',
      label: 'text-emerald-700 dark:text-emerald-300',
    },
    amber: {
      box: 'border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30',
      label: 'text-amber-700 dark:text-amber-300',
    },
  } as const;

  const stats: Array<{
    label: string;
    value: string;
    Icon: React.ComponentType<{ className?: string }>;
    tone: keyof typeof STAT_TONES;
  }> = [
    { label: 'Số thẻ', value: `${totalCards} thẻ`, Icon: BookOpen, tone: 'brand' },
    { label: 'Thời gian dự kiến', value: `~${durationMinutes} phút`, Icon: Clock, tone: 'slate' },
    {
      label: 'Đã nắm vững',
      value: `${masteredCards}/${totalCards}`,
      Icon: CheckCircle2,
      tone: 'emerald',
    },
  ];
  if (flashcardSet.targetPosition) {
    stats.push({
      label: 'Vị trí',
      value: formatPositionToVietnamese(flashcardSet.targetPosition),
      Icon: Briefcase,
      tone: 'amber',
    });
  }

  return (
    <div className={containerClass}>
      {headerNav}

      {/* Thẻ tổng quan bộ Flashcard */}
      <section
        aria-labelledby="flashcard-detail-title"
        className="rounded-3xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-xl space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] gap-5 md:gap-0 items-center">
          {/* Cột trái: Nhận diện bộ thẻ */}
          <div className="flex flex-col items-center text-center px-2 md:pr-6 md:border-r md:border-slate-200/80 dark:md:border-slate-800">
            <div aria-hidden="true" className="relative mb-3 flex h-24 w-32 items-center justify-center">
              <span className="absolute inset-x-2 bottom-1 h-14 rounded-full bg-amber-100/80 dark:bg-amber-950/40 blur-[2px]" />
              <span className="relative flex h-20 w-16 items-center justify-center rounded-2xl bg-amber-400 text-slate-900 shadow-lg -rotate-6">
                <Layers className="w-9 h-9" strokeWidth={2.2} />
              </span>
              <span className="absolute bottom-2 right-5 flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-white shadow-md ring-2 ring-white dark:ring-slate-900">
                <Star className="w-4 h-4 fill-white" />
              </span>
            </div>

            <h1
              id="flashcard-detail-title"
              className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug break-words"
            >
              {displayTitle}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{totalCards} thẻ ghi nhớ</p>

            <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
              <span className="inline-flex items-center rounded-full bg-brand-50 dark:bg-brand-950/60 px-2.5 py-0.5 text-xs font-bold text-brand-700 dark:text-brand-300">
                {topicName}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ring-inset ${QUIZ_LEVEL_BADGE_CLASSES[levelMeta.tone]}`}
              >
                <BarChart2 className="w-3.5 h-3.5" aria-hidden="true" />
                {levelMeta.label}
              </span>
              {isCompleted && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Đã hoàn thành
                </span>
              )}
              {isInProgress && (
                <span className="inline-flex items-center rounded-full bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 text-xs font-bold text-blue-700 dark:text-blue-300">
                  Đang học
                </span>
              )}
            </div>
          </div>

          {/* Cột phải: Thông số */}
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

        {/* Gợi ý + nút bắt đầu học */}
        <div className="flex flex-col md:flex-row md:items-center gap-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 p-3 sm:p-4">
          <p className="flex flex-1 items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
            <Info className="w-5 h-5 shrink-0 text-brand-600 dark:text-brand-400" aria-hidden="true" />
            <span>
              Xem trước các thuật ngữ và định nghĩa bên dưới, sau đó bấm <strong>{startLabel}</strong> để vào chế độ lật thẻ ghi nhớ tương tác.
            </span>
          </p>
          <div className="flex items-center gap-3 md:shrink-0">
            <button
              type="button"
              disabled={!canStart}
              onClick={() => navigate(`/flashcards/${flashcardSet.id}/study`)}
              className={`w-full md:w-auto inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-500 px-6 text-sm sm:text-base font-extrabold text-slate-900 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer ${FOCUS_RING}`}
            >
              <PlayCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{startLabel}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Danh sách thẻ xem trước */}
      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              Danh sách thẻ ghi nhớ ({filteredCards.length})
            </h2>
            {difficultCount > 0 && (
              <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setFilterMode('all')}
                  className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                    filterMode === 'all'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Tất cả ({cards.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterMode('difficult')}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg transition cursor-pointer ${
                    filterMode === 'difficult'
                      ? 'bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5" />
                  Thẻ khó ({difficultCount})
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Tìm thuật ngữ hoặc nội dung..."
                className="w-full pl-9 pr-3 py-2 rounded-xl text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:border-brand-500 outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowDefinitions((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer ${FOCUS_RING}`}
            >
              {showDefinitions ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span>{showDefinitions ? 'Ẩn giải thích' : 'Hiện giải thích'}</span>
            </button>
          </div>
        </div>

        {filteredCards.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            Không có thẻ nào khớp với bộ lọc hiện tại.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredCards.map((card, index) => (
              <div
                key={card.id}
                className="py-4 first:pt-2 last:pb-1 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-start"
              >
                <div className="md:col-span-5 flex items-start gap-3">
                  <span className="shrink-0 w-7 h-7 rounded-lg bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 text-xs font-extrabold flex items-center justify-center mt-0.5">
                    {index + 1}
                  </span>
                  <div className="min-w-0 space-y-1.5">
                    <div className="text-sm font-bold text-slate-900 dark:text-white break-words leading-relaxed">
                      <InlineCodeText text={card.term ?? ''} />
                    </div>
                    {card.difficult && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                        <Flame className="w-3 h-3" />
                        Cần ôn kỹ
                      </span>
                    )}
                  </div>
                </div>

                <div className="md:col-span-7 pl-10 md:pl-0">
                  {showDefinitions ? (
                    <div className="text-sm text-slate-700 dark:text-slate-300 break-words leading-relaxed">
                      <InlineCodeText text={card.definition ?? ''} />
                    </div>
                  ) : (
                    <p className="text-xs italic text-slate-400 dark:text-slate-500">
                      Đang ẩn giải thích để bạn tự kiểm tra trí nhớ...
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
