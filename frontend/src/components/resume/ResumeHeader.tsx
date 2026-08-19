import React from 'react';

export const ResumeHeader: React.FC = () => {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-50/90 via-sky-50/50 to-indigo-50/70 dark:from-slate-800/80 dark:via-blue-950/30 dark:to-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 transition-all duration-300 shadow-sm">
      {/* Ambient Glow */}
      <div className="absolute top-0 right-1/4 w-72 h-72 bg-blue-400/10 dark:bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Left Content */}
        <div className="flex-1 space-y-3 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/50">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            AI Resume & ATS Optimization Engine
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Chế độ đánh giá CV
          </h1>

          <p className="text-base sm:text-lg font-medium text-brand-600 dark:text-brand-400">
            Cùng Devie chuẩn bị tốt CV trước khi phỏng vấn nhé
          </p>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
            Hiểu rõ mức độ phù hợp của CV với vị trí ứng tuyển. Tự tin chỉnh sửa hồ sơ dựa trên dữ liệu phân tích khách quan để tăng cơ hội vượt qua vòng sàng lọc.
          </p>
        </div>

        {/* Right CV Illustration */}
        <div className="w-36 sm:w-44 md:w-52 shrink-0 flex items-center justify-center">
          <div className="relative group">
            <div className="absolute -inset-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl blur-xl opacity-20 group-hover:opacity-40 transition duration-500" />
            <img
              src="/cv_document.svg"
              alt="CV Document Analysis"
              className="relative w-32 h-32 sm:w-40 sm:h-40 object-contain transform group-hover:scale-105 transition-transform duration-300 drop-shadow-md"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
