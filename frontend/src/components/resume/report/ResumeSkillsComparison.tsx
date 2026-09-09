import React from 'react';

interface ResumeSkillsComparisonProps {
  matchedSkills?: string[];
  missingSkills?: string[];
}

export const ResumeSkillsComparison: React.FC<ResumeSkillsComparisonProps> = ({
  matchedSkills = [],
  missingSkills = [],
}) => {
  if (!matchedSkills.length && !missingSkills.length) return null;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
      <div>
        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
          Đối Soát Kỹ Năng Yêu Cầu
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          So khớp kỹ năng có trong CV với bộ từ khóa tuyển dụng chuẩn ATS
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Matched Skills Column */}
        <div className="p-5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/40 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300">
              Kỹ năng đã có trong CV
            </span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200">
              {matchedSkills.length} kỹ năng
            </span>
          </div>

          {matchedSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {matchedSkills.map((skill, index) => (
                <span
                  key={index}
                  className="px-3 py-1.5 text-xs font-medium rounded-xl bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shadow-2xs"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic">Chưa phát hiện kỹ năng trọng tâm khớp trong CV.</p>
          )}
        </div>

        {/* Missing Skills Column */}
        <div className="p-5 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-sm font-bold text-amber-800 dark:text-amber-300">
              Kỹ năng gợi ý bổ sung vào CV
            </span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200">
              {missingSkills.length} gợi ý
            </span>
          </div>

          {missingSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {missingSkills.map((skill, index) => (
                <span
                  key={index}
                  className="px-3 py-1.5 text-xs font-medium rounded-xl bg-white dark:bg-slate-900 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 shadow-2xs"
                >
                  + {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic">CV đã bao phủ đầy đủ các kỹ năng cốt lõi!</p>
          )}
        </div>

      </div>
    </div>
  );
};
