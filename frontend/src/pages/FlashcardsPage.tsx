import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FlashcardHeader } from '@/components/flashcard/FlashcardHeader';
import { FlashcardFilterBar } from '@/components/flashcard/FlashcardFilterBar';
import { FlashcardSidebar } from '@/components/flashcard/FlashcardSidebar';
import { RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import { flashcardService, FlashcardId } from '@/services/flashcardService';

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
  const initialSearch = searchParams.get('search') || searchParams.get('topic') || searchParams.get('tech') || '';
  const initialCareer = searchParams.get('career') || searchParams.get('position') || '';

  const [searchQuery, setSearchQuery] = useState<string>(initialSearch);
  const [sortBy, setSortBy] = useState<string>('DEFAULT');
  const [selectedTechs, setSelectedTechs] = useState<string[]>([]);
  const [selectedCareers, setSelectedCareers] = useState<string[]>(initialCareer ? [initialCareer] : []);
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

  useEffect(() => {
    const loadInitialFilterData = async () => {
      try {
        const options = await flashcardService.getFilterOptions();
        const techValues = options.technologies ?? [];
        const careerValues = options.positions ?? [];

        setFilterTechOptions(techValues);
        setFilterCareerOptions(careerValues);
        setSelectedTechs([]);
        setSelectedCareers([]);
      } catch (error) {
        console.error('Failed to load flashcard filter options:', error);
      }
    };

    loadInitialFilterData();
  }, []);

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
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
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

            {filteredFlashcards.map((set) => {
              const isNew = set.status === 'NEW';
              const isInProgress = set.status === 'IN_PROGRESS';
              const isCompleted = set.status === 'COMPLETED';
              const levelLabel = (set.level || 'BEGINNER').toUpperCase() === 'INTERMEDIATE' ? 'Nâng cao' : 'Cơ bản';

              return (
                <div
                  key={set.id}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-brand-400 dark:hover:border-brand-500 transition-all duration-200 shadow-sm hover:shadow-md flex flex-col justify-between space-y-3.5 group"
                >
                  {/* Top Row: Tech Tag + Level Tag (đồng bộ chuẩn UI Quiz) */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700">
                      {set.topic || 'Chung'}
                    </span>
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                      (set.level || '').toUpperCase() === 'INTERMEDIATE'
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/50'
                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/50'
                    }`}>
                      {levelLabel}
                    </span>
                  </div>

                  {/* Mid: Logo + Title */}
                  <div className="flex items-start gap-3 pt-0.5">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 text-yellow-400 dark:bg-yellow-400 dark:text-slate-950 font-black text-sm flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                      {set.logo}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-2">
                        {set.title}
                      </h4>
                    </div>
                  </div>

                  {/* Bottom: Progress / Count & Action Button */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
                    <div>
                      {isNew && (
                        <span className="text-slate-500 dark:text-slate-400">
                          Bao gồm: <strong>{set.total } thẻ</strong>
                        </span>
                      )}
                      {isInProgress && (
                        <span className="text-brand-600 dark:text-brand-400 font-semibold">
                          Tiến độ: <strong>{set.completed}/{set.total}</strong>
                        </span>
                      )}
                      {isCompleted && (
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                          Tiến độ: <strong>{set.total}/{set.total}</strong>
                        </span>
                      )}
                    </div>

                    {isNew && (
                      <button
                        type="button"
                        onClick={() => handleStudy(set.id)}
                        className="px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-200 hover:bg-brand-600 hover:text-white dark:bg-slate-800 dark:hover:bg-brand-600 text-slate-700 dark:text-slate-200 transition cursor-pointer active:scale-95"
                      >
                        Học ngay
                      </button>
                    )}

                    {isInProgress && (
                      <button
                        type="button"
                        onClick={() => handleStudy(set.id)}
                        className="px-3 py-1.5 text-xs font-bold rounded-lg bg-brand-50 hover:bg-brand-600 text-brand-700 hover:text-white dark:bg-brand-950/60 dark:hover:bg-brand-600 dark:text-brand-300 transition cursor-pointer active:scale-95"
                      >
                        Tiếp tục
                      </button>
                    )}

                    {isCompleted && (
                      <button
                        type="button"
                        onClick={() => handleStudy(set.id)}
                        className="px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition cursor-pointer active:scale-95 flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Học lại</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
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
