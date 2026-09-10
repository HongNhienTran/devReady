import React, { useEffect, useMemo, useState } from 'react';
import { CandidateLevel } from '@/types';
import { QuizHeader } from '@/components/quiz/QuizHeader';
import { DevieGuidanceBar } from '@/components/interview/DevieGuidanceBar';
import { FlashcardFilterBar } from '@/components/flashcard/FlashcardFilterBar';
import { QuizSidebar } from '@/components/quiz/QuizSidebar';
import { quizService, QuizItem } from '@/services/quizService';
import { flashcardService } from '@/services/flashcardService';
import { Clock, HelpCircle, ChevronLeft, ChevronRight, RefreshCw, BookOpen, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const QuizzesPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('NEWEST');
  const [selectedTechs, setSelectedTechs] = useState<string[]>([]);
  const [selectedCareers, setSelectedCareers] = useState<string[]>([]);
  const [filterTechOptions, setFilterTechOptions] = useState<string[]>([]);
  const [filterCareerOptions, setFilterCareerOptions] = useState<string[]>([]);
  const [level, setLevel] = useState<CandidateLevel | ''>('');
  const [currentPage, setCurrentPage] = useState<number>(1);

  const [quizzes, setQuizzes] = useState<QuizItem[]>([]);
  const [totalElements, setTotalElements] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);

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
    quizService.getQuizzes(currentPage - 1, 9)
      .then((res) => {
        const list = res.content || [];
        setQuizzes(list);
        setTotalElements(res.totalElements || 0);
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

  const getTopicBadge = (topic?: string, title?: string) => {
    const t = (topic || title || '').toLowerCase();
    if (t.includes('react')) return '⚛️';
    if (t.includes('java') || t.includes('spring')) return '☕';
    if (t.includes('type') || t.includes('ts')) return 'TS';
    if (t.includes('script') || t.includes('js')) return 'JS';
    if (t.includes('docker') || t.includes('devops')) return '🐳';
    if (t.includes('sql') || t.includes('db') || t.includes('database')) return '🗄️';
    if (t.includes('python') || t.includes('ai')) return '🐍';
    return '💻';
  };

  const handleStartQuiz = (quizId: string, title: string, mode: 'EXAM' | 'PRACTICE') => {
    alert(`🚀 Bắt đầu bài trắc nghiệm (ID: ${quizId}): "${title}"\n• Chế độ: ${mode === 'EXAM' ? 'Bài thi tính giờ (Toàn bộ đề)' : 'Hiển thị giải thích từng câu (Luyện tập)'}`);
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
            quiz.title.toLowerCase().includes(career.toLowerCase()) ||
            (quiz.topic || '').toLowerCase().includes(career.toLowerCase())
        )
      );
    }

    // 4. Sắp xếp theo lựa chọn
    if (sortBy === 'TITLE_ASC') {
      result.sort((a, b) => a.title.localeCompare(b.title, 'vi'));
    } else if (sortBy === 'TITLE_DESC') {
      result.sort((a, b) => b.title.localeCompare(a.title, 'vi'));
    } else if (sortBy === 'DURATION_ASC') {
      result.sort((a, b) => (a.duration || 0) - (b.duration || 0));
    } else if (sortBy === 'DURATION_DESC') {
      result.sort((a, b) => (b.duration || 0) - (a.duration || 0));
    } else if (sortBy === 'QUESTIONS_DESC') {
      result.sort((a, b) => (b.questions?.length || 0) - (a.questions?.length || 0));
    } else if (sortBy === 'QUESTIONS_ASC') {
      result.sort((a, b) => (a.questions?.length || 0) - (b.questions?.length || 0));
    } else if (sortBy === 'OLDEST') {
      result.sort((a, b) => new Date(a.createdAt || '').getTime() - new Date(b.createdAt || '').getTime());
    } else {
      // NEWEST
      result.sort((a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime());
    }

    return result;
  }, [quizzes, searchQuery, selectedTechs, selectedCareers, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 animate-fadeIn">
      {/* 1. Header Banner */}
      <QuizHeader />

      {/* 2. Devie Guidance Bar */}
      <DevieGuidanceBar message="Chào bạn! Hãy chọn bộ đề kiểm tra và phương thức làm bài phù hợp: Làm bài thi tính giờ hoặc Hiển thị từng câu nhé!" />

      {/* 3. Filter Bar */}
      <FlashcardFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Tìm kiếm đề thi trắc nghiệm theo tên hoặc chủ đề..."
        selectedTechs={selectedTechs}
        onTechsChange={setSelectedTechs}
        selectedCareers={selectedCareers}
        onCareersChange={setSelectedCareers}
        level={level}
        onLevelChange={setLevel}
        sortBy={sortBy}
        onSortChange={setSortBy}
        sortOptions={QUIZ_SORT_OPTIONS}
        techOptions={filterTechOptions}
        careerOptions={filterCareerOptions}
        onReset={() => {
          setSearchQuery('');
          setSelectedTechs([]);
          setSelectedCareers([]);
          setLevel('');
          setSortBy('NEWEST');
        }}
      />

      {/* 4. Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: 9 Quiz Cards Grid (70%) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              Danh sách đề kiểm tra trắc nghiệm
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Hiển thị {filteredQuizzes.length} / {totalElements} đề thi
            </span>
          </div>

          {/* Cards Grid / Loading / Empty State */}
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <RefreshCw className="w-7 h-7 text-brand-600 animate-spin" />
              <p className="text-xs text-slate-500">Đang tải danh sách đề thi trắc nghiệm từ hệ thống...</p>
            </div>
          ) : quizzes.length === 0 ? (
            <div className="text-center py-16 px-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 mx-auto flex items-center justify-center">
                <BookOpen className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                  Chưa có bài thi trắc nghiệm nào trong cơ sở dữ liệu
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                  Hệ thống đang chuẩn bị các bộ đề thi mới theo vị trí mục tiêu. Bạn có thể quay lại sau hoặc thử làm thử thách Flashcard nhé!
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => navigate('/flashcards')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
                >
                  Sang ôn luyện Flashcards
                </button>
              </div>
            </div>
          ) : filteredQuizzes.length === 0 ? (
            <div className="text-center py-14 px-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 mx-auto flex items-center justify-center">
                <RotateCcw className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Không tìm thấy đề thi phù hợp với bộ lọc
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hãy thử chọn kỹ năng hoặc nghề nghiệp khác để xem danh sách đề thi.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedTechs([]);
                  setSelectedCareers([]);
                  setLevel('');
                  setSortBy('NEWEST');
                }}
                className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition cursor-pointer"
              >
                Đặt lại bộ lọc
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {filteredQuizzes.map((quiz) => {
                const questionCount = quiz.questions?.length ?? 10;
                return (
                  <div
                    key={quiz.id}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-brand-400 dark:hover:border-brand-500 transition-all duration-200 shadow-sm hover:shadow-md flex flex-col justify-between space-y-3.5 group"
                  >
                    {/* Top: Logo + Title */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/80 text-brand-700 dark:text-brand-300 font-black text-sm flex items-center justify-center shrink-0 border border-brand-200 dark:border-brand-800/60 shadow-2xs group-hover:scale-105 transition-transform">
                          {getTopicBadge(quiz.topic, quiz.title)}
                        </div>

                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500">
                          {quiz.topic || 'Mới'}
                        </span>
                      </div>

                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-2 min-h-[38px]">
                        {quiz.title}
                      </h4>

                      <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-brand-500" /> {quiz.duration || 15} phút
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <HelpCircle className="w-3 h-3 text-brand-500" /> {questionCount} câu hỏi
                        </span>
                      </div>
                    </div>

                    {/* 2 Chế độ làm bài ghi rõ ràng trên Card */}
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5">
                      <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        Chọn chế độ làm bài:
                      </p>

                      <div className="grid grid-cols-2 gap-1.5">
                        {/* Mode 1: Chế độ bài thi */}
                        <button
                          type="button"
                          onClick={() => handleStartQuiz(quiz.id, quiz.title, 'EXAM')}
                          className="px-2 py-1.5 text-[11px] font-bold rounded-lg bg-brand-600 hover:bg-brand-700 text-white transition text-center shadow-xs cursor-pointer active:scale-95 flex items-center justify-center gap-1"
                          title="Thi bấm giờ toàn bộ đề và nộp bài"
                        >
                          <Clock className="w-3 h-3 shrink-0" />
                          <span>Chế độ thi</span>
                        </button>

                        {/* Mode 2: Hiển thị từng câu */}
                        <button
                          type="button"
                          onClick={() => handleStartQuiz(quiz.id, quiz.title, 'PRACTICE')}
                          className="px-2 py-1.5 text-[11px] font-bold rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition text-center border border-slate-200 dark:border-slate-700 cursor-pointer active:scale-95 flex items-center justify-center gap-1"
                          title="Luyện tập xem giải thích ngay sau mỗi câu"
                        >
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

        {/* Right Column: Quiz Sidebar (No Challenge, only History) */}
        <div className="lg:col-span-4 space-y-6 sticky top-24">
          <QuizSidebar
            onRetake={(id, mode) => handleStartQuiz(id, 'Đề thi trắc nghiệm', mode)}
          />
        </div>

      </div>
    </div>
  );
};
