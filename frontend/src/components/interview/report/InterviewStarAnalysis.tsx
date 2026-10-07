import React from 'react';

interface InterviewStarAnalysisProps {
  starBreakdown?: string[];
}

export const InterviewStarAnalysis: React.FC<InterviewStarAnalysisProps> = ({
  starBreakdown = [],
}) => {
  if (!starBreakdown || starBreakdown.length === 0) return null;

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
      <div>
        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
          Đánh Giá Cấu Trúc Trả Lời Chuẩn STAR
        </h2>
        <p className="text-sm sm:text-base font-medium text-slate-600 dark:text-slate-300 mt-1">
          Phân tích khả năng tổ chức luận điểm theo mô hình Situation - Task - Action - Result
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {starBreakdown.map((item, index) => {
          const parts = item.split(':');
          const title = parts[0]?.trim() || `Phần ${index + 1}`;
          const desc = parts.slice(1).join(':').trim();

          return (
            <div
              key={index}
              className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-2.5"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-2xs">
                  {title.charAt(0)}
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
              </div>
              <p className="text-sm sm:text-base font-medium text-slate-700 dark:text-slate-200 leading-relaxed">
                {desc || item}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
