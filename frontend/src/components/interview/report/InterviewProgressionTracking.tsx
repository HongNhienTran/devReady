import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  BarChart3,
  History,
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
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs animate-pulse">
        <div className="h-6 w-48 bg-slate-200 dark:bg-slate-800 rounded-lg mb-4" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-slate-100 dark:bg-slate-800/60 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  // Nếu chưa có analytics hoặc chỉ mới có 0-1 session, vẫn hiển thị thẻ khuyến khích
  const totalSessions = analytics?.totalSessions || 1;
  const isMultiSession = totalSessions > 1;
  const growth = analytics?.growthPercentage ?? 0;
  const isPositiveGrowth = growth >= 0;
  const avgScore = analytics?.averageScore ? Math.round(analytics.averageScore * 10) / 10 : Math.round(currentScore);
  const highestScore = analytics?.highestScore ? Math.round(analytics.highestScore * 10) / 10 : Math.round(currentScore);
  const resolvedList = analytics?.resolvedWeaknesses || [];

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            <TrendingUp className="w-4 h-4" />
            <span>Theo Dõi Tiến Bộ & Lịch Sử Luyện Tập</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
            <span>Tiến Trình Phát Triển: {session?.position || 'Ứng viên'}</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              {totalSessions} phiên phỏng vấn
            </span>
          </h3>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Hệ thống tự động lưu trữ và phân tích sự tiến bộ của bạn qua từng buổi để xác định năng lực cải thiện
          </p>
        </div>

        <Link
          to="/interview"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition shrink-0 cursor-pointer"
        >
          <History className="w-4 h-4" />
          <span>Toàn bộ lịch sử</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Metric 1: Total Sessions */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-1">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
            Số buổi đã luyện tập
          </span>
          <div className="flex items-baseline gap-1.5 pt-1">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {totalSessions}
            </span>
            <span className="text-xs font-semibold text-slate-400">buổi</span>
          </div>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Vị trí {session?.position || 'chuyên môn'}
          </p>
        </div>

        {/* Metric 2: Growth Rate */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-1">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
            Mức độ tăng trưởng
          </span>
          <div className="flex items-baseline gap-2 pt-1">
            <span
              className={`text-2xl sm:text-3xl font-black ${
                isMultiSession
                  ? isPositiveGrowth
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                  : 'text-blue-600 dark:text-blue-400'
              }`}
            >
              {isMultiSession ? `${isPositiveGrowth ? '+' : ''}${growth}%` : 'Mới'}
            </span>
            {isMultiSession && (
              isPositiveGrowth ? (
                <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              ) : (
                <TrendingDown className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              )
            )}
          </div>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {isMultiSession
              ? `So với buổi đầu (${analytics?.firstScore ?? 0}đ)`
              : 'Phiên phỏng vấn đầu tiên'}
          </p>
        </div>

        {/* Metric 3: Highest Score */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-1">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
            Điểm cao nhất đạt được
          </span>
          <div className="flex items-baseline gap-1 pt-1">
            <span className="text-2xl sm:text-3xl font-black text-indigo-600 dark:text-indigo-400">
              {highestScore}
            </span>
            <span className="text-xs font-semibold text-slate-400">/ 100</span>
          </div>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Điểm kỷ lục cá nhân
          </p>
        </div>

        {/* Metric 4: Average Score */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-1">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
            Điểm trung bình các buổi
          </span>
          <div className="flex items-baseline gap-1 pt-1">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {avgScore}
            </span>
            <span className="text-xs font-semibold text-slate-400">/ 100</span>
          </div>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Tỉ lệ đỗ: {analytics?.hireRatePercentage != null ? `${Math.round(analytics.hireRatePercentage)}%` : '--'}
          </p>
        </div>
      </div>

      {/* Resolved Weaknesses Section (Điểm yếu đã khắc phục) */}
      {resolvedList.length > 0 && (
        <div className="p-5 sm:p-6 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/50 space-y-3">
          <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <h4 className="text-sm sm:text-base font-bold">
              Kỹ năng bạn đã khắc phục thành công qua các buổi phỏng vấn:
            </h4>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {resolvedList.map((weakness, wIdx) => (
              <span
                key={wIdx}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800 shadow-2xs"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                <span>{weakness}</span>
              </span>
            ))}
          </div>
          <p className="text-xs text-emerald-700 dark:text-emerald-300">
            Hệ thống ghi nhận bạn đã trả lời tốt hơn đáng kể ở các chủ đề này so với các phiên phỏng vấn trước đó.
          </p>
        </div>
      )}

      {/* Recent Timeline Preview if multiple sessions */}
      {isMultiSession && analytics?.timeline && analytics.timeline.length > 0 && (
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              Diễn biến điểm số các phiên gần nhất:
            </span>
            <span>Mới nhất: {session?.id ? 'Phiên hiện tại' : ''}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {analytics.timeline.slice(-4).map((pt, tIdx) => {
              const isCurrent = pt.sessionId === session?.id;
              return (
                <div
                  key={tIdx}
                  className={`p-3.5 rounded-xl border text-xs space-y-1.5 transition ${
                    isCurrent
                      ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-300 dark:border-blue-700 font-bold'
                      : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Buổi #{pt.sessionIndex || tIdx + 1}
                    </span>
                    <span className="font-extrabold text-sm text-blue-600 dark:text-blue-400">
                      {pt.overallScore ? Math.round(pt.overallScore) : '--'}/100
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300">
                    <span className="truncate max-w-[100px]">{pt.level || 'Junior'}</span>
                    <span className="text-[10px] text-slate-400">{pt.date || 'Gần đây'}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
