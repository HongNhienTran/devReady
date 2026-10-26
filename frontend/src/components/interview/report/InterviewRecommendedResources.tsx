import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { InterviewSession } from '@/types';

interface InterviewRecommendedResourcesProps {
  session?: InterviewSession | null;
}

export const InterviewRecommendedResources: React.FC<InterviewRecommendedResourcesProps> = ({
  session,
}) => {
  const displayTargetName = session?.position || 'Chuyên môn phỏng vấn';
  const filterQuery = session?.position || session?.topic || '';

  const flashcardUrl = `/flashcards?search=${encodeURIComponent(filterQuery)}`;
  const quizUrl = `/quizzes?search=${encodeURIComponent(filterQuery)}`;

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
      {/* Header */}
      <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          Gợi Ý Ôn Luyện Kiến Thức Chuyên Môn
        </h2>
      </div>

      {/* 2 Navigation Action Cards (Flashcard & Quiz) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Flashcard Action Card */}
        <Link
          to={flashcardUrl}
          className="group p-5 sm:p-6 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 hover:border-blue-500 dark:hover:border-blue-500 transition flex flex-col justify-between space-y-4"
        >
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
            Bộ thẻ Flashcard theo vị trí {displayTargetName}
          </h3>

          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400 group-hover:translate-x-1 transition-transform">
            <span>Mở danh sách Flashcard đã lọc ({displayTargetName})</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </Link>

        {/* Quiz Action Card */}
        <Link
          to={quizUrl}
          className="group p-5 sm:p-6 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 hover:border-amber-500 dark:hover:border-amber-500 transition flex flex-col justify-between space-y-4"
        >
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition">
            Bộ Quiz theo vị trí {displayTargetName}
          </h3>

          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between text-xs sm:text-sm font-semibold text-amber-600 dark:text-amber-400 group-hover:translate-x-1 transition-transform">
            <span>Mở danh sách bài Quiz đã lọc ({displayTargetName})</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </Link>
      </div>
    </div>
  );
};
