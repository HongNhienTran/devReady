import React from 'react';
import { CheckCircle, Clock } from 'lucide-react';

export const QuizHeader: React.FC = () => {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-50/90 via-indigo-50/50 to-blue-50/70 dark:from-slate-800/80 dark:via-purple-950/30 dark:to-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 transition-all duration-300 shadow-sm">
      <div className="absolute top-0 right-1/4 w-72 h-72 bg-purple-400/10 dark:bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Left Content */}
        <div className="flex-1 space-y-3.5 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/50">
            <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
            Technical Assessment & Exam Simulation
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Luyện Thi Trắc Nghiệm (Quizzes)
          </h1>

          <p className="text-base sm:text-lg font-medium text-purple-600 dark:text-purple-400">
            Đánh giá chính xác kiến thức chuyên môn cùng devReady
          </p>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
            Kiểm tra năng lực qua hệ thống đề thi trắc nghiệm phân tầng từ cơ bản đến nâng cao. Hỗ trợ 2 chế độ: <strong>Làm bài thi tính giờ</strong> và <strong>Hiển thị giải thích từng câu</strong>.
          </p>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-1 text-xs text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-purple-500" /> Bấm giờ như thi thật
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> Giải thích đáp án chi tiết
            </span>
          </div>
        </div>

        {/* Right Illustration / Learning Banner */}
        <div className="w-44 sm:w-52 md:w-60 shrink-0 flex items-center justify-center">
          <div className="relative group">
            <div className="absolute -inset-2 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-2xl blur-xl opacity-20 group-hover:opacity-40 transition duration-500" />
            <img
              src="/Devie_Learning_Banner.png"
              alt="Quiz Exam & Learning Banner"
              className="relative w-full h-auto max-h-44 sm:max-h-52 object-contain transform group-hover:scale-105 transition-transform duration-300 drop-shadow-md"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
