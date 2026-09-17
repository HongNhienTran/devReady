import React, { useEffect, useState } from 'react';
import { History, Award, RotateCcw, CheckCircle2 } from 'lucide-react';
import { quizService, QuizAttemptHistoryItem } from '@/services/quizService';

interface QuizSidebarProps {
  onRetake?: (quizId: string, mode: 'EXAM' | 'PRACTICE') => void;
}

export const QuizSidebar: React.FC<QuizSidebarProps> = ({ onRetake }) => {
  const [history, setHistory] = useState<QuizAttemptHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    setIsLoading(true);
    quizService.getMyHistory()
      .then((data) => {
        setHistory(data);
      })
      .catch((err) => {
        console.warn('>>> Lỗi khi tải lịch sử quiz:', err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const formatDate = (isoString?: string | null) => {
    if (!isoString) return '--/--/----';
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch {
      return '--/--/----';
    }
  };

  return (
    <div className="rounded-2xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 p-5 space-y-4 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
        <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm sm:text-base">
          <History className="w-4 h-4 text-brand-600 dark:text-brand-400" />
          <span>Lịch sử bài kiểm tra</span>
        </div>
        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
          {history.length} lượt thi
        </span>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="space-y-3 py-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-3.5 rounded-xl bg-white/60 dark:bg-slate-900/50 animate-pulse space-y-2">
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
              <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
              <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-full mt-2" />
            </div>
          ))}
        </div>
      ) : history.length === 0 ? (
        <div className="py-8 px-3 text-center space-y-2">
          <div className="w-10 h-10 mx-auto rounded-full bg-brand-100 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Chưa có bài thi trắc nghiệm nào
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed max-w-[220px] mx-auto">
            Hãy bắt đầu làm bài trắc nghiệm bên cạnh để củng cố kiến thức và ghi lại lịch sử kết quả!
          </p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[600px] overflow-y-auto pr-0.5 custom-scrollbar">
          {history.map((item) => {
            const scoreVal = item.score ?? 0;
            const percentage = Math.round(scoreVal);
            const isPassed = percentage >= 80;

            return (
              <div
                key={item.id}
                className="p-3.5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-2.5 shadow-2xs group hover:border-brand-400 transition"
              >
                <div>
                  <h5 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                    {item.quizTitle || 'Đề kiểm tra trắc nghiệm'}
                  </h5>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <span>⏱ Chế độ bài thi</span>
                    {item.durationMinutes ? (
                      <>
                        <span>•</span>
                        <span>{item.durationMinutes} phút</span>
                      </>
                    ) : null}
                  </div>
                </div>

                {/* Score & Badge */}
                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 text-xs">
                  <span className="text-slate-600 dark:text-slate-400">Kết quả:</span>
                  <span
                    className={`font-bold flex items-center gap-1 text-xs px-2 py-0.5 rounded-md ${
                      isPassed
                        ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                        : 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                    }`}
                  >
                    <Award className="w-3 h-3" />
                    {item.correctAnswers !== undefined && item.totalQuestions > 0
                      ? `${item.correctAnswers}/${item.totalQuestions} (${percentage}%)`
                      : `${percentage}%`}
                  </span>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-1 text-[11px]">
                  <span className="text-slate-400">
                    Ngày: {formatDate(item.submittedAt || item.startedAt)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRetake?.(item.quizId || item.id, 'EXAM')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-600 hover:text-white dark:bg-slate-800 dark:hover:bg-brand-600 dark:text-brand-300 transition cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Làm lại</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
