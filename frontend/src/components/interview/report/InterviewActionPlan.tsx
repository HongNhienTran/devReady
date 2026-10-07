import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

interface InterviewActionPlanProps {
  actionPlan?: string[];
}

export const InterviewActionPlan: React.FC<InterviewActionPlanProps> = ({
  actionPlan = [],
}) => {
  if (!actionPlan || actionPlan.length === 0) return null;

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
            Kế Hoạch Cải Thiện Kỹ Năng
          </h2>
          <p className="text-sm sm:text-base font-medium text-slate-600 dark:text-slate-300 mt-1">
            Lộ trình hành động cụ thể để khắc phục các lỗ hổng kiến thức sau buổi phỏng vấn
          </p>
        </div>

        <Link
          to="/flashcards"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline"
        >
          <span>Ôn tập qua Flashcards</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {actionPlan.map((step, idx) => (
          <div
            key={idx}
            className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-3.5 flex flex-col justify-between"
          >
            <div className="space-y-2.5">
              <span className="px-3 py-1 rounded-lg bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 font-extrabold text-xs inline-block shadow-2xs">
                Bước {idx + 1}
              </span>
              <p className="text-sm sm:text-base font-medium text-slate-700 dark:text-slate-200 leading-relaxed">
                {step}
              </p>
            </div>

            <Link
              to={idx === 0 ? '/flashcards' : idx === 1 ? '/quizzes' : '/interview'}
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline pt-2"
            >
              <span>{idx === 0 ? 'Mở Flashcards' : idx === 1 ? 'Làm bài Quiz' : 'Luyện phỏng vấn lại'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};
