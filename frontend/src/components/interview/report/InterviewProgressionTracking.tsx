import React, { useEffect, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  ChevronDown,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { InterviewSession, InterviewProgressionAnalytics, SessionTimelinePoint } from '@/types';
import { interviewService } from '@/services/interviewService';

interface InterviewProgressionTrackingProps {
  session: InterviewSession | null;
  currentScore: number;
}

const formatDateVN = (dateStr?: string): string => {
  if (!dateStr) return '--/--/----';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
};

const getMostImprovedSkill = (
  current?: SessionTimelinePoint | null,
  previous?: SessionTimelinePoint | null
): string => {
  if (!current || !previous) return 'Chưa có dữ liệu';

  const candidates = [
    {
      name: 'Kiến thức chuyên môn',
      diff: Math.round((current.technicalScore ?? 0) - (previous.technicalScore ?? 0)),
    },
    {
      name: 'Giải quyết vấn đề',
      diff: Math.round((current.problemSolvingScore ?? 0) - (previous.problemSolvingScore ?? 0)),
    },
    {
      name: 'Giao tiếp & Lập luận',
      diff: Math.round((current.communicationScore ?? 0) - (previous.communicationScore ?? 0)),
    },
  ];

  candidates.sort((a, b) => b.diff - a.diff);
  if (candidates[0].diff > 0) {
    return `${candidates[0].name} (+${candidates[0].diff}đ)`;
  }
  return 'Chưa có dữ liệu';
};

const getSessionScoreStyle = (score: number | null) => {
  if (score === null) {
    return {
      box: 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700',
      num: 'text-slate-500 dark:text-slate-400',
    };
  }
  if (score >= 85) {
    return {
      box: 'bg-emerald-50/80 dark:bg-emerald-950/50 border-emerald-200/90 dark:border-emerald-800',
      num: 'text-emerald-700 dark:text-emerald-300',
    };
  }
  if (score >= 70) {
    return {
      box: 'bg-blue-50/80 dark:bg-blue-950/50 border-blue-200/90 dark:border-blue-800',
      num: 'text-blue-700 dark:text-blue-300',
    };
  }
  if (score >= 50) {
    return {
      box: 'bg-amber-50/80 dark:bg-amber-950/50 border-amber-200/90 dark:border-amber-800',
      num: 'text-amber-700 dark:text-amber-300',
    };
  }
  return {
    box: 'bg-rose-50/80 dark:bg-rose-950/50 border-rose-200/90 dark:border-rose-800',
    num: 'text-rose-700 dark:text-rose-300',
  };
};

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
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/95 border-b-[3px] border-b-slate-300/90 dark:border-slate-800 p-5 sm:p-6 animate-pulse shadow-sm flex items-center justify-between">
        <div className="h-5 w-64 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        <div className="h-5 w-5 bg-slate-200 dark:bg-slate-800 rounded-full" />
      </div>
    );
  }

  const totalSessions = analytics?.totalSessions || 1;
  const isMultiSession = totalSessions > 1;
  const growth = analytics?.growthPercentage ?? 0;
  const isPositiveGrowth = growth >= 0;
  const avgScore = analytics?.averageScore
    ? Math.round(analytics.averageScore * 10) / 10
    : Math.round(currentScore);
  const highestScore = analytics?.highestScore
    ? Math.round(analytics.highestScore * 10) / 10
    : Math.round(currentScore);
  const resolvedList = analytics?.resolvedWeaknesses || [];

  // Lấy 2 buổi gần nhất từ timeline
  const timeline = analytics?.timeline || [];
  const latestPoint: SessionTimelinePoint | null =
    timeline.length > 0
      ? timeline[timeline.length - 1]
      : session
        ? {
          sessionId: session.id,
          sessionIndex: 1,
          position: session.position,
          level: session.level,
          mode: session.mode,
          date: session.endedAt || session.createdAt,
          overallScore: currentScore,
          recommendation: '',
        }
        : null;

  const prevPoint: SessionTimelinePoint | null =
    timeline.length >= 2 ? timeline[timeline.length - 2] : null;
  const thirdPoint: SessionTimelinePoint | null =
    timeline.length >= 3 ? timeline[timeline.length - 3] : null;

  const latestScoreVal = Math.round(latestPoint?.overallScore ?? currentScore);
  const prevScoreVal = prevPoint?.overallScore != null ? Math.round(prevPoint.overallScore) : null;
  const latestDiff = prevScoreVal != null ? latestScoreVal - prevScoreVal : null;

  const latestImprovedSkill = getMostImprovedSkill(latestPoint, prevPoint);
  const prevImprovedSkill = getMostImprovedSkill(prevPoint, thirdPoint);

  const latestScoreStyle = getSessionScoreStyle(latestScoreVal);
  const prevScoreStyle = getSessionScoreStyle(prevScoreVal);

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/95 border-b-[3px] border-b-slate-300/90 dark:border-slate-800 shadow-[0_12px_28px_-6px_rgba(15,23,42,0.09),0_4px_12px_-3px_rgba(15,23,42,0.05)] dark:shadow-none overflow-hidden transition-all duration-200">
      {/* Clickable Header */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-3 p-5 sm:p-6 text-left cursor-pointer bg-slate-50/80 hover:bg-slate-100/80 dark:bg-slate-800/50 dark:hover:bg-slate-800/80 transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight truncate">
            Phân tích tiến bộ qua các buổi phỏng vấn:{' '}
            <span className="text-blue-700 dark:text-blue-400">
              {session?.position || 'Ứng viên'}
            </span>
          </h2>
        </div>

        <span className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 shadow-sm">
          <ChevronDown
            className={`w-4 h-4 text-slate-600 dark:text-slate-300 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''
              }`}
          />
        </span>
      </button>

      {/* Collapsible Content */}
      {isOpen && (
        <div className="bg-white dark:bg-slate-900 px-5 pb-5 sm:px-6 sm:pb-6 pt-0 border-t border-slate-200/80 dark:border-slate-800 space-y-5 animate-fadeIn">
          {/* Main 2-Column Layout: Left = 2 Recent Sessions Comparison, Right = 2x2 Metrics Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-5 items-stretch">
            {/* LEFT COLUMN: So sánh 2 lượt gần nhất */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-200/95 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 p-4 sm:p-5 flex flex-col justify-center">
              <div className="relative pl-6 space-y-3.5">
                {/* Đường kẻ dọc nối 2 mốc thời gian */}
                <div className="absolute left-[7px] top-6 bottom-6 w-[2px] bg-slate-200 dark:bg-slate-700 rounded-full" />

                {/* Lượt 1: Buổi gần nhất */}
                <div className="relative">
                  {/* Chấm xanh buổi gần nhất */}
                  <span className="absolute -left-6 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-blue-600 ring-4 ring-blue-100 dark:ring-blue-950 shadow-sm" />

                  <div className="p-3.5 sm:p-4 rounded-xl bg-blue-50/55 dark:bg-blue-950/30 border border-blue-200/85 dark:border-blue-800/70 shadow-sm flex items-center justify-between gap-3">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white tabular-nums">
                          {formatDateVN(latestPoint?.date || session?.endedAt || session?.createdAt)}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-600 text-white shadow-sm">
                          Buổi gần nhất
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 font-medium truncate">
                        Kỹ năng cải thiện nhiều nhất:{' '}
                        <span className="font-bold text-blue-800 dark:text-blue-300">
                          {latestImprovedSkill}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <div
                        className={`px-3.5 py-1.5 rounded-xl border flex items-baseline gap-0.5 shadow-sm ${latestScoreStyle.box}`}
                      >
                        <span
                          className={`text-lg sm:text-xl font-black tabular-nums ${latestScoreStyle.num}`}
                        >
                          {latestScoreVal}
                        </span>
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                          /100
                        </span>
                      </div>

                      <div className="w-12 flex justify-center">
                        {latestDiff != null && latestDiff !== 0 ? (
                          <span
                            className={`inline-flex items-center gap-0.5 px-2 py-1 rounded-lg text-xs font-extrabold border tabular-nums shadow-sm ${latestDiff > 0
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                                : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800'
                              }`}
                          >
                            {latestDiff > 0 ? (
                              <ArrowUp className="w-3 h-3 stroke-[2.5]" />
                            ) : (
                              <ArrowDown className="w-3 h-3 stroke-[2.5]" />
                            )}
                            {Math.abs(latestDiff)}
                          </span>
                        ) : (
                          <span className="text-sm font-bold text-slate-400">—</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Lượt 2: Buổi trước */}
                <div className="relative">
                  {/* Chấm xám buổi trước */}
                  <span className="absolute -left-[23px] top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-slate-400 dark:bg-slate-500 ring-4 ring-slate-200/80 dark:ring-slate-800" />

                  <div className="p-3.5 sm:p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/95 dark:border-slate-700/80 shadow-sm flex items-center justify-between gap-3">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="text-sm sm:text-base font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                          {prevPoint ? formatDateVN(prevPoint.date) : '--/--/----'}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200/90 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
                          Buổi trước
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 font-medium truncate">
                        Kỹ năng cải thiện nhiều nhất:{' '}
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {prevPoint ? prevImprovedSkill : 'Chưa có dữ liệu'}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <div
                        className={`px-3.5 py-1.5 rounded-xl border flex items-baseline gap-0.5 shadow-sm ${prevScoreStyle.box}`}
                      >
                        <span
                          className={`text-lg sm:text-xl font-black tabular-nums ${prevScoreStyle.num}`}
                        >
                          {prevScoreVal != null ? prevScoreVal : '--'}
                        </span>
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                          /100
                        </span>
                      </div>

                      <div className="w-12 flex justify-center">
                        <span className="text-sm font-bold text-slate-400">—</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: 4 nội dung hiện tại theo bố cục 2x2 */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
              {/* Metric 1: Total Sessions (Teal Accent - Không dùng màu tím) */}
              <div className="p-3.5 sm:p-4 rounded-xl bg-teal-50/50 dark:bg-teal-950/20 border border-teal-200/85 dark:border-teal-800/60 shadow-sm flex flex-col justify-between space-y-1">
                <span className="text-[11px] font-extrabold text-teal-800 dark:text-teal-300 uppercase tracking-wider block">
                  Số buổi đã luyện tập
                </span>
                <div className="flex items-baseline gap-1.5 pt-0.5">
                  <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                    {totalSessions}
                  </span>
                  <span className="text-xs font-bold text-teal-700 dark:text-teal-300">buổi</span>
                </div>
                <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400 truncate">
                  Cùng vị trí ứng tuyển
                </p>
              </div>

              {/* Metric 2: Growth Rate (Emerald / Amber / Sky) */}
              <div
                className={`p-3.5 sm:p-4 rounded-xl border shadow-sm flex flex-col justify-between space-y-1 ${isMultiSession
                    ? isPositiveGrowth
                      ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200/85 dark:border-emerald-800/60'
                      : 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200/85 dark:border-amber-800/60'
                    : 'bg-sky-50/50 dark:bg-sky-950/20 border-sky-200/85 dark:border-sky-800/60'
                  }`}
              >
                <span
                  className={`text-[11px] font-extrabold uppercase tracking-wider block ${isMultiSession
                      ? isPositiveGrowth
                        ? 'text-emerald-800 dark:text-emerald-300'
                        : 'text-amber-900 dark:text-amber-300'
                      : 'text-sky-800 dark:text-sky-300'
                    }`}
                >
                  Mức độ tăng trưởng
                </span>
                <div className="flex items-baseline gap-1.5 pt-0.5">
                  <span
                    className={`text-2xl font-black tabular-nums ${isMultiSession
                        ? isPositiveGrowth
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-amber-600 dark:text-amber-400'
                        : 'text-sky-600 dark:text-sky-400'
                      }`}
                  >
                    {isMultiSession ? `${isPositiveGrowth ? '+' : ''}${growth}%` : 'Mới'}
                  </span>
                  {isMultiSession &&
                    (isPositiveGrowth ? (
                      <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-amber-600 shrink-0" />
                    ))}
                </div>
                <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400 truncate">
                  {isMultiSession
                    ? `So với buổi đầu (${analytics?.firstScore ?? 0}đ)`
                    : 'Phiên phỏng vấn đầu tiên'}
                </p>
              </div>

              {/* Metric 3: Highest Score (Blue) */}
              <div className="p-3.5 sm:p-4 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200/85 dark:border-blue-800/60 shadow-sm flex flex-col justify-between space-y-1">
                <span className="text-[11px] font-extrabold text-blue-800 dark:text-blue-300 uppercase tracking-wider block">
                  Điểm cao nhất
                </span>
                <div className="flex items-baseline gap-1 pt-0.5">
                  <span className="text-2xl font-black text-blue-700 dark:text-blue-400 tabular-nums">
                    {highestScore}
                  </span>
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">/100</span>
                </div>
                <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400 truncate">
                  Kỷ lục cá nhân
                </p>
              </div>

              {/* Metric 4: Average Score (Amber) */}
              <div className="p-3.5 sm:p-4 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/85 dark:border-amber-800/60 shadow-sm flex flex-col justify-between space-y-1">
                <span className="text-[11px] font-extrabold text-amber-900 dark:text-amber-300 uppercase tracking-wider block">
                  Điểm trung bình
                </span>
                <div className="flex items-baseline gap-1 pt-0.5">
                  <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                    {avgScore}
                  </span>
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">/100</span>
                </div>
                <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 truncate">
                  Tỉ lệ đỗ:{' '}
                  {analytics?.hireRatePercentage != null
                    ? `${Math.round(analytics.hireRatePercentage)}%`
                    : '--'}
                </p>
              </div>
            </div>
          </div>

          {/* Resolved Weaknesses Section */}
          {resolvedList.length > 0 && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
              <div className="flex items-center gap-2 text-xs sm:text-[13px] font-extrabold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Kỹ năng bạn đã khắc phục qua các buổi:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {resolvedList.map((weakness, wIdx) => (
                  <span
                    key={wIdx}
                    className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-semibold bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200/90 dark:border-emerald-800/70 leading-relaxed"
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
