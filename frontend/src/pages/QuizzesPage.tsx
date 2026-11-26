import React, { useEffect, useMemo, useState } from 'react';
import { QuizHeader } from '@/components/quiz/QuizHeader';
import { FlashcardFilterBar } from '@/components/flashcard/FlashcardFilterBar';
import { QuizSidebar } from '@/components/quiz/QuizSidebar';
import { quizService, QuizItem } from '@/services/quizService';
import { QuizFolderCard } from '@/components/quiz/QuizFolderCard';
import { QuizModeSelectModal } from '@/components/quiz/QuizModeSelectModal';
import { WrongQuizBankModal } from '@/components/quiz/WrongQuizBankModal';
import { requestStudyFullscreen } from '@/utils/fullscreen';
import { ChevronLeft, ChevronRight, RefreshCw, BookOpen, RotateCcw } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { formatPositionToVietnamese, normalizeToPositionEnum } from '@/utils/positionUtils';

export const QuizzesPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const rawPosParam = searchParams.get('position') || searchParams.get('career') || '';
  const rawTopicParam = searchParams.get('topic') || searchParams.get('tech') || '';
  const rawSearchParam = searchParams.get('search') || '';

  const posFromSearch = normalizeToPositionEnum(rawSearchParam);
  const initialNormalizedCareer = normalizeToPositionEnum(rawPosParam) || posFromSearch;
  const initialSearchText = posFromSearch ? '' : (rawSearchParam || '');

  const [searchQuery, setSearchQuery] = useState<string>(initialSearchText);
  const [sortBy, setSortBy] = useState<string>('NEWEST');
  const [selectedTechs, setSelectedTechs] = useState<string[]>(rawTopicParam ? [rawTopicParam] : []);
  const [selectedCareers, setSelectedCareers] = useState<string[]>(
    initialNormalizedCareer ? [initialNormalizedCareer] : []
  );
  const [filterTechOptions, setFilterTechOptions] = useState<string[]>([]);
  const [filterCareerOptions, setFilterCareerOptions] = useState<string[]>([]);
  const [level, setLevel] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);

  const [quizzes, setQuizzes] = useState<QuizItem[]>([]);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedQuizForMode, setSelectedQuizForMode] = useState<QuizItem | null>(null);
  const [isWrongBankOpen, setIsWrongBankOpen] = useState<boolean>(
    searchParams.get('tab') === 'wrong'
  );

  const QUIZ_LEVEL_OPTIONS = [
    { value: '', label: 'Tất cả mức độ' },
    { value: 'BEGINNER', label: 'Cơ bản' },
    { value: 'INTERMEDIATE', label: 'Nâng cao' },
  ];

  const QUIZ_SORT_OPTIONS = [
    { value: 'NEWEST', label: 'Mới nhất' },
    { value: 'OLDEST', label: 'Cũ nhất' },
    { value: 'TITLE_ASC', label: 'Tên đề A → Z' },
    { value: 'TITLE_DESC', label: 'Tên đề Z → A' },
    { value: 'DURATION_ASC', label: 'Thời gian làm ngắn nhất' },
    { value: 'DURATION_DESC', label: 'Thời gian làm dài nhất' },
    { value: 'QUESTIONS_DESC', label: 'Nhiều câu hỏi nhất' },
    { value: 'QUESTIONS_ASC', label: 'Ít câu hỏi nhất' },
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

  // Nạp danh mục kỹ năng (topics) thực tế từ Database của Quiz
  useEffect(() => {
    quizService.getTopics()
      .then((topics) => {
        if (topics && topics.length > 0) {
          setFilterTechOptions(topics);
          const urlTopic = searchParams.get('topic') || searchParams.get('tech') || '';
          if (urlTopic) {
            const matched = topics.find((t) => t.toLowerCase() === urlTopic.trim().toLowerCase());
            if (matched) {
              setSelectedTechs([matched]);
            } else {
              setSelectedTechs([]);
              setSearchQuery((prev) => prev || urlTopic.trim());
            }
          }
        }
      })
      .catch((err) => {
        console.warn('>>> Không thể nạp topics của Quiz từ DB:', err);
      });
  }, [searchParams]);

  // Lấy danh sách đề thi Quiz thực tế từ Database
  useEffect(() => {
    setIsLoading(true);
    quizService.getQuizzes({
      page: currentPage - 1,
      size: 50,
    })
      .then((res) => {
        const list = res.content || [];
        setQuizzes(list);
        setTotalPages(Math.max(1, res.totalPages || 1));

        // Hợp nhất các topic & targetPosition thực tế từ các đề thi đang có trong DB
        const quizTopics = Array.from(new Set(list.map((q) => q.topic).filter(Boolean))) as string[];
        if (quizTopics.length > 0) {
          setFilterTechOptions((prev) => Array.from(new Set([...prev, ...quizTopics])).sort());
        }
        const quizPositions = Array.from(
          new Set(list.map((q) => normalizeToPositionEnum(q.targetPosition)).filter(Boolean))
        );
        if (quizPositions.length > 0) {
          setFilterCareerOptions(quizPositions);
        }
      })
      .catch((err) => {
        console.warn('>>> Không thể nạp danh sách Quiz từ DB:', err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [currentPage]);

  const handleStartQuiz = (quizId: number | string, mode: 'EXAM' | 'PRACTICE') => {
    navigate(`/quizzes/${quizId}/take?mode=${mode}`);
  };

  // Lọc và sắp xếp danh sách đề thi trắc nghiệm
  const filteredQuizzes = useMemo(() => {
    let result = [...quizzes];

    // 1. Tìm kiếm theo từ khóa
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (quiz) =>
          quiz.title.toLowerCase().includes(q) ||
          (quiz.topic || '').toLowerCase().includes(q)
      );
    }

    // 2. Lọc theo kỹ năng công nghệ
    if (selectedTechs.length > 0) {
      result = result.filter((quiz) =>
        selectedTechs.some(
          (tech) =>
            (quiz.topic || '').toLowerCase().includes(tech.toLowerCase()) ||
            quiz.title.toLowerCase().includes(tech.toLowerCase())
        )
      );
    }

    // 3. Lọc theo nghề nghiệp
    if (selectedCareers.length > 0 && selectedCareers[0] && selectedCareers[0] !== 'ALL') {
      result = result.filter((quiz) =>
        selectedCareers.some(
          (career) => {
            if (!career || career === 'ALL') return true;
            const cLower = career.toLowerCase();
            const targetPos = (quiz.targetPosition || '').toLowerCase();
            const titleLower = quiz.title.toLowerCase();
            const topicLower = (quiz.topic || '').toLowerCase();
            const viLabel = formatPositionToVietnamese(career).toLowerCase();
            const keyword = career.replace(/_DEVELOPER|_ENGINEER/i, '').toLowerCase();
            return (
              targetPos === cLower ||
              targetPos.includes(cLower) ||
              titleLower.includes(cLower) ||
              topicLower.includes(cLower) ||
              titleLower.includes(viLabel) ||
              topicLower.includes(viLabel) ||
              (keyword ? titleLower.includes(keyword) || topicLower.includes(keyword) : false)
            );
          }
        )
      );
    }

    // 4. Lọc theo level
    if (level) {
      result = result.filter((quiz) => (quiz.level || '').toUpperCase() === level.toUpperCase());
    }

    // 5. Sắp xếp theo lựa chọn
    if (sortBy === 'TITLE_ASC') {
      result.sort((a, b) => a.title.localeCompare(b.title, 'vi'));
    } else if (sortBy === 'TITLE_DESC') {
      result.sort((a, b) => b.title.localeCompare(a.title, 'vi'));
    } else if (sortBy === 'DURATION_ASC') {
      result.sort((a, b) => (a.durationMinutes || 0) - (b.durationMinutes || 0));
    } else if (sortBy === 'DURATION_DESC') {
      result.sort((a, b) => (b.durationMinutes || 0) - (a.durationMinutes || 0));
    } else if (sortBy === 'QUESTIONS_DESC') {
      result.sort((a, b) => (b.totalQuestions || 0) - (a.totalQuestions || 0));
    } else if (sortBy === 'QUESTIONS_ASC') {
      result.sort((a, b) => (a.totalQuestions || 0) - (b.totalQuestions || 0));
    } else if (sortBy === 'OLDEST') {
      result.sort((a, b) => new Date(a.createdAt || '').getTime() - new Date(b.createdAt || '').getTime());
    } else {
      // NEWEST
      result.sort((a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime());
    }

    return result;
  }, [quizzes, searchQuery, selectedTechs, selectedCareers, level, sortBy]);

  return (
    <div className="max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 animate-fadeIn">
      {/* 1. Header Banner */}
      <QuizHeader />

      {/* 2. Main 2-Column Grid: Left Sidebar (Filters + History) & Right Content (Quiz Cards) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Bộ lọc tìm kiếm & Lịch sử thi (Sidebar) */}
        <div className="lg:col-span-4 xl:col-span-3 space-y-6 sticky top-20">
          {/* Bộ lọc tìm kiếm */}
          <FlashcardFilterBar
            layout="vertical"
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Tìm kiếm bài trắc nghiệm..."
            selectedTechs={selectedTechs}
            onTechsChange={setSelectedTechs}
            selectedCareers={selectedCareers}
            onCareersChange={setSelectedCareers}
            level={level}
            onLevelChange={setLevel}
            levelLabel="Mức độ câu hỏi"
            levelOptions={QUIZ_LEVEL_OPTIONS}
            sortBy={sortBy}
            onSortChange={setSortBy}
            techOptions={filterTechOptions}
            careerOptions={filterCareerOptions}
            sortOptions={QUIZ_SORT_OPTIONS}
            onReset={() => {
              setSearchQuery('');
              setSelectedTechs([]);
              setSelectedCareers([]);
              setLevel('');
              setSortBy('NEWEST');
            }}
          />

          {/* Lịch sử làm bài thi gần đây */}
          <QuizSidebar />
        </div>

        {/* Right Column: Quiz Cards Grid */}
        <div className="lg:col-span-8 xl:col-span-9 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Danh sách bài trắc nghiệm
            </h3>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsWrongBankOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs font-bold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Ôn lại câu đã sai
              </button>
              <span className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">
                {isLoading ? 'Đang tải...' : `Hiển thị ${filteredQuizzes.length} đề thi`}
              </span>
            </div>
          </div>
          {isLoading ? (
            <div className="p-12 text-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
              <RefreshCw className="w-8 h-8 text-brand-600 animate-spin mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Đang tải danh sách bài trắc nghiệm từ hệ thống...
              </p>
            </div>
          ) : filteredQuizzes.length === 0 ? (
            <div className="p-12 text-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
              <BookOpen className="w-12 h-12 text-slate-400 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                Không tìm thấy bài trắc nghiệm nào
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-4">
                Hãy thử thay đổi từ khóa tìm kiếm hoặc điều chỉnh bộ lọc công nghệ.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedTechs([]);
                  setSelectedCareers([]);
                  setLevel('');
                }}
                className="px-4 py-2 text-xs font-bold rounded-xl bg-brand-600 text-white hover:bg-brand-700 transition cursor-pointer"
              >
                Đặt lại bộ lọc
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredQuizzes.map((quiz) => (
                <QuizFolderCard
                  key={quiz.id}
                  quiz={quiz}
                  onSelect={(selected) => setSelectedQuizForMode(selected)}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  className={`w-8 h-8 rounded-lg font-bold text-xs cursor-pointer transition ${
                    currentPage === pageNum
                      ? 'bg-brand-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {pageNum}
                </button>
              ))}
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modal Chọn Chế Độ Làm Bài (Làm 1 câu / Làm cả bài thi) */}
      <QuizModeSelectModal
        isOpen={Boolean(selectedQuizForMode)}
        quiz={selectedQuizForMode}
        onClose={() => setSelectedQuizForMode(null)}
        onSelectMode={(quizId, mode) => {
          setSelectedQuizForMode(null);
          void requestStudyFullscreen();
          handleStartQuiz(quizId, mode);
        }}
      />

      <WrongQuizBankModal
        isOpen={isWrongBankOpen}
        onClose={() => setIsWrongBankOpen(false)}
      />
    </div>
  );
};
