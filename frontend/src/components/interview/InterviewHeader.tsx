import React from 'react';

export const InterviewHeader: React.FC = () => {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-50/80 via-indigo-50/50 to-purple-50/60 dark:from-slate-800/80 dark:via-indigo-950/30 dark:to-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 transition-all duration-300 shadow-sm">
      {/* Background Decorative Glow */}
      <div className="absolute top-0 right-1/4 w-72 h-72 bg-brand-400/10 dark:bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Left Text Content */}
        <div className="flex-1 space-y-3 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-brand-100 dark:bg-brand-950/80 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800/50">
            <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
            AI Devie Simulation Mode
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Chế độ phỏng vấn chuyên sâu
          </h1>

          <p className="text-base sm:text-lg font-medium text-brand-600 dark:text-brand-400">
            Chinh phục phòng phỏng vấn thực tế cùng Devie
          </p>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
            Trải nghiệm không gian phỏng vấn giả lập 1:1 với AI. Sẵn sàng đối mặt với chuỗi câu hỏi đào sâu chuyên môn, rèn luyện phản xạ thực chiến và nhận báo cáo đánh giá chi tiết ngay sau buổi học.
          </p>
        </div>

        {/* Right Mascot Robot / Banner */}
        <div className="w-44 sm:w-52 md:w-64 shrink-0 flex items-center justify-center">
          <div className="relative group">
            <div className="absolute -inset-2 bg-gradient-to-r from-brand-500 to-indigo-500 rounded-2xl blur-xl opacity-30 group-hover:opacity-60 transition duration-500" />
            <img
              src="/Devie_Interview_Banner.PNG"
              alt="AI Devie Interview Banner"
              className="relative w-full h-auto max-h-48 sm:max-h-56 object-contain transform group-hover:scale-105 transition-transform duration-300 drop-shadow-md"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
