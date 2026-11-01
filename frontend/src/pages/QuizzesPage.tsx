import React, { useEffect, useMemo, useState } from 'react';
import { QuizHeader } from '@/components/quiz/QuizHeader';
import { FlashcardFilterBar } from '@/components/flashcard/FlashcardFilterBar';
import { QuizSidebar } from '@/components/quiz/QuizSidebar';
import { quizService, QuizItem } from '@/services/quizService';
import { flashcardService } from '@/services/flashcardService';
import { Clock, HelpCircle, ChevronLeft, ChevronRight, RefreshCw, BookOpen } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';

export const QuizzesPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || searchParams.get('topic') || searchParams.get('tech') || '';
  const initialCareer = searchParams.get('career') || searchParams.get('position') || '';

  const [searchQuery, setSearchQuery] = useState<string>(initialSearch);
  const [sortBy, setSortBy] = useState<string>('NEWEST');
  const [selectedTechs, setSelectedTechs] = useState<string[]>([]);
  const [selectedCareers, setSelectedCareers] = useState<string[]>(initialCareer ? [initialCareer] : []);
  const [filterTechOptions, setFilterTechOptions] = useState<string[]>([]);
  const [filterCareerOptions, setFilterCareerOptions] = useState<string[]>([]);
  const [level, setLevel] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);

  const [quizzes, setQuizzes] = useState<QuizItem[]>([]);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);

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

  // Nạp danh mục kỹ năng (topics) và nghề nghiệp thực tế từ Database
  useEffect(() => {
    quizService.getTopics()
      .then((topics) => {
        if (topics && topics.length > 0) {
          setFilterTechOptions(topics);
        }
      })
      .catch((err) => {
        console.warn('>>> Không thể nạp topics của Quiz từ DB:', err);
      });

    flashcardService.getFilterOptions()
      .then((opts) => {
        setFilterCareerOptions(opts.positions || []);
      })
      .catch(() => {});
  }, []);

  // Lấy danh sách đề thi Quiz thực tế từ Database
  useEffect(() => {
    setIsLoading(true);
    quizService.getQuizzes({
      page: currentPage - 1,
      size: 9,
    })
      .then((res) => {
        const list = res.content || [];
        setQuizzes(list);
        setTotalPages(Math.max(1, res.totalPages || 1));

        // Hợp nhất các topic thực tế từ các đề thi đang có trong DB
        const quizTopics = Array.from(new Set(list.map((q) => q.topic).filter(Boolean))) as string[];
        if (quizTopics.length > 0) {
          setFilterTechOptions((prev) => Array.from(new Set([...prev, ...quizTopics])).sort());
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
    if (selectedCareers.length > 0) {
      result = result.filter((quiz) =>
        selectedCareers.some(
          (career) =>
            (quiz.targetPosition && quiz.targetPosition.toLowerCase() === career.toLowerCase()) ||
            quiz.title.toLowerCase().includes(career.toLowerCase()) ||
            (quiz.topic || '').toLowerCase().includes(career.toLowerCase())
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
          <div className="flex items-center justify-between">
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Danh sách bài trắc nghiệm
            </h3>
            <span className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">
              {isLoading ? 'Đang tải...' : `Hiển thị ${filteredQuizzes.length} đề thi`}
            </span>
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredQuizzes.map((quiz) => {
                const questionCount = quiz.totalQuestions || quiz.questions?.length || 0;
                const duration = quiz.durationMinutes || 15;
                const levelLabel = (quiz.level || 'BEGINNER').toUpperCase() === 'INTERMEDIATE' ? 'Nâng cao' : 'Cơ bản';

                return (
                  <div
                    key={quiz.id}
                    className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs hover:shadow-md hover:border-brand-300 dark:hover:border-brand-700 transition duration-200"
                  >
                    <div className="space-y-3">
                      {/* Top Row: Tech Tag + Level Tag */}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700">
                          {quiz.topic || 'Chung'}
                        </span>
                        <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                          (quiz.level || '').toUpperCase() === 'INTERMEDIATE'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/50'
                            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/50'
                        }`}>
                          {levelLabel}
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white line-clamp-2 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition">
                        {quiz.title}
                      </h3>

                      {/* Meta info */}
                      <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 pt-1">
                        <span className="flex items-center gap-1">
                          <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                          <strong className="text-slate-700 dark:text-slate-300 font-semibold">{questionCount}</strong> câu
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <strong className="text-slate-700 dark:text-slate-300 font-semibold">{duration}</strong> phút
                        </span>
                      </div>
                    </div>

                    {/* Bottom Action: 2 Mode buttons */}
                    <div className="pt-5 mt-2 border-t border-slate-100 dark:border-slate-800/80">
                      <div className="grid grid-cols-2 gap-2">
                        {/* Mode 1: Chế độ bài thi */}
                        <button
                          type="button"
                          onClick={() => handleStartQuiz(quiz.id, 'EXAM')}
                          className="px-2.5 py-2 text-xs font-bold rounded-xl bg-brand-600 hover:bg-brand-700 text-white transition text-center shadow-xs cursor-pointer active:scale-95 flex items-center justify-center gap-1.5"
                          title="Thi bấm giờ toàn bộ đề và nộp bài"
                        >
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          <span>Chế độ thi</span>
                        </button>

                        {/* Mode 2: Hiển thị từng câu */}
                        <button
                          type="button"
                          onClick={() => handleStartQuiz(quiz.id, 'PRACTICE')}
                          className="px-2.5 py-2 text-xs font-bold rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition text-center border border-slate-200 dark:border-slate-700 cursor-pointer active:scale-95 flex items-center justify-center gap-1.5"
                          title="Luyện tập xem giải thích ngay sau mỗi câu"
                        >
                          <BookOpen className="w-3.5 h-3.5 shrink-0" />
                          <span>Từng câu</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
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
    </div>
  );
};
