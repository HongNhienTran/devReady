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
    <div className="p-4.5 rounded-2xl bg-gradient-to-br from-indigo-50/80 via-white to-blue-50/80 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60 shadow-md space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-brand-600 dark:text-brand-400" />
          <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
            Bảng Đối Chiếu Cải Thiện (Before vs After)
          </h4>
        </div>
        {isImproved && (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
            +{scoreDiff} Điểm ATS
          </span>
        )}
      </div>

      {/* Score Comparison Bars */}
      <div className="grid grid-cols-2 gap-3">
        {/* Before */}
        <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-center space-y-1">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Điểm Ban Đầu</p>
          <p className="text-2xl font-black text-slate-600 dark:text-slate-400">{initialScore}/100</p>
        </div>

        {/* After */}
        <div className="p-3 rounded-xl bg-brand-50/80 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800 text-center space-y-1 relative overflow-hidden">
          <p className="text-[11px] font-bold text-brand-600 dark:text-brand-400 uppercase">Điểm Sau Tối Ưu</p>
          <p className="text-2xl font-black text-brand-600 dark:text-brand-400">{currentScore}/100</p>
        </div>
      </div>

      {/* Metric Breakdown */}
      <div className="space-y-2 text-xs">
        <div className="flex items-center justify-between p-2 rounded-lg bg-white/60 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
          <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            <span>Kỹ năng đã bổ sung vào CV:</span>
          </span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400">+{skillsAddedCount} kỹ năng</span>
        </div>

        <div className="flex items-center justify-between p-2 rounded-lg bg-white/60 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
          <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
            <span>Độ thiếu hụt từ khóa ATS:</span>
          </span>
          <span className="font-bold text-slate-800 dark:text-slate-200">
            {initialMissingCount} <ArrowRight className="w-3 h-3 inline text-slate-400" /> {currentMissingCount}
          </span>
        </div>
      </div>
    </div>
  );
};
