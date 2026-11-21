import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FlashcardHeader } from '@/components/flashcard/FlashcardHeader';
import { FlashcardFilterBar } from '@/components/flashcard/FlashcardFilterBar';
import { FlashcardSidebar } from '@/components/flashcard/FlashcardSidebar';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { flashcardService, FlashcardId } from '@/services/flashcardService';
import { FlashcardFolderCard } from '@/components/flashcard/FlashcardFolderCard';
import { requestStudyFullscreen } from '@/utils/fullscreen';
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

const getLogoFromTitle = (title: string, topic?: string) => {
  const source = (topic || title || '').toUpperCase();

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
    const loadInitialFilterData = async () => {
      try {
        const options = await flashcardService.getFilterOptions();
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
        }
      } catch (error) {
        console.error('Failed to load flashcard filter options:', error);
      }
    };

    loadInitialFilterData();
  }, [searchParams]);

  useEffect(() => {
    const loadFlashcardSets = async () => {
      try {
        setLoading(true);
        const data = await flashcardService.getFlashcardSets(currentPage - 1, 9, {
          technologies: selectedTechs,
          positions: selectedCareers,
          level: level || undefined,
        });

        const mapped = data.content.map((set) => {
          const status = (set.status ?? 'NEW') as 'NEW' | 'IN_PROGRESS' | 'COMPLETED';
          const total = Math.max(0, Number(set.totalCards ?? 0));
          const completed = Math.min(Math.max(0, Number(set.masteredCards ?? 0)), total);
          const rawLevel = (set.level || '').toUpperCase();
          const derivedLevel = rawLevel === 'INTERMEDIATE' || rawLevel === 'ADVANCED' || (set.title || '').toLowerCase().includes('async') || (set.title || '').toLowerCase().includes('nâng cao')
            ? 'INTERMEDIATE'
            : 'BEGINNER';

          return {
            id: set.id,
            logo: getLogoFromTitle(set.title, set.topic),
            bgLogo: 'bg-yellow-500',
            title: set.title,
            topic: set.topic || 'Chung',
            level: derivedLevel,
            total,
            completed,
            status,
          };
        });

        setFlashcardSets(mapped);
        setTotalPages(Math.max(0, data.totalPages));
        if (data.totalPages > 0 && currentPage > data.totalPages) {
          setCurrentPage(data.totalPages);
        }
      } catch (error) {
        console.error('Failed to load flashcard sets:', error);
        setFlashcardSets([]);
        setTotalPages(0);
      } finally {
        setLoading(false);
      }
    };

    loadFlashcardSets();
  }, [currentPage, selectedTechs, selectedCareers, level]);

  // Tìm kiếm và sắp xếp bộ flashcards
  const filteredFlashcards = React.useMemo(() => {
    let result = [...flashcardSets];

    // Tìm kiếm
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((item) => item.title.toLowerCase().includes(q) || (item.topic || '').toLowerCase().includes(q));
    }

    // Lọc theo level (Cơ bản / Nâng cao)
    if (level) {
      result = result.filter((item) => (item.level || 'BEGINNER').toUpperCase() === level.toUpperCase());
    }

    // Sắp xếp
    if (sortBy === 'TITLE_ASC') {
      result.sort((a, b) => a.title.localeCompare(b.title, 'vi'));
    } else if (sortBy === 'TITLE_DESC') {
      result.sort((a, b) => b.title.localeCompare(a.title, 'vi'));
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
  }, [flashcardSets, searchQuery, sortBy, level]);

  useEffect(() => {
    const loadSidebarFlashcardSets = async () => {
      try {
        const data = await flashcardService.getFlashcardSets(0, 100);

        const mapped = data.content.map((set) => {
          const status = (set.status ?? 'NEW') as 'NEW' | 'IN_PROGRESS' | 'COMPLETED';
          const total = Math.max(0, Number(set.totalCards ?? 0));
          const completed = Math.min(Math.max(0, Number(set.masteredCards ?? 0)), total);
          const rawLevel = (set.level || '').toUpperCase();
          const derivedLevel = rawLevel === 'INTERMEDIATE' || rawLevel === 'ADVANCED' || (set.title || '').toLowerCase().includes('async') || (set.title || '').toLowerCase().includes('nâng cao')
            ? 'INTERMEDIATE'
            : 'BEGINNER';

          return {
            id: set.id,
            logo: getLogoFromTitle(set.title, set.topic),
            bgLogo: 'bg-yellow-500',
            title: set.title,
            topic: set.topic || 'Chung',
            level: derivedLevel,
            total,
            completed,
            status,
          };
        });

        setSidebarFlashcardSets(mapped);
      } catch (error) {
        console.error('Failed to load flashcard sidebar sets:', error);
        setSidebarFlashcardSets([]);
      }
    };

    loadSidebarFlashcardSets();
  }, []);

  const handleStudy = (setId: FlashcardId) => {
    void requestStudyFullscreen();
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
            onSearchChange={setSearchQuery}
            searchPlaceholder="Tìm kiếm bộ flashcard..."
            selectedTechs={selectedTechs}
            onTechsChange={setSelectedTechs}
            selectedCareers={selectedCareers}
            onCareersChange={setSelectedCareers}
            level={level}
            onLevelChange={setLevel}
            levelLabel="Mức độ thẻ"
            levelOptions={FLASHCARD_LEVEL_OPTIONS}
            sortBy={sortBy}
            onSortChange={setSortBy}
            sortOptions={FLASHCARD_SORT_OPTIONS}
            techOptions={filterTechOptions}
            careerOptions={filterCareerOptions}
            onReset={() => {
              setSearchQuery('');
              setSelectedTechs([]);
              setSelectedCareers([]);
              setLevel('');
              setSortBy('DEFAULT');
            }}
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
              {loading ? 'Đang tải...' : `Hiển thị ${filteredFlashcards.length} bộ thẻ`}
            </span>
          </div>

          {/* Cards 3-Column Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {!loading && filteredFlashcards.length === 0 && (
              <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400 space-y-3">
                <p>Không tìm thấy bộ flashcard nào phù hợp với bộ lọc hoặc từ khóa tìm kiếm.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedTechs([]);
                    setSelectedCareers([]);
                    setLevel('');
                    setSortBy('DEFAULT');
                  }}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-brand-600 hover:bg-brand-700 text-white transition cursor-pointer"
                >
                  Xoá bộ lọc và tìm lại
                </button>
              </div>
            )}

            {filteredFlashcards.map((set) => (
              <FlashcardFolderCard
                key={set.id}
                set={set}
                onStudy={handleStudy}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 0 && (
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
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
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
