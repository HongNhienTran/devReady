import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { QuizHeader } from '@/components/quiz/QuizHeader';
import { QuizSidebar } from '@/components/quiz/QuizSidebar';
import {
  quizService,
  QuizItem,
  QuizAttemptStatusFilter,
  QuizSortOption,
} from '@/services/quizService';
import { QuizFolderCard } from '@/components/quiz/QuizFolderCard';
import { QuizFilterPanel } from '@/components/quiz/QuizFilterPanel';
import { WrongQuizBankModal } from '@/components/quiz/WrongQuizBankModal';
import { BookOpen, RotateCcw, AlertTriangle, RefreshCw } from 'lucide-react';
import { Pagination } from '@/components/ui/Pagination';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { normalizeToPositionEnum } from '@/utils/positionUtils';
import { sortQuizLevels } from '@/utils/quizLevelUtils';
import { candidateService } from '@/services/candidateService';

const PAGE_SIZE = 9;

/** Khung xương khi đang tải danh sách đề */
const QuizCardSkeleton: React.FC = () => (
  <div className="rounded-3xl border-2 border-[#FEF9E7] dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden motion-safe:animate-pulse">
    <div className="h-36 sm:h-40 bg-slate-100 dark:bg-slate-800" />
    <div className="p-5 space-y-3">
      <div className="h-5 w-4/5 rounded bg-slate-200 dark:bg-slate-700" />
      <div className="h-3 w-full rounded bg-slate-100 dark:bg-slate-800" />
      <div className="h-3 w-2/3 rounded bg-slate-100 dark:bg-slate-800" />
    </div>
    <div className="h-11 bg-slate-100 dark:bg-slate-800" />
  </div>
);

/** Đọc bộ lọc khởi tạo từ URL (vd: nhảy từ trang Báo cáo phỏng vấn sang) */
const readUrlFilters = (searchParams: URLSearchParams) => {
  const posParam = searchParams.get('position') || searchParams.get('career') || '';
  const topicParam = (searchParams.get('topic') || searchParams.get('tech') || '').trim();
  const searchParam = searchParams.get('search') || '';
  const posFromSearch = normalizeToPositionEnum(searchParam);
  return {
    position: normalizeToPositionEnum(posParam) || posFromSearch || '',
    topic: topicParam,
    search: posFromSearch ? '' : searchParam,
  };
};

export const QuizzesPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const goalRef = useRef<string>('');
  const lastLocationKey = useRef<string>(location.key);
  const [initialUrl] = useState(() => readUrlFilters(searchParams));

  // Bộ lọc (gửi toàn bộ lên server)
  const [searchInput, setSearchInput] = useState<string>(initialUrl.search);
  const [debouncedSearch, setDebouncedSearch] = useState<string>(initialUrl.search.trim());
  const debouncedSearchRef = useRef<string>(initialUrl.search.trim());
  const [selectedTopics, setSelectedTopics] = useState<string[]>(initialUrl.topic ? [initialUrl.topic] : []);
  const [position, setPosition] = useState<string>(initialUrl.position);
  const [level, setLevel] = useState<string>('');
  const [attemptStatus, setAttemptStatus] = useState<QuizAttemptStatusFilter>('ALL');
  const [sort, setSort] = useState<QuizSortOption>('newest');
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Danh mục lựa chọn lấy từ DB
  const [topicOptions, setTopicOptions] = useState<string[]>([]);
  const [levelOptions, setLevelOptions] = useState<string[]>([]);

  // Kết quả
  const [quizzes, setQuizzes] = useState<QuizItem[]>([]);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalElements, setTotalElements] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  // Đã có kết quả lần đầu: các lần tải sau giữ nguyên nội dung cũ (làm mờ) thay vì thay bằng skeleton -> không giật trang
  const [hasLoaded, setHasLoaded] = useState<boolean>(false);
  const [lockedHeight, setLockedHeight] = useState<number | undefined>(undefined);
  const resultsRef = useRef<HTMLDivElement>(null);
  const listTopRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState<number>(0);

  // Vị trí mong muốn của người dùng làm mặc định khi URL không chỉ định vị trí
  const [goalResolved, setGoalResolved] = useState<boolean>(false);
  const [positionIsDefault, setPositionIsDefault] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;
    candidateService
      .getProfile()
      .then((res) => {
        if (cancelled) return;
        const goal = normalizeToPositionEnum(res?.data?.positionGoal);
        goalRef.current = goal;
        if (goal) {
          setPosition((prev) => {
            if (prev) return prev;
            setPositionIsDefault(true);
            return goal;
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setGoalResolved(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Không có tiêu chí nào (vị trí, chủ đề, từ khóa, mức độ) thì để trống, không tải toàn bộ đề
  // Khi tìm theo từ khóa thì tìm trên toàn bộ đề: bỏ vị trí mặc định (vị trí do người dùng tự chọn vẫn giữ)
  const effectivePosition = debouncedSearch !== '' && positionIsDefault ? '' : position;
  const hasCriteria = effectivePosition !== '' || selectedTopics.length > 0 || debouncedSearch !== '' || level !== '';

  const [isWrongBankOpen, setIsWrongBankOpen] = useState<boolean>(searchParams.get('tab') === 'wrong');

  // Bấm lại tab Quiz (mỗi lần điều hướng có location.key mới) thì xoá toàn bộ bộ lọc về mặc định theo vị trí mong muốn.
  // Khai báo trước effect đồng bộ URL để tham số trên URL (nếu có) vẫn được áp dụng sau khi xoá.
  useEffect(() => {
    if (lastLocationKey.current === location.key) return;
    lastLocationKey.current = location.key;
    const goal = goalRef.current;
    setSearchInput('');
    setDebouncedSearch('');
    debouncedSearchRef.current = '';
    setSelectedTopics([]);
    setPosition(goal);
    setPositionIsDefault(Boolean(goal));
    setLevel('');
    setAttemptStatus('ALL');
    setSort('newest');
    setCurrentPage(1);
  }, [location.key]);

  // Đồng bộ lại bộ lọc khi URL query params thay đổi
  useEffect(() => {
    const next = readUrlFilters(searchParams);
    if (next.position) {
      setPositionIsDefault(false);
      setPosition(next.position);
    }
    setSearchInput(next.search);
    setDebouncedSearch(next.search.trim());
    debouncedSearchRef.current = next.search.trim();
    if (next.topic) setSelectedTopics([next.topic]);
    setCurrentPage(1);
  }, [searchParams]);

  // Nạp danh mục topic & level thực tế (chỉ quiz đang hoạt động)
  useEffect(() => {
    let cancelled = false;
    Promise.all([quizService.getTopics(), quizService.getLevels()]).then(([topics, levels]) => {
      if (cancelled) return;
      setTopicOptions([...topics].sort((a, b) => a.localeCompare(b, 'vi')));
      setLevelOptions(sortQuizLevels(levels));
      // Chuẩn hóa topic từ URL về đúng tên trong DB; nếu không có thì chuyển thành từ khóa tìm kiếm
      const urlTopic = readUrlFilters(searchParams).topic;
      if (urlTopic && topics.length > 0) {
        const matched = topics.find((t) => t.toLowerCase() === urlTopic.toLowerCase());
        if (matched) {
          setSelectedTopics([matched]);
        } else {
          setSelectedTopics([]);
          if (!debouncedSearchRef.current) {
            debouncedSearchRef.current = urlTopic;
            setSearchInput(urlTopic);
            setDebouncedSearch(urlTopic);
          }
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  // Chỉ tìm khi bấm kính lúp hoặc Enter; khi từ khóa thực sự đổi thì về trang 1
  const handleSearchSubmit = useCallback(() => {
    const next = searchInput.trim();
    if (next !== debouncedSearchRef.current) {
      debouncedSearchRef.current = next;
      setDebouncedSearch(next);
      setCurrentPage(1);
    }
  }, [searchInput]);

  const handleSearchClear = useCallback(() => {
    setSearchInput('');
    debouncedSearchRef.current = '';
    setDebouncedSearch('');
    setCurrentPage(1);
  }, []);

  // Lấy danh sách đề từ server với toàn bộ tham số lọc/sắp xếp/phân trang
  useEffect(() => {
    let cancelled = false;
    if (!goalResolved) return;
    if (!hasCriteria) {
      setQuizzes([]);
      setTotalPages(1);
      setTotalElements(0);
      setError(null);
      setIsLoading(false);
      setHasLoaded(true);
      return;
    }
    setIsLoading(true);
    setError(null);
    quizService
      .getQuizzes({
        search: debouncedSearch,
        topic: selectedTopics,
        targetPosition: effectivePosition ? [effectivePosition] : [],
        level,
        attemptStatus,
        sort,
        page: currentPage - 1,
        size: PAGE_SIZE,
      })
      .then((res) => {
        if (cancelled) return;
        setQuizzes(res.content || []);
        setTotalPages(Math.max(1, res.totalPages || 1));
        setTotalElements(res.totalElements || 0);
      })
      .catch((err) => {
        if (cancelled) return;
        console.warn('>>> Không thể nạp danh sách Quiz từ DB:', err);
        setQuizzes([]);
        setError('Không thể tải danh sách bài trắc nghiệm. Vui lòng thử lại.');
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
          setHasLoaded(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, selectedTopics, effectivePosition, level, attemptStatus, sort, currentPage, goalResolved, hasCriteria, reloadKey]);

  // Khóa chiều cao vùng kết quả trong lúc tải lại để trang không co/giãn làm nhảy vị trí cuộn
  useLayoutEffect(() => {
    if (isLoading && hasLoaded && resultsRef.current) {
      setLockedHeight(resultsRef.current.offsetHeight);
    } else if (!isLoading) {
      setLockedHeight(undefined);
    }
  }, [isLoading, hasLoaded]);

  const isRefreshing = isLoading && hasLoaded;

  // Chuyển trang: chỉ đưa đầu danh sách vào khung nhìn khi nó đã bị cuộn khuất phía trên
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    const top = listTopRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) {
      const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      listTopRef.current?.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  };

  const activeSecondaryCount =
    (effectivePosition ? 1 : 0) + (level ? 1 : 0) + (attemptStatus !== 'ALL' ? 1 : 0) + selectedTopics.length;
  const hasActiveFilters = activeSecondaryCount > 0 || searchInput.trim() !== '' || sort !== 'newest';

  const resetFilters = useCallback(() => {
    setSearchInput('');
    setDebouncedSearch('');
    debouncedSearchRef.current = '';
    setSelectedTopics([]);
    setPosition('');
    setLevel('');
    setAttemptStatus('ALL');
    setSort('newest');
    setCurrentPage(1);
  }, []);

  // Mọi thay đổi filter/sort đều đưa về trang 1
  const withPageReset = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value);
    setCurrentPage(1);
  };

  return (
    <div className="max-w-[1600px] w-full mx-auto px-0 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-6 sm:space-y-8 pb-[calc(16px+env(safe-area-inset-bottom))]">
      {/* 1. Header Banner */}
      <QuizHeader />

      {/* 2. Main 2-Column Grid: Left Sidebar (Filters + History) & Right Content (Quiz Cards) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        
        {/* Left Column: Bộ lọc tìm kiếm & Lịch sử thi (Sidebar) */}
        <div className="lg:col-span-4 xl:col-span-3 space-y-6 lg:sticky lg:top-20">
          {/* Bộ lọc tìm kiếm */}
          <QuizFilterPanel
            searchInput={searchInput}
            onSearchInputChange={setSearchInput}
            appliedSearch={debouncedSearch}
            onSearchSubmit={handleSearchSubmit}
            onSearchClear={handleSearchClear}
            sort={sort}
            onSortChange={withPageReset(setSort)}
            position={effectivePosition}
            onPositionChange={(value: string) => {
              setPositionIsDefault(false);
              setPosition(value);
              setCurrentPage(1);
            }}
            level={level}
            onLevelChange={withPageReset(setLevel)}
            levelOptions={levelOptions}
            attemptStatus={attemptStatus}
            onAttemptStatusChange={withPageReset(setAttemptStatus)}
            selectedTopics={selectedTopics}
            onTopicsChange={withPageReset(setSelectedTopics)}
            topicOptions={topicOptions}
            activeSecondaryCount={activeSecondaryCount}
            hasActiveFilters={hasActiveFilters}
            onReset={resetFilters}
          />

          {/* Lịch sử làm bài thi gần đây */}
          <QuizSidebar />
        </div>

        {/* Right Column: Quiz Cards Grid */}
        <div className="lg:col-span-8 xl:col-span-9 min-w-0 space-y-6 lg:min-h-[calc(100dvh-6rem)]">
          <div ref={listTopRef} className="flex flex-wrap items-center justify-between gap-3 scroll-mt-24">
            <h3 className="min-w-0 text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Danh sách bài trắc nghiệm
            </h3>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <button
                type="button"
                onClick={() => setIsWrongBankOpen(true)}
                className="inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs font-bold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Ôn câu sai
              </button>
              <span
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400 tabular-nums"
                aria-live="polite"
              >
                {isRefreshing && (
                  <RefreshCw className="w-3.5 h-3.5 motion-safe:animate-spin text-brand-600" aria-hidden="true" />
                )}
                {!hasLoaded ? 'Đang tải...' : error || !hasCriteria ? '' : `${totalElements} đề thi phù hợp`}
              </span>
            </div>
          </div>
          <div
            ref={resultsRef}
            aria-busy={isLoading}
            style={lockedHeight !== undefined ? { minHeight: lockedHeight } : undefined}
            className={`space-y-6 transition-opacity duration-150 ${isRefreshing ? 'opacity-60 pointer-events-none' : ''}`}
          >
          {isLoading && !hasLoaded ? (
            <div role="status" aria-label="Đang tải danh sách bài trắc nghiệm" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <QuizCardSkeleton key={i} />
              ))}
            </div>
          ) : error ? (
            <div role="alert" className="p-6 sm:p-12 text-center rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50/60 dark:bg-rose-950/30 shadow-sm">
              <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto mb-3" aria-hidden="true" />
              <p className="text-sm font-semibold text-rose-700 dark:text-rose-300 mb-4">{error}</p>
              <button
                type="button"
                onClick={() => setReloadKey((k) => k + 1)}
                className="inline-flex min-h-[44px] items-center gap-2 px-4 py-2 text-sm font-bold rounded-xl bg-brand-600 text-white hover:bg-brand-700 transition cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                Thử lại
              </button>
            </div>
          ) : quizzes.length === 0 ? (
            <div className="p-6 sm:p-12 text-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
              <BookOpen className="w-12 h-12 text-slate-400 mx-auto mb-3" aria-hidden="true" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                {hasCriteria ? 'Không tìm thấy bài trắc nghiệm nào' : 'Chưa có bài trắc nghiệm nào được hiển thị'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-4">
                {hasCriteria
                  ? 'Hãy thử thay đổi từ khóa tìm kiếm hoặc điều chỉnh bộ lọc.'
                  : 'Đặt vị trí mong muốn trong Hồ sơ, hoặc chọn vị trí, chủ đề, nhập từ khóa ở bộ lọc bên trái.'}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="min-h-[44px] px-4 py-2 text-sm font-bold rounded-xl bg-brand-600 text-white hover:bg-brand-700 transition cursor-pointer"
                >
                  Đặt lại bộ lọc
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {quizzes.map((quiz) => (
                <QuizFolderCard
                  key={quiz.id}
                  quiz={quiz}
                  onSelect={(selected) => navigate(`/quizzes/${selected.id}`)}
                />
              ))}
            </div>
          )}

          </div>

          {/* Pagination */}
          {!error && (
          <Pagination
            className="pt-4 sm:pt-6"
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
          )}
        </div>
      </div>

      <WrongQuizBankModal
        isOpen={isWrongBankOpen}
        onClose={() => setIsWrongBankOpen(false)}
      />
    </div>
  );
};
