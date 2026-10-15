import React from 'react';
import { CheckCircle2, Target } from 'lucide-react';

interface InterviewStrengthsWeaknessesProps {
  strengths?: string[];
  weaknesses?: string[];
}

export const InterviewStrengthsWeaknesses: React.FC<InterviewStrengthsWeaknessesProps> = ({
  strengths = [],
  weaknesses = [],
}) => {
  if (!strengths.length && !weaknesses.length) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Strengths Column */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-4">
        <div className="flex items-start justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>Năng Lực Vượt Trội</span>
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              Điểm Mạnh Nổi Bật
            </h3>
            <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 mt-0.5">
              Các kỹ năng và biểu hiện được đánh giá cao trong buổi phỏng vấn
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shrink-0">
            {strengths.length} điểm mạnh
          </span>
        </div>

        {strengths.length > 0 ? (
          <div className="space-y-3">
            {strengths.map((str, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-emerald-50/40 dark:bg-slate-800/60 border border-emerald-100 dark:border-slate-700/60 flex items-start gap-3 transition hover:border-emerald-300"
              >
                <span className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  ✓
                </span>
                <p className="text-sm sm:text-base font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                  {str}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500 italic">Chưa ghi nhận điểm mạnh nổi bật.</p>
        )}
      </div>

      {/* Weaknesses Column */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-4">
        <div className="flex items-start justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1">
              <Target className="w-4 h-4" />
              <span>Kỹ Năng Cần Cải Thiện</span>
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              Điểm Cần Hoàn Thiện
            </h3>
            <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 mt-0.5">
              Nội dung trọng tâm cần rèn luyện thêm để bứt phá điểm số ở các buổi phỏng vấn tới
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800 shrink-0">
            {weaknesses.length} điểm yếu
          </span>
        </div>

        {weaknesses.length > 0 ? (
          <div className="space-y-3">
            {weaknesses.map((weak, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-amber-50/40 dark:bg-slate-800/60 border border-amber-100 dark:border-slate-700/60 flex items-start gap-3 transition hover:border-amber-300"
              >
                <span className="w-6 h-6 rounded-lg bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  !
                </span>
                <p className="text-sm sm:text-base font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                  {weak}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500 italic">Buổi phỏng vấn không ghi nhận hạn chế đáng kể.</p>
        )}
      </div>
    </div>
  );
};
