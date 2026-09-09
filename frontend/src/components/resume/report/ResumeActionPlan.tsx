import React from 'react';
import { Edit3 } from 'lucide-react';

interface ResumeActionPlanProps {
  suggestions?: string[];
  bulletPointRewrites?: string[];
  onOpenStudio?: () => void;
}

export const ResumeActionPlan: React.FC<ResumeActionPlanProps> = ({
  suggestions = [],
  bulletPointRewrites = [],
  onOpenStudio,
}) => {
  if (!suggestions.length && !bulletPointRewrites.length) return null;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Kế Hoạch Cải Thiện & Viết Lại Nội Dung
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Các hành động cụ thể để nâng điểm ATS và tăng tỷ lệ qua vòng hồ sơ
          </p>
        </div>

        {onOpenStudio && (
          <button
            type="button"
            onClick={onOpenStudio}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Sửa trong CV Studio</span>
          </button>
        )}
      </div>

      {/* General Suggestions */}
      {suggestions.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
            Gợi ý cải thiện trọng tâm
          </h3>
          <div className="space-y-2.5">
            {suggestions.map((item, index) => (
              <div
                key={index}
                className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Google XYZ Formula Rewrites */}
      {bulletPointRewrites.length > 0 && (
        <div className="space-y-3 pt-2">
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
              Gợi ý viết lại câu mô tả theo chuẩn Google XYZ Formula
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Công thức: "Hoàn thành [X], đo lường bằng [Y], thông qua hành động [Z]"
            </p>
          </div>

          <div className="space-y-2.5">
            {bulletPointRewrites.map((rewrite, index) => (
              <div
                key={index}
                className="p-4 rounded-2xl bg-blue-50/40 dark:bg-blue-950/20 border border-blue-200/60 dark:border-blue-900/40 text-xs sm:text-sm font-mono text-slate-800 dark:text-slate-200 leading-relaxed"
              >
                {rewrite}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
