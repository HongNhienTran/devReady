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
    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-black dark:border-slate-600 p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-700 pb-5">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Gợi Ý Ôn Luyện Kiến Thức Chuyên Môn
        </h2>
      </div>

      {/* 2 Navigation Action Cards (Flashcard & Quiz) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Flashcard Action Card */}
        <Link
          to={flashcardUrl}
          className="group p-5 sm:p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 transition flex flex-col justify-between space-y-4"
        >
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
            Bộ thẻ Flashcard theo vị trí {displayTargetName}
          </h3>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs sm:text-sm font-bold text-blue-600 dark:text-blue-400 group-hover:translate-x-1 transition-transform">
            <span>Mở danh sách Flashcard đã lọc ({displayTargetName})</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </Link>

        {/* Quiz Action Card */}
        <Link
          to={quizUrl}
          className="group p-5 sm:p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-700 hover:border-amber-500 dark:hover:border-amber-500 transition flex flex-col justify-between space-y-4"
        >
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition">
            Bộ Quiz theo vị trí {displayTargetName}
          </h3>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs sm:text-sm font-bold text-amber-600 dark:text-amber-400 group-hover:translate-x-1 transition-transform">
            <span>Mở danh sách bài Quiz đã lọc ({displayTargetName})</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </Link>
      </div>
    </div>
  );
};
