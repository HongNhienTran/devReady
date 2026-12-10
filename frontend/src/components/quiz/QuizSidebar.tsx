import React, { useEffect, useState } from 'react';
import { History, Award, RotateCcw } from 'lucide-react';
import { quizService, QuizAttemptHistoryItem } from '@/services/quizService';
import { useNavigate } from 'react-router-dom';

interface QuizSidebarProps {
  onRetake?: (quizId: number | string, mode: 'EXAM' | 'PRACTICE') => void;
}

export const QuizSidebar: React.FC<QuizSidebarProps> = ({ onRetake }) => {
  const navigate = useNavigate();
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

  const handleRetakeClick = (quizId: number | string) => {
    if (onRetake) {
      onRetake(quizId, 'EXAM');
    } else {
      navigate(`/quizzes/${quizId}/take?mode=EXAM`);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <History className="w-5 h-5 text-brand-600" />
        <h3 className="font-bold text-slate-900 dark:text-white text-sm">
          Lịch sử bài thi gần đây
        </h3>
      </div>

      {isLoading ? (
        <div className="py-8 text-center text-xs text-slate-400">
          Đang tải lịch sử...
        </div>
      ) : history.length === 0 ? (
        <div className="py-8 text-center space-y-1">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Chưa có lịch sử làm bài thi.
          </p>
          <p className="text-[11px] text-slate-400">
            Hãy bắt đầu một bài quiz để theo dõi sự tiến bộ của bạn!
          </p>
        </div>
      ) : (
        <div className="space-y-3 lg:max-h-[500px] lg:overflow-y-auto lg:pr-1">
          {history.slice(0, 5).map((item) => {
            const score = item.score !== undefined && item.score !== null ? Math.round(item.score) : 0;
            const percentage = score;
            const isPassed = item.isPassed !== undefined
              ? item.isPassed
              : percentage >= (item.passingScore || 70);
            const correct = item.totalCorrect !== undefined ? item.totalCorrect : 0;

            return (
              <div
                key={item.id}
                className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 hover:border-slate-300 dark:hover:border-slate-700 transition space-y-2"
              >
                {/* Title & Topic */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                      {item.quizTitle}
                    </h4>
                    {item.topic ? (
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">
                        {item.topic}
                      </span>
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
                    {item.totalQuestions > 0
                      ? `${correct}/${item.totalQuestions} (${percentage}%)`
                      : `${percentage}%`}
                  </span>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-1 text-[11px]">
                  <span className="text-slate-400">
                    {formatDate(item.submittedAt || item.startedAt)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRetakeClick(item.quizId || item.id)}
                    className="inline-flex min-h-[44px] items-center gap-1 px-3 py-1 text-xs font-semibold rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-600 hover:text-white dark:bg-slate-800 dark:hover:bg-brand-600 dark:text-brand-300 transition cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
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
