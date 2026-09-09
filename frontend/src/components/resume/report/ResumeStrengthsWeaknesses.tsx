import React from 'react';

interface ResumeStrengthsWeaknessesProps {
  strengths?: string[];
  weaknesses?: string[];
}

export const ResumeStrengthsWeaknesses: React.FC<ResumeStrengthsWeaknessesProps> = ({
  strengths = [],
  weaknesses = [],
}) => {
  if (!strengths.length && !weaknesses.length) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      
      {/* Strengths Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-4">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Điểm Mạnh Nổi Bật
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Các yếu tố giúp hồ sơ của bạn gây ấn tượng với nhà tuyển dụng
          </p>
        </div>

        {strengths.length > 0 ? (
          <div className="space-y-2.5">
            {strengths.map((item, index) => (
              <div
                key={index}
                className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
              >
                {item}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 italic">Chưa có dữ liệu điểm mạnh.</p>
        )}
      </div>

      {/* Weaknesses Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-4">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Điểm Cần Hoàn Thiện
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Các điểm hạn chế có thể ảnh hưởng đến tỷ lệ lọc hồ sơ tự động
          </p>
        </div>

        {weaknesses.length > 0 ? (
          <div className="space-y-2.5">
            {weaknesses.map((item, index) => (
              <div
                key={index}
                className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
              >
                {item}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 italic">Hồ sơ không có hạn chế lớn.</p>
        )}
      </div>

    </div>
  );
};
