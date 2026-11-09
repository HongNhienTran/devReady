import React from 'react';
import { X, BookOpen, Clock, HelpCircle, CheckCircle2 } from 'lucide-react';
import { QuizItem } from '@/services/quizService';

interface QuizModeSelectModalProps {
  isOpen: boolean;
  quiz: QuizItem | null;
  onClose: () => void;
  onSelectMode: (quizId: number | string, mode: 'EXAM' | 'PRACTICE') => void;
}

export const QuizModeSelectModal: React.FC<QuizModeSelectModalProps> = ({
  isOpen,
  quiz,
  onClose,
  onSelectMode,
}) => {
  if (!isOpen || !quiz) return null;

  const questionCount = quiz.totalQuestions || quiz.questions?.length || 0;
  const duration = quiz.durationMinutes || 45;
  const topicName = quiz.topic || 'Chung';
  const isAdvanced = ['INTERMEDIATE', 'ADVANCED', 'EXPERT', 'HARD'].includes(
    (quiz.level || '').toUpperCase()
  );
  const levelLabel = isAdvanced ? 'Nâng cao' : 'Cơ bản';

  let displayTitle = quiz.title;
  if (!displayTitle.includes('–') && !displayTitle.includes('-')) {
    displayTitle = `Quiz – ${topicName}`;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8 space-y-6 animate-scaleUp relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Nút đóng X */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          title="Đóng"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Tiêu đề & Thông tin đề thi */}
        <div className="space-y-2 pr-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200/60 dark:border-blue-900/40">
            <span>Đề trắc nghiệm</span>
            <span>•</span>
            <span>{levelLabel}</span>
          </div>

          <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            {displayTitle}
          </h3>

          <div className="flex items-center gap-4 text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium pt-0.5">
            <span className="flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <strong className="text-slate-800 dark:text-slate-200 font-bold">{questionCount}</strong> câu hỏi
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <strong className="text-slate-800 dark:text-slate-200 font-bold">{duration}</strong> phút
            </span>
          </div>
        </div>

        {/* 2 Chế độ làm bài */}
        <div className="space-y-3 pt-1">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Chọn một chế độ làm bài để bắt đầu:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Lựa chọn 1: Làm 1 câu / Luyện tập */}
            <div
              onClick={() => onSelectMode(quiz.id, 'PRACTICE')}
              className="group flex flex-col justify-between p-5 rounded-2xl border-2 border-slate-200 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-500 bg-white dark:bg-slate-900 hover:bg-emerald-50/30 dark:hover:bg-emerald-950/20 transition-all duration-200 cursor-pointer shadow-xs hover:shadow-md hover:-translate-y-1"
            >
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition">
                    Làm từng câu
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    Xem ngay kết quả và lời giải thích chi tiết sau mỗi câu hỏi. Không tính thời gian.
                  </p>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between">
                <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100/70 dark:bg-emerald-950/60 px-2.5 py-1 rounded-lg">
                  Luyện tập
                </span>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                  Bắt đầu →
                </span>
              </div>
            </div>

            {/* Lựa chọn 2: Làm cả bài thi / Bấm giờ */}
            <div
              onClick={() => onSelectMode(quiz.id, 'EXAM')}
              className="group flex flex-col justify-between p-5 rounded-2xl border-2 border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 bg-white dark:bg-slate-900 hover:bg-blue-50/30 dark:hover:bg-blue-950/20 transition-all duration-200 cursor-pointer shadow-xs hover:shadow-md hover:-translate-y-1"
            >
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
                    Làm cả bài thi
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    Làm toàn bộ đề thi có đồng hồ bấm giờ đếm ngược, nộp bài tính điểm và xem tổng kết.
                  </p>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between">
                <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-100/70 dark:bg-blue-950/60 px-2.5 py-1 rounded-lg">
                  Thi bấm giờ
                </span>
                <span className="text-xs font-bold text-blue-600 dark:text-blue-400 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                  Bắt đầu →
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

