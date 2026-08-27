import React, { useState } from 'react';
import { CandidateLevel } from '@/types';
import { QuizHeader } from '@/components/quiz/QuizHeader';
import { DevieGuidanceBar } from '@/components/interview/DevieGuidanceBar';
import { FlashcardFilterBar } from '@/components/flashcard/FlashcardFilterBar';
import { QuizSidebar } from '@/components/quiz/QuizSidebar';
import { Clock, HelpCircle, Sparkles, ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react';

interface QuizMockItem {
  id: string;
  logo: string;
  title: string;
  totalQuestions: number;
  durationMinutes: number;
  hasTaken: boolean;
  lastScore?: number;
}

const MOCK_QUIZZES: QuizMockItem[] = [
  { id: 'q1', logo: 'JS', title: 'Đề thi Cú pháp & Phương thức JavaScript Cốt Lõi', totalQuestions: 20, durationMinutes: 20, hasTaken: true, lastScore: 18 },
  { id: 'q2', logo: 'JS', title: 'JavaScript ES6+, Promises & Async Programming', totalQuestions: 25, durationMinutes: 25, hasTaken: false },
  { id: 'q3', logo: 'JS', title: 'JavaScript Event Loop, Scope & Closures Assessment', totalQuestions: 20, durationMinutes: 20, hasTaken: false },
  { id: 'q4', logo: '⚛️', title: 'React Hooks, Component Lifecycle & Performance', totalQuestions: 20, durationMinutes: 20, hasTaken: true, lastScore: 15 },
  { id: 'q5', logo: 'TS', title: 'TypeScript Types, Generics & Type Narrowing', totalQuestions: 20, durationMinutes: 20, hasTaken: false },
  { id: 'q6', logo: '☕', title: 'Java Core, Collections & Multithreading Exam', totalQuestions: 30, durationMinutes: 30, hasTaken: false },
  { id: 'q7', logo: '🍃', title: 'Spring Boot, JPA & RESTful Web Services Test', totalQuestions: 25, durationMinutes: 25, hasTaken: false },
  { id: 'q8', logo: '🐳', title: 'Docker, Containers & CI/CD Pipeline Fundamentals', totalQuestions: 20, durationMinutes: 20, hasTaken: false },
  { id: 'q9', logo: '🗄️', title: 'SQL Queries, Indexing & Database Optimization', totalQuestions: 20, durationMinutes: 20, hasTaken: true, lastScore: 19 },
];

export const QuizzesPage: React.FC = () => {
  const [selectedTechs, setSelectedTechs] = useState<string[]>(['JavaScript', 'React']);
  const [selectedCareers, setSelectedCareers] = useState<string[]>(['Frontend Dev']);
  const [level, setLevel] = useState<CandidateLevel>('INTERN');
  const [currentPage, setCurrentPage] = useState<number>(1);

  const handleStartQuiz = (quizId: string, title: string, mode: 'EXAM' | 'PRACTICE') => {
    alert(`🚀 Bắt đầu bài trắc nghiệm (ID: ${quizId}): "${title}"\n• Chế độ: ${mode === 'EXAM' ? 'Bài thi tính giờ (Toàn bộ đề)' : 'Hiển thị giải thích từng câu (Luyện tập)'}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 animate-fadeIn">
      {/* 1. Header Banner */}
      <QuizHeader />

      {/* 2. Devie Guidance Bar */}
      <DevieGuidanceBar message="Chào bạn! Hãy chọn bộ đề kiểm tra và phương thức làm bài phù hợp: Làm bài thi tính giờ hoặc Hiển thị từng câu nhé!" />

      {/* 3. Filter Bar */}
      <FlashcardFilterBar
        selectedTechs={selectedTechs}
        onTechsChange={setSelectedTechs}
        selectedCareers={selectedCareers}
        onCareersChange={setSelectedCareers}
        level={level}
        onLevelChange={setLevel}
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
              Hiển thị 9 / 36 đề thi
            </span>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {MOCK_QUIZZES.map((quiz) => {
              return (
                <div
                  key={quiz.id}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-purple-400 dark:hover:border-purple-500 transition-all duration-200 shadow-sm hover:shadow-md flex flex-col justify-between space-y-3.5 group"
                >
                  {/* Top: Logo + Title */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 font-black text-sm flex items-center justify-center shrink-0 border border-purple-200 dark:border-purple-800/60 shadow-2xs group-hover:scale-105 transition-transform">
                        {quiz.logo}
                      </div>

                      {quiz.hasTaken ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50">
                          <CheckCircle className="w-3 h-3" /> Đã thi: {quiz.lastScore}/{quiz.totalQuestions}
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500">
                          Mới
                        </span>
                      )}
                    </div>

                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors line-clamp-2 min-h-[38px]">
                      {quiz.title}
                    </h4>

                    <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-purple-500" /> {quiz.durationMinutes} phút
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <HelpCircle className="w-3 h-3 text-brand-500" /> {quiz.totalQuestions} câu hỏi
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
                        className="px-2 py-1.5 text-[11px] font-bold rounded-lg bg-purple-600 hover:bg-purple-700 text-white transition text-center shadow-xs cursor-pointer active:scale-95 flex items-center justify-center gap-1"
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
                        <Sparkles className="w-3 h-3 text-amber-500 shrink-0" />
                        <span>Từng câu</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-center gap-2 pt-6">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button className="w-8 h-8 rounded-lg bg-purple-600 text-white font-bold text-xs">1</button>
            <button className="w-8 h-8 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-xs">2</button>
            <span className="text-slate-400 text-xs">...</span>
            <button className="w-8 h-8 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-xs">4</button>
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(4, p + 1))}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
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
