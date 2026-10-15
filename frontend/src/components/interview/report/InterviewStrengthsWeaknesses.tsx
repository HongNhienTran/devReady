import React from 'react';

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
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Strengths Column */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-black dark:border-slate-600 p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-700 pb-5">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Điểm Mạnh Nổi Bật
          </h2>
          <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 shrink-0">
            {strengths.length} điểm nổi bật
          </span>
        </div>

        {strengths.length > 0 ? (
          <div className="space-y-3.5">
            {strengths.map((str, idx) => (
              <div
                key={idx}
                className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-800/70 border border-slate-300 dark:border-slate-700 flex items-start gap-3.5 transition hover:border-slate-400 dark:hover:border-slate-500"
              >
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs border border-slate-300 dark:border-slate-700 shrink-0 mt-0.5">
                  {(idx + 1).toString().padStart(2, '0')}
                </span>
                <p className="text-sm sm:text-base font-semibold text-slate-800 dark:text-slate-100 leading-relaxed">
                  {str}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-300 dark:border-slate-700 text-sm text-slate-500 italic">
            Chưa ghi nhận điểm mạnh nổi bật.
          </div>
        )}
      </div>

      {/* Weaknesses Column */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-black dark:border-slate-600 p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-700 pb-5">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Điểm Cần Hoàn Thiện
          </h2>
          <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300 dark:border-amber-800 shrink-0">
            {weaknesses.length} điểm cần lưu ý
          </span>
        </div>

        {weaknesses.length > 0 ? (
          <div className="space-y-3.5">
            {weaknesses.map((weak, idx) => (
              <div
                key={idx}
                className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-800/70 border border-slate-300 dark:border-slate-700 flex items-start gap-3.5 transition hover:border-slate-400 dark:hover:border-slate-500"
              >
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs border border-slate-300 dark:border-slate-700 shrink-0 mt-0.5">
                  {(idx + 1).toString().padStart(2, '0')}
                </span>
                <p className="text-sm sm:text-base font-semibold text-slate-800 dark:text-slate-100 leading-relaxed">
                  {weak}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-300 dark:border-slate-700 text-sm text-slate-500 italic">
            Buổi phỏng vấn không ghi nhận hạn chế đáng kể.
          </div>
        )}
      </div>
    </div>
  );
};

