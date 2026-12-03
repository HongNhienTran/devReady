import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FlashcardHeader } from '@/components/flashcard/FlashcardHeader';
import { FlashcardFilterBar } from '@/components/flashcard/FlashcardFilterBar';
import { FlashcardSidebar } from '@/components/flashcard/FlashcardSidebar';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { flashcardService, FlashcardId, FlashcardSetApiResponse } from '@/services/flashcardService';
import { FlashcardFolderCard } from '@/components/flashcard/FlashcardFolderCard';
import { normalizeToPositionEnum } from '@/utils/positionUtils';

interface FlashcardSetViewModel {
  id: FlashcardId;
  logo: string;
  bgLogo: string;
  title: string;
  topic?: string;
  level?: string;
  total: number;
  completed: number;
  status: 'NEW' | 'IN_PROGRESS' | 'COMPLETED';
}

const getLogoFromTitle = (rawTitle: string | null | undefined, topic?: string) => {
  const title = rawTitle || '';
  const source = (topic || title).toUpperCase();

  if (source.includes('JAVASCRIPT') || source.includes('JS')) return 'JS';
  if (source.includes('REACT')) return 'RE';
  if (source.includes('TYPESCRIPT')) return 'TS';
  if (source.includes('HTML')) return 'HTML';
  if (source.includes('CSS')) return 'CSS';

  const initials = title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');

  return initials || 'FS';
};

// Ánh xạ dữ liệu BE -> view model. Level lấy nguyên từ BE, không tự suy diễn ở FE.
const mapFlashcardSet = (set: FlashcardSetApiResponse): FlashcardSetViewModel => {
  const status = (set.status ?? 'NEW') as FlashcardSetViewModel['status'];
  const total = Math.max(0, Number(set.totalCards ?? 0));
  const completed = Math.min(Math.max(0, Number(set.masteredCards ?? 0)), total);
  const title = (set.title ?? '').trim();

  return {
    id: set.id,
    logo: getLogoFromTitle(title, set.topic),
    bgLogo: 'bg-yellow-500',
    title,
    topic: set.topic || 'Chung',
    level: set.level ? set.level.toUpperCase() : undefined,
    total,
    completed,
    status,
  };
};

const SKELETON_CARD_COUNT = 6;

export const FlashcardsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const rawPosParam = searchParams.get('position') || searchParams.get('career') || '';
  const rawTopicParam = searchParams.get('topic') || searchParams.get('tech') || '';
  const rawSearchParam = searchParams.get('search') || '';

  const posFromSearch = normalizeToPositionEnum(rawSearchParam);
  const initialNormalizedCareer = normalizeToPositionEnum(rawPosParam) || posFromSearch;
  const initialSearchText = posFromSearch ? '' : (rawSearchParam || '');

  const [searchQuery, setSearchQuery] = useState<string>(initialSearchText);
  const [sortBy, setSortBy] = useState<string>('DEFAULT');
  const [selectedTechs, setSelectedTechs] = useState<string[]>(rawTopicParam ? [rawTopicParam] : []);
  const [selectedCareers, setSelectedCareers] = useState<string[]>(
    initialNormalizedCareer ? [initialNormalizedCareer] : []
  );
  const [filterTechOptions, setFilterTechOptions] = useState<string[]>([]);
  const [filterCareerOptions, setFilterCareerOptions] = useState<string[]>([]);
  const [level, setLevel] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [flashcardSets, setFlashcardSets] = useState<FlashcardSetViewModel[]>([]);
  const [sidebarFlashcardSets, setSidebarFlashcardSets] = useState<FlashcardSetViewModel[]>([]);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState<number>(0);

  const FLASHCARD_LEVEL_OPTIONS = [
    { value: '', label: 'Tất cả mức độ' },
    { value: 'BEGINNER', label: 'Cơ bản' },
    { value: 'INTERMEDIATE', label: 'Nâng cao' },
  ];

  const FLASHCARD_SORT_OPTIONS = [
    { value: 'DEFAULT', label: 'Mặc định' },
    { value: 'TITLE_ASC', label: 'Tên A → Z' },
    { value: 'TITLE_DESC', label: 'Tên Z → A' },
    { value: 'TOTAL_DESC', label: 'Nhiều thẻ nhất' },
    { value: 'TOTAL_ASC', label: 'Ít thẻ nhất' },
    { value: 'PROGRESS_DESC', label: 'Tiến độ học cao nhất' },
  ];

  // Đồng bộ lại bộ lọc mỗi khi URL query params thay đổi (ví dụ nhảy từ trang Báo cáo phỏng vấn sang)
  useEffect(() => {
    const posParam = searchParams.get('position') || searchParams.get('career') || '';
    const topicParam = searchParams.get('topic') || searchParams.get('tech') || '';
    const searchParam = searchParams.get('search') || '';

    const detectedPosInSearch = normalizeToPositionEnum(searchParam);
    const resolvedCareer = normalizeToPositionEnum(posParam) || detectedPosInSearch;
    const resolvedSearch = detectedPosInSearch ? '' : searchParam;

    setSelectedCareers(resolvedCareer ? [resolvedCareer] : []);
    setSearchQuery(resolvedSearch);
    if (topicParam) {
      setSelectedTechs([topicParam]);
    }
    setCurrentPage(1);
  }, [searchParams]);

  useEffect(() => {
    let cancelled = false;

    const loadInitialFilterData = async () => {
      try {
        const options = await flashcardService.getFilterOptions();
        if (cancelled) return;
        const techValues = options.technologies ?? [];
        const careerValues = options.positions ?? [];

        setFilterTechOptions(techValues);
        setFilterCareerOptions(careerValues);

        // Nếu URL truyền topic nhưng topic đó không nằm trong danh mục tag công nghệ hiện có của DB,
        // tự động chuyển sang ô tìm kiếm từ khóa để vẫn lọc mượt mà mà không bị rỗng kết quả
        const urlTopic = searchParams.get('topic') || searchParams.get('tech') || '';
        if (urlTopic && techValues.length > 0) {
          const matchedTech = techValues.find((t) => t.toLowerCase() === urlTopic.trim().toLowerCase());
          if (matchedTech) {
            setSelectedTechs([matchedTech]);
          } else {
            setSelectedTechs([]);
            setSearchQuery((prev) => prev || urlTopic.trim());
          }
          setCurrentPage(1);
        }
      } catch (error) {
        if (!cancelled) console.error('Failed to load flashcard filter options:', error);
      }
    };

    void loadInitialFilterData();

    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  useEffect(() => {
    // Cờ cancelled tránh race condition khi đổi filter/trang liên tục: chỉ response mới nhất được áp dụng
    let cancelled = false;

    const loadFlashcardSets = async () => {
      try {
        setLoading(true);
        setLoadError(null);
        const data = await flashcardService.getFlashcardSets(currentPage - 1, 9, {
          technologies: selectedTechs,
          positions: selectedCareers,
          level: level || undefined,
        });
        if (cancelled) return;

        const content = Array.isArray(data?.content) ? data.content : [];
        const nextTotalPages = Math.max(0, Number(data?.totalPages ?? 0));

        setFlashcardSets(content.map(mapFlashcardSet));
        setTotalPages(nextTotalPages);
        if (nextTotalPages > 0 && currentPage > nextTotalPages) {
          setCurrentPage(nextTotalPages);
        }
      } catch (error: any) {
        if (cancelled) return;
        console.error('Failed to load flashcard sets:', error);
        setFlashcardSets([]);
        setTotalPages(0);
        setLoadError(error?.message || 'Không thể tải danh sách flashcard. Vui lòng thử lại.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadFlashcardSets();

    return () => {
      cancelled = true;
    };
  }, [currentPage, selectedTechs, selectedCareers, level, reloadKey]);

  // Tìm kiếm và sắp xếp bộ flashcards
  const filteredFlashcards = React.useMemo(() => {
    let result = [...flashcardSets];

    // Tìm kiếm
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((item) => (item.title || '').toLowerCase().includes(q) || (item.topic || '').toLowerCase().includes(q));
    }

    // Level đã được BE lọc qua tham số `level`, không lọc lại ở FE để tránh lệch dữ liệu

    // Sắp xếp
    if (sortBy === 'TITLE_ASC') {
      result.sort((a, b) => (a.title || '').localeCompare(b.title || '', 'vi'));
    } else if (sortBy === 'TITLE_DESC') {
      result.sort((a, b) => (b.title || '').localeCompare(a.title || '', 'vi'));
    } else if (sortBy === 'TOTAL_DESC') {
      result.sort((a, b) => b.total - a.total);
    } else if (sortBy === 'TOTAL_ASC') {
      result.sort((a, b) => a.total - b.total);
    } else if (sortBy === 'PROGRESS_DESC') {
      result.sort((a, b) => {
        const rateA = a.total > 0 ? a.completed / a.total : 0;
        const rateB = b.total > 0 ? b.completed / b.total : 0;
        return rateB - rateA;
      });
    }

    return result;
  }, [flashcardSets, searchQuery, sortBy]);

  useEffect(() => {
    let cancelled = false;

    const loadSidebarFlashcardSets = async () => {
      try {
        const data = await flashcardService.getFlashcardSets(0, 100);
        if (cancelled) return;
        const content = Array.isArray(data?.content) ? data.content : [];
        setSidebarFlashcardSets(content.map(mapFlashcardSet));
      } catch (error) {
        if (cancelled) return;
        console.error('Failed to load flashcard sidebar sets:', error);
        setSidebarFlashcardSets([]);
      }
    };

    void loadSidebarFlashcardSets();

    return () => {
      cancelled = true;
    };
  }, []);

  // Mọi thay đổi bộ lọc đều đưa người dùng về trang 1
  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  }, []);

  const handleTechsChange = useCallback((techs: string[]) => {
    setSelectedTechs(techs);
    setCurrentPage(1);
  }, []);

  const handleCareersChange = useCallback((careers: string[]) => {
    setSelectedCareers(careers);
    setCurrentPage(1);
  }, []);

  const handleLevelChange = useCallback((nextLevel: string) => {
    setLevel(nextLevel || '');
    setCurrentPage(1);
  }, []);

  const handleSortChange = useCallback((nextSort: string) => {
    setSortBy(nextSort);
    setCurrentPage(1);
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedTechs([]);
    setSelectedCareers([]);
    setLevel('');
    setSortBy('DEFAULT');
    setCurrentPage(1);
  }, []);

  const handleRetry = useCallback(() => {
    setReloadKey((key) => key + 1);
  }, []);

  const handleStudy = (setId: FlashcardId) => {
    navigate(`/flashcards/${setId}/study`);
  };

  return (
    <div className="max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 animate-fadeIn">
      {/* 1. Top Carousel Banner */}
      <FlashcardHeader />

      {/* 2. Main 2-Column Grid: Left Sidebar (Filters + History) & Right Content (Cards) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Bộ lọc tìm kiếm & Lịch sử học (Sidebar) */}
        <div className="lg:col-span-4 xl:col-span-3 space-y-6 sticky top-20">
          {/* Bộ lọc tìm kiếm */}
          <FlashcardFilterBar
            layout="vertical"
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            searchPlaceholder="Tìm kiếm bộ flashcard..."
            selectedTechs={selectedTechs}
            onTechsChange={handleTechsChange}
            selectedCareers={selectedCareers}
            onCareersChange={handleCareersChange}
            level={level}
            onLevelChange={handleLevelChange}
            levelLabel="Mức độ thẻ"
            levelOptions={FLASHCARD_LEVEL_OPTIONS}
            sortBy={sortBy}
            onSortChange={handleSortChange}
            sortOptions={FLASHCARD_SORT_OPTIONS}
            techOptions={filterTechOptions}
            careerOptions={filterCareerOptions}
            onReset={handleResetFilters}
          />

          {/* Lịch sử đang học & hoàn thành */}
          <FlashcardSidebar
            inProgressSets={sidebarFlashcardSets.filter((set) => set.status === 'IN_PROGRESS')}
            completedSets={sidebarFlashcardSets.filter((set) => set.status === 'COMPLETED')}
            onStartStudy={(setId) => handleStudy(setId)}
          />
        </div>

        {/* Right Column: Danh sách Flashcard Sets Grid */}
        <div className="lg:col-span-8 xl:col-span-9 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Danh sách Flashcard phù hợp
            </h3>
            <span className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">
              {loading ? 'Đang tải...' : loadError ? 'Lỗi tải dữ liệu' : `Hiển thị ${filteredFlashcards.length} bộ thẻ`}
            </span>
          </div>

          {/* Cards 3-Column Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {loading && Array.from({ length: SKELETON_CARD_COUNT }, (_, index) => (
              <div
                key={`skeleton-${index}`}
                aria-hidden="true"
                className="flex h-80 flex-col overflow-hidden rounded-3xl border-2 border-[#FEF9E7] bg-white animate-pulse dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="h-44 bg-slate-100 dark:bg-slate-800/70" />
                <div className="flex-1 space-y-3 p-6">
                  <div className="h-4 w-3/4 rounded bg-slate-200 dark:bg-slate-700" />
                  <div className="h-3 w-full rounded bg-slate-100 dark:bg-slate-800" />
                  <div className="h-3 w-5/6 rounded bg-slate-100 dark:bg-slate-800" />
                </div>
                <div className="h-11 bg-slate-100 dark:bg-slate-800/70" />
              </div>
            ))}

            {!loading && loadError && (
              <div
                role="alert"
                className="col-span-full rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300 space-y-3"
              >
                <p className="font-semibold">Không thể tải danh sách flashcard</p>
                <p>{loadError}</p>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-red-600 hover:bg-red-500 text-white transition cursor-pointer"
                >
                  Thử lại
                </button>
              </div>
            )}

            {!loading && !loadError && filteredFlashcards.length === 0 && (
              <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400 space-y-3">
                <p>Không tìm thấy bộ flashcard nào phù hợp với bộ lọc hoặc từ khóa tìm kiếm.</p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-brand-600 hover:bg-brand-700 text-white transition cursor-pointer"
                >
                  Xoá bộ lọc và tìm lại
                </button>
              </div>
            )}

            {!loading && !loadError && filteredFlashcards.map((set) => (
              <FlashcardFolderCard
                key={set.id}
                set={set}
                onStudy={handleStudy}
              />
            ))}
          </div>

          {/* Pagination */}
          {!loadError && totalPages > 0 && (
            <div className="flex items-center justify-center gap-2 pt-6">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={`w-8 h-8 rounded-lg font-bold text-xs ${
                  currentPage === page
                    ? 'bg-brand-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                {page}
              </button>
            ))}
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
