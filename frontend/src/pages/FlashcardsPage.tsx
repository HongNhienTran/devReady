import React, { useState } from 'react';
import { CandidateLevel } from '@/types';
import { FlashcardHeader } from '@/components/flashcard/FlashcardHeader';
import { DevieGuidanceBar } from '@/components/interview/DevieGuidanceBar';
import { FlashcardFilterBar } from '@/components/flashcard/FlashcardFilterBar';
import { FlashcardSidebar } from '@/components/flashcard/FlashcardSidebar';
import { RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';

interface FlashcardSetMock {
  id: string;
  logo: string;
  bgLogo: string;
  title: string;
  total: number;
  completed: number;
  status: 'NEW' | 'IN_PROGRESS' | 'COMPLETED';
}

const MOCK_SETS: FlashcardSetMock[] = [
  { id: '1', logo: 'JS', bgLogo: 'bg-yellow-500', title: 'Cú pháp & Phương thức JavaScript', total: 20, completed: 0, status: 'NEW' },
  { id: '2', logo: 'JS', bgLogo: 'bg-yellow-500', title: 'Cú pháp & Phương thức JavaScript ES6+', total: 25, completed: 0, status: 'NEW' },
  { id: '3', logo: 'JS', bgLogo: 'bg-yellow-500', title: 'JavaScript Async / Await & Promises', total: 20, completed: 0, status: 'NEW' },
  { id: '4', logo: 'JS', bgLogo: 'bg-yellow-500', title: 'Cú pháp & Phương thức JavaScript DOM', total: 20, completed: 15, status: 'IN_PROGRESS' },
  { id: '5', logo: 'JS', bgLogo: 'bg-yellow-500', title: 'JavaScript Prototypes & Inheritance', total: 20, completed: 15, status: 'IN_PROGRESS' },
  { id: '6', logo: 'JS', bgLogo: 'bg-yellow-500', title: 'JavaScript Event Loop & Microtasks', total: 20, completed: 15, status: 'IN_PROGRESS' },
  { id: '7', logo: 'JS', bgLogo: 'bg-yellow-500', title: 'Cú pháp & Phương thức JavaScript OOP', total: 20, completed: 15, status: 'IN_PROGRESS' },
  { id: '8', logo: 'JS', bgLogo: 'bg-yellow-500', title: 'JavaScript Scope, Closure & Hoisting', total: 20, completed: 15, status: 'IN_PROGRESS' },
  { id: '9', logo: 'JS', bgLogo: 'bg-yellow-500', title: 'JavaScript Design Patterns & Clean Code', total: 20, completed: 20, status: 'COMPLETED' },
];

export const FlashcardsPage: React.FC = () => {
  const [selectedTechs, setSelectedTechs] = useState<string[]>(['React Native']);
  const [selectedCareers, setSelectedCareers] = useState<string[]>(['Frontend Dev']);
  const [level, setLevel] = useState<CandidateLevel>('INTERN');
  const [currentPage, setCurrentPage] = useState<number>(1);

  const handleStudy = (setId: string, title: string) => {
    alert(`🚀 Bắt đầu học bộ thẻ: "${title}" (ID: ${setId})`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 animate-fadeIn">
      {/* 1. Top Carousel Banner */}
      <FlashcardHeader />

      {/* 2. Devie Guidance Bar */}
      <DevieGuidanceBar message="Chào bạn! Hãy chọn bộ flashcard và học ngay nhé! Chinh phục thử thách của ngày hôm nay để ôn tập lại các nội dung khó nhớ của bạn!" />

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
        
        {/* Left Column: 9 Flashcard Sets Grid (70%) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              Danh sách Flashcard phù hợp
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Hiển thị 9 / 45 bộ thẻ
            </span>
          </div>

          {/* Cards 3-Column Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {MOCK_SETS.map((set) => {
              const isNew = set.status === 'NEW';
              const isInProgress = set.status === 'IN_PROGRESS';
              const isCompleted = set.status === 'COMPLETED';

              return (
                <div
                  key={set.id}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-brand-400 dark:hover:border-brand-500 transition-all duration-200 shadow-sm hover:shadow-md flex flex-col justify-between space-y-4 group"
                >
                  {/* Top: Logo + Title */}
                  <div className="flex items-start gap-3">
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
                          Bao gồm: <strong>{set.total} thẻ</strong>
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
                        onClick={() => handleStudy(set.id, set.title)}
                        className="px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-200 hover:bg-brand-600 hover:text-white dark:bg-slate-800 dark:hover:bg-brand-600 text-slate-700 dark:text-slate-200 transition cursor-pointer active:scale-95"
                      >
                        Học ngay
                      </button>
                    )}

                    {isInProgress && (
                      <button
                        type="button"
                        onClick={() => handleStudy(set.id, set.title)}
                        className="px-3 py-1.5 text-xs font-bold rounded-lg bg-brand-50 hover:bg-brand-600 text-brand-700 hover:text-white dark:bg-brand-950/60 dark:hover:bg-brand-600 dark:text-brand-300 transition cursor-pointer active:scale-95"
                      >
                        Tiếp tục
                      </button>
                    )}

                    {isCompleted && (
                      <button
                        type="button"
                        onClick={() => handleStudy(set.id, set.title)}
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
          <div className="flex items-center justify-center gap-2 pt-6">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button className="w-8 h-8 rounded-lg bg-brand-600 text-white font-bold text-xs">1</button>
            <button className="w-8 h-8 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-xs">2</button>
            <span className="text-slate-400 text-xs">...</span>
            <button className="w-8 h-8 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-xs">5</button>
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(5, p + 1))}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Column: Sidebar (30%) */}
        <div className="lg:col-span-4 space-y-6 sticky top-24">
          <FlashcardSidebar
            onStartStudy={(setId) => handleStudy(setId, 'Flashcard Set')}
          />
        </div>

      </div>
    </div>
  );
};
