import React, { useEffect, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  ChevronDown,
} from 'lucide-react';
import { InterviewSession, InterviewProgressionAnalytics } from '@/types';
import { interviewService } from '@/services/interviewService';

interface InterviewProgressionTrackingProps {
  session: InterviewSession | null;
  currentScore: number;
}

export const InterviewProgressionTracking: React.FC<InterviewProgressionTrackingProps> = ({
  session,
  currentScore,
}) => {
  const [analytics, setAnalytics] = useState<InterviewProgressionAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isOpen, setIsOpen] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    const fetchAnalytics = async () => {
      if (!session?.position) {
        setIsLoading(false);
        return;
      }
      try {
        const data = await interviewService.getProgressionAnalytics(session.position);
        if (isMounted) {
          setAnalytics(data);
        }
      } catch (err) {
        console.error('Failed to fetch interview progression analytics:', err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchAnalytics();
    return () => {
      isMounted = false;
    };
  }, [session?.position]);

  if (isLoading) {
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 animate-pulse shadow-sm flex items-center justify-between">
        <div className="h-5 w-64 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        <div className="h-5 w-5 bg-slate-200 dark:bg-slate-800 rounded-full" />
      </div>
    );
  }

  const totalSessions = analytics?.totalSessions || 1;
  const isMultiSession = totalSessions > 1;
  const growth = analytics?.growthPercentage ?? 0;
  const isPositiveGrowth = growth >= 0;
  const avgScore = analytics?.averageScore ? Math.round(analytics.averageScore * 10) / 10 : Math.round(currentScore);
  const highestScore = analytics?.highestScore ? Math.round(analytics.highestScore * 10) / 10 : Math.round(currentScore);
  const resolvedList = analytics?.resolvedWeaknesses || [];

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-hidden transition-all">
      {/* Clickable Header with Chevron only */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-3 p-5 sm:p-6 text-left cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors"
      >
        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
          Phân tích tiến bộ qua các buổi phỏng vấn: {session?.position || 'Ứng viên'}
        </h2>
        <ChevronDown
          className={`w-5 h-5 text-slate-500 dark:text-slate-400 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Collapsible Content */}
      {isOpen && (
        <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-0 border-t border-slate-100 dark:border-slate-800 space-y-4 animate-fadeIn">
          {/* Metrics Grid (Thiết kế đơn giản, gọn gàng) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4">
            {/* Metric 1: Total Sessions */}
            <div className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/80 space-y-0.5">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                Số buổi đã luyện tập
              </span>
              <div className="flex items-baseline gap-1.5 pt-0.5">
                <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  {totalSessions}
                </span>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">buổi</span>
              </div>
            </div>

            {/* Metric 2: Growth Rate */}
            <div className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/80 space-y-0.5">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                Mức độ tăng trưởng
              </span>
              <div className="flex items-baseline gap-1.5 pt-0.5">
                <span
                  className={`text-xl sm:text-2xl font-black ${isMultiSession
                    ? isPositiveGrowth
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400'
                    : 'text-blue-600 dark:text-blue-400'
                    }`}
                >
                  {isMultiSession ? `${isPositiveGrowth ? '+' : ''}${growth}%` : 'Mới'}
                </span>
                {isMultiSession &&
                  (isPositiveGrowth ? (
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  ))}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {isMultiSession
                  ? `So với buổi đầu (${analytics?.firstScore ?? 0}đ)`
                  : 'Phiên phỏng vấn đầu tiên'}
              </p>
            </div>

            {/* Metric 3: Highest Score */}
            <div className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/80 space-y-0.5">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                Điểm cao nhất
              </span>
              <div className="flex items-baseline gap-1 pt-0.5">
                <span className="text-xl sm:text-2xl font-black text-blue-600 dark:text-blue-400">
                  {highestScore}
                </span>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">/100</span>
              </div>
            </div>

            {/* Metric 4: Average Score */}
            <div className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/80 space-y-0.5">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                Điểm trung bình
              </span>
              <div className="flex items-baseline gap-1 pt-0.5">
                <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  {avgScore}
                </span>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">/100</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Tỉ lệ đỗ: {analytics?.hireRatePercentage != null ? `${Math.round(analytics.hireRatePercentage)}%` : '--'}
              </p>
            </div>
          </div>

          {/* Resolved Weaknesses Section (Đã thu nhỏ lại, hiển thị tinh gọn) */}
          {resolvedList.length > 0 && (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Kỹ năng bạn đã khắc phục qua các buổi:</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {resolvedList.map((weakness, wIdx) => (
                  <span
                    key={wIdx}
                    className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60"
                  >
                    <span>{weakness}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
