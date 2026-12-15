import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Clock,
  History,
  LogIn,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { QuizAttemptHistoryItem } from '@/services/quizService';

interface QuizAttemptHistoryListProps {
  attempts: QuizAttemptHistoryItem[];
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  onRetry: () => void;
  onStart: () => void;
}

type StatusMeta = { label: string; className: string; Icon: React.ComponentType<{ className?: string }> };

const getStatusMeta = (attempt: QuizAttemptHistoryItem): StatusMeta => {
  return attempt.isPassed
    ? { label: 'Đạt', className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300', Icon: CheckCircle2 }
    : { label: 'Chưa đạt', className: 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300', Icon: XCircle };
};

const formatDateTime = (value?: string | null): string | null => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

const formatDuration = (seconds?: number | null): string | null => {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds <= 0) return null;
  const total = Math.round(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  if (m === 0) return `${s} giây`;
  return s === 0 ? `${m} phút` : `${m} phút ${s} giây`;
};

const HistorySkeleton: React.FC = () => (
  <div role="status" aria-label="Đang tải lịch sử làm bài" className="space-y-3">
    {Array.from({ length: 3 }).map((_, i) => (
      <div
        key={i}
        className="h-20 rounded-2xl border-2 border-[#ADCCF0]/60 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 motion-safe:animate-pulse"
      />
    ))}
  </div>
);

export const QuizAttemptHistoryList: React.FC<QuizAttemptHistoryListProps> = ({
  attempts,
  isLoading,
  error,
  isAuthenticated,
  onRetry,
  onStart,
}) => {
  if (!isAuthenticated) {
    return (
      <div className="p-6 sm:p-10 text-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
        <LogIn className="w-10 h-10 text-slate-400 mx-auto mb-3" aria-hidden="true" />
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Đăng nhập để lưu lịch sử</h3>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-4">
          Kết quả các lần làm bài sẽ được lưu lại để bạn theo dõi tiến bộ.
        </p>
        <Link
          to="/login"
          className="inline-flex min-h-[44px] items-center gap-2 px-4 py-2 text-sm font-bold rounded-xl bg-brand-600 text-white hover:bg-brand-700 transition"
        >
          <LogIn className="w-4 h-4" aria-hidden="true" />
          Đăng nhập
        </Link>
      </div>
    );
  }

  if (isLoading) return <HistorySkeleton />;

  if (error) {
    return (
      <div
        role="alert"
        className="p-6 sm:p-10 text-center rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl"
      >
        <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto mb-3" aria-hidden="true" />
        <p className="text-sm font-semibold text-rose-700 dark:text-rose-300 mb-4">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-[44px] items-center gap-2 px-4 py-2 text-sm font-bold rounded-xl bg-brand-600 text-white hover:bg-brand-700 transition cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          Thử lại
        </button>
      </div>
    );
  }

  if (attempts.length === 0) {
    return (
      <div className="p-6 sm:p-10 text-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
        <History className="w-10 h-10 text-slate-400 mx-auto mb-3" aria-hidden="true" />
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Bạn chưa làm đề này lần nào</h3>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-4">
          Làm bài ngay để biết mức độ hiểu bài và xem đáp án chi tiết.
        </p>
        <button
          type="button"
          onClick={onStart}
          className="inline-flex min-h-[44px] items-center gap-2 px-4 py-2 text-sm font-bold rounded-xl bg-brand-600 text-white hover:bg-brand-700 transition cursor-pointer"
        >
          Bắt đầu làm ngay
        </button>
      </div>
    );
  }

  // Danh sách chỉ gồm các lượt đã nộp bài (trang cha đã lọc COMPLETED) nên mọi dòng đều mở được kết quả
  return (
    <ul className="space-y-3" aria-label="Các lần làm bài">
      {attempts.map((attempt) => {
        const status = getStatusMeta(attempt);
        const modeLabel = attempt.mode === 'PRACTICE' ? 'Luyện tập' : 'Thi thử';
        const dateText = formatDateTime(attempt.submittedAt || attempt.startedAt) ?? '—';
        const durationText = formatDuration(attempt.durationSeconds ?? attempt.timeSpentSeconds);
        const score =
          typeof attempt.score === 'number' && Number.isFinite(attempt.score) ? Math.round(attempt.score) : null;

        return (
          <li key={attempt.id}>
            <Link
              to={`/quizzes/attempts/${attempt.id}/result`}
              aria-label={`Xem kết quả lần làm ${modeLabel} ngày ${dateText}${score !== null ? `, ${score}%` : ''}, ${status.label}`}
              className="flex min-h-[44px] items-center gap-3 rounded-2xl border-2 border-[#ADCCF0] dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 shadow-md hover:border-brand-500 dark:hover:border-brand-600 hover:shadow-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span
                    className={`inline-flex items-center rounded-xl px-2.5 py-0.5 text-xs font-extrabold ${
                      attempt.mode === 'PRACTICE'
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                        : 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                    }`}
                  >
                    {modeLabel}
                  </span>
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${status.className}`}>
                    <status.Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {status.label}
                  </span>
                </div>
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>
                    Đúng{' '}
                    <strong className="font-bold text-slate-700 dark:text-slate-200">
                      {attempt.totalCorrect ?? 0}/{attempt.totalQuestions ?? 0}
                    </strong>
                  </span>
                  {durationText && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {durationText}
                    </span>
                  )}
                  <span>{dateText}</span>
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {score !== null && (
                  <span
                    className={`text-lg sm:text-xl font-black tabular-nums ${
                      attempt.isPassed ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {score}%
                  </span>
                )}
                <ChevronRight className="w-5 h-5 text-slate-400" aria-hidden="true" />
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
};
