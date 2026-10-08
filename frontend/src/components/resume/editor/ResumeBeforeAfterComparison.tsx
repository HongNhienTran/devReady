import React from 'react';
import { TrendingUp, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';

interface Props {
  initialScore: number;
  currentScore: number;
  initialMissingCount: number;
  currentMissingCount: number;
  skillsAddedCount: number;
}

export const ResumeBeforeAfterComparison: React.FC<Props> = ({
  initialScore,
  currentScore,
  initialMissingCount,
  currentMissingCount,
  skillsAddedCount,
}) => {
  const scoreDiff = currentScore - initialScore;
  const isImproved = scoreDiff > 0;

  return (
    <div className="p-4.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 shadow-2xs space-y-3.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wide">
            Đối Chiếu Cải Thiện
          </h4>
        </div>
        {isImproved && (
          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            +{scoreDiff} Điểm đánh giá
          </span>
        )}
      </div>

      {/* Score Comparison Bars */}
      <div className="grid grid-cols-2 gap-2.5">
        {/* Before */}
        <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-700/60 text-center space-y-0.5">
          <p className="text-[11px] font-medium text-slate-400">Điểm ban đầu</p>
          <p className="text-xl font-bold text-slate-600 dark:text-slate-400">{initialScore}/100</p>
        </div>

        {/* After */}
        <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-900/60 text-center space-y-0.5">
          <p className="text-[11px] font-medium text-blue-600 dark:text-blue-400">Điểm sau tối ưu</p>
          <p className="text-xl font-bold text-blue-600 dark:text-blue-400">{currentScore}/100</p>
        </div>
      </div>

      {/* Metric Breakdown */}
      <div className="space-y-1.5 text-xs">
        <div className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-900/80 border border-slate-200/60 dark:border-slate-700/60">
          <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            <span>Kỹ năng đã bổ sung:</span>
          </span>
          <span className="font-semibold text-emerald-600 dark:text-emerald-400">+{skillsAddedCount} kỹ năng</span>
        </div>

        <div className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-900/80 border border-slate-200/60 dark:border-slate-700/60">
          <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
            <span>Số từ khóa còn thiếu:</span>
          </span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {initialMissingCount} <ArrowRight className="w-3 h-3 inline text-slate-400 mx-0.5" /> {currentMissingCount}
          </span>
        </div>
      </div>
    </div>
  );
};
