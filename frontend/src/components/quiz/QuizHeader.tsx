import React from 'react';
import { CheckCircle, Clock } from 'lucide-react';

export const QuizHeader: React.FC = () => {
  return (
    <div className="relative w-full max-w-5xl mx-auto py-4 sm:py-6 transition-all duration-300">
      {/* Background Decorative Ambient Glow */}
      <div className="absolute -top-10 -left-10 w-80 h-80 bg-purple-300/20 dark:bg-purple-500/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-1/4 -right-10 w-96 h-96 bg-indigo-300/20 dark:bg-brand-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Content */}
        <div className="md:col-span-7 space-y-4 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-purple-50 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/60 shadow-2xs backdrop-blur-xs">
            <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
            Technical Assessment & Exam Simulation
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
            Luyện Thi Trắc Nghiệm (Quizzes)
          </h1>

          <p className="text-base sm:text-lg font-semibold text-purple-600 dark:text-purple-400">
            Đánh giá chính xác kiến thức chuyên môn cùng devReady
          </p>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-xl mx-auto md:mx-0 leading-relaxed font-normal">
            Kiểm tra năng lực qua hệ thống đề thi trắc nghiệm phân tầng từ cơ bản đến nâng cao. Hỗ trợ 2 chế độ: <strong>Làm bài thi tính giờ</strong> và <strong>Hiển thị giải thích từng câu</strong>.
          </p>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1.5 bg-white/80 dark:bg-slate-800/80 px-3 py-1 rounded-full border border-slate-200/80 dark:border-slate-700/80 shadow-2xs">
              <Clock className="w-3.5 h-3.5 text-purple-500" /> Bấm giờ như thi thật
            </span>
            <span className="flex items-center gap-1.5 bg-white/80 dark:bg-slate-800/80 px-3 py-1 rounded-full border border-slate-200/80 dark:border-slate-700/80 shadow-2xs">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> Giải thích đáp án chi tiết
            </span>
          </div>
        </div>

        {/* Right Illustration / Learning Banner */}
        <div className="md:col-span-5 flex justify-center items-center">
          <div className="relative w-full max-w-xs sm:max-w-sm flex items-center justify-center">
            <img
              src="/Devie_Learning_Banner.png"
              alt="Quiz Exam & Learning Banner"
              className="relative w-full h-auto max-h-52 sm:max-h-60 object-contain drop-shadow-xl hover:scale-105 transition-transform duration-300"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
