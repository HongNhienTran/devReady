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
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Strengths Column */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-4">
        <div>
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
            Điểm Mạnh Nổi Bật
          </h3>
          <p className="text-sm sm:text-base font-medium text-slate-600 dark:text-slate-300 mt-1">
            Các kỹ năng và biểu hiện được đánh giá cao trong buổi phỏng vấn
          </p>
        </div>

        {strengths.length > 0 ? (
          <div className="space-y-3">
            {strengths.map((str, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-sm sm:text-base font-medium text-slate-700 dark:text-slate-200 leading-relaxed"
              >
                {str}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500 italic">Chưa ghi nhận điểm mạnh nổi bật.</p>
        )}
      </div>

      {/* Weaknesses Column */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-4">
        <div>
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
            Điểm Cần Hoàn Thiện
          </h3>
          <p className="text-sm sm:text-base font-medium text-slate-600 dark:text-slate-300 mt-1">
            Các nội dung ứng viên cần củng cố thêm để đạt kết quả tốt hơn
          </p>
        </div>

        {weaknesses.length > 0 ? (
          <div className="space-y-3">
            {weaknesses.map((weak, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-sm sm:text-base font-medium text-slate-700 dark:text-slate-200 leading-relaxed"
              >
                {weak}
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
