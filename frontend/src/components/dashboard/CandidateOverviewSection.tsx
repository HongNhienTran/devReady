import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Target,
  Activity,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import {
  candidateService,
  CandidateProfile,
  CandidateReadinessOverview,
} from '@/services/candidateService';
import { normalizeToPositionEnum } from '@/utils/positionUtils';
import { interviewService } from '@/services/interviewService';
import { InterviewHistorySidebar } from '@/components/interview/InterviewHistorySidebar';
import { InterviewSessionItem } from '@/types';

export interface EnrichedInterviewItem extends InterviewSessionItem {
  timestamp: number;
  sessionNumber: number;
}

interface CandidateOverviewSectionProps {
  profile?: CandidateProfile | null;
}

export const CandidateOverviewSection: React.FC<CandidateOverviewSectionProps> = ({ profile: initialProfile }) => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<CandidateProfile | null>(initialProfile || null);
  const [recentInterviews, setRecentInterviews] = useState<EnrichedInterviewItem[]>([]);

  // Filter state
  const [selectedPosition, setSelectedPosition] = useState<string>('ALL');
  const [chartTimeRange, setChartTimeRange] = useState<'7D' | '30D' | 'ALL'>('7D');
  const [readiness, setReadiness] = useState<CandidateReadinessOverview | null>(null);

  useEffect(() => {
    const posEnum =
      selectedPosition !== 'ALL'
        ? normalizeToPositionEnum(selectedPosition) || undefined
        : undefined;
    candidateService
      .getReadinessOverview(posEnum)
      .then((res) => {
        if (res?.data) setReadiness(res.data);
      })
      .catch(() => {});
  }, [selectedPosition]);

  useEffect(() => {
    if (!profile) {
      candidateService
        .getProfile()
        .then((res) => {
          if (res.success && res.data) {
            setProfile(res.data);
          }
        })
        .catch(() => { });
    }
  }, []);

  // Lấy lịch sử phỏng vấn thực tế từ Database
  useEffect(() => {
    interviewService
      .getCandidateInterviewHistory()
      .then((sessions) => {
        const total = (sessions || []).length;
        const items: EnrichedInterviewItem[] = (sessions || []).map((s, idx) => {
          const createdDate = s.createdAt ? new Date(s.createdAt) : new Date();
          const dateStr = createdDate.toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
          });
          const timeStr = createdDate.toLocaleTimeString('vi-VN', {
            hour: '2-digit',
            minute: '2-digit',
          });

          return {
            id: s.id,
            position: s.position || 'Frontend Developer',
            level: (s.level as any) || 'Intern',
            type: (s.mode as any) || 'VIDEO_CALL',
            score: s.overallScore,
            date: `${dateStr} • ${timeStr}`,
            status: (s.status as any) || 'COMPLETED',
            timestamp: createdDate.getTime(),
            sessionNumber: total - idx,
          };
        });
        setRecentInterviews(items);
      })
      .catch((err) => {
        console.warn('>>> Không thể tải lịch sử phỏng vấn:', err);
      });
  }, []);

  // Helper lọc thời gian thực tế (hỗ trợ cả CUSTOM khoảng ngày)
  const filterByTimeRange = (
    timestamp: number,
    range: '7D' | '30D' | 'CUSTOM' | 'ALL',
    refTime: number,
    startDate?: string,
    endDate?: string
  ) => {
    if (range === 'CUSTOM') {
      if (startDate) {
        const startTs = new Date(startDate + 'T00:00:00').getTime();
        if (timestamp < startTs) return false;
      }
      if (endDate) {
        const endTs = new Date(endDate + 'T23:59:59').getTime();
        if (timestamp > endTs) return false;
      }
      return true;
    }
    if (range === 'ALL') return true;
    const days = range === '7D' ? 7 : 30;
    const cutoff = refTime - days * 24 * 60 * 60 * 1000;
    return timestamp >= cutoff;
  };

  // Mốc thời gian tham chiếu an toàn (ưu tiên Date.now(), nếu dữ liệu lệch nhiều thì dựa theo phiên mới nhất)
  const referenceTime = useMemo(() => {
    if (recentInterviews.length === 0) return Date.now();
    const maxTs = Math.max(...recentInterviews.map((s) => s.timestamp));
    return Math.abs(Date.now() - maxTs) < 30 * 24 * 60 * 60 * 1000 ? Date.now() : maxTs;
  }, [recentInterviews]);

  // Candidate Name
  const candidateName = user?.fullName || profile?.fullName || 'Nhiên Trần';

  // Stats calculation over all data
  const totalInterviewsCount = recentInterviews.length;
  const thisWeekSessionsCount = useMemo(() => {
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return recentInterviews.filter((s) => s.timestamp >= sevenDaysAgo).length;
  }, [recentInterviews]);

  const completedSessions = useMemo(
    () => recentInterviews.filter((s) => s.status === 'COMPLETED' && typeof s.score === 'number'),
    [recentInterviews]
  );

  const avgScore = useMemo(() => {
    if (completedSessions.length === 0) return 0;
    return Math.round(
      completedSessions.reduce((acc, curr) => acc + (curr.score || 0), 0) / completedSessions.length
    );
  }, [completedSessions]);

  // Phiên gần nhất có điểm và chênh lệch thật so với điểm trung bình
  const latestCompletedSession = useMemo(() => {
    return completedSessions[0];
  }, [completedSessions]);

  const scoreDiffFromAvg = useMemo(() => {
    if (!latestCompletedSession || typeof latestCompletedSession.score !== 'number' || completedSessions.length < 2) {
      return null;
    }
    const latest = Math.round(latestCompletedSession.score);
    return latest - avgScore;
  }, [latestCompletedSession, avgScore, completedSessions]);

  const maxScore = useMemo(() => {
    if (completedSessions.length === 0) return 0;
    return Math.max(...completedSessions.map((s) => Math.round(s.score || 0)));
  }, [completedSessions]);

  const latestSession = recentInterviews[0];
  const latestDate = useMemo(() => {
    if (latestSession && latestSession.date) {
      return latestSession.date.split('•')[0].trim();
    }
    return '—';
  }, [latestSession]);

  // Positions for filter dropdown
  const availablePositions = useMemo(() => {
    const set = new Set<string>();
    recentInterviews.forEach((i) => {
      if (i.position && i.position.trim()) set.add(i.position.trim());
    });
    return Array.from(set);
  }, [recentInterviews]);


  // Sessions in selected chart time range ('7D' | '30D' | 'ALL') AND selectedPosition
  const sessionsInChartRange = useMemo(() => {
    return recentInterviews.filter((item) => {
      const matchPos =
        selectedPosition === 'ALL' ||
        (item.position && item.position.trim() === selectedPosition.trim());
      const matchTime = filterByTimeRange(item.timestamp, chartTimeRange, referenceTime);
      return matchPos && matchTime;
    });
  }, [recentInterviews, selectedPosition, chartTimeRange, referenceTime]);

  // Thống kê riêng cho bộ lọc biểu đồ
  const completedInChartRange = useMemo(() => {
    return sessionsInChartRange.filter(
      (s) => s.status === 'COMPLETED' && typeof s.score === 'number'
    );
  }, [sessionsInChartRange]);

  const chartAvgScore = useMemo(() => {
    if (completedInChartRange.length === 0) return 0;
    return Math.round(
      completedInChartRange.reduce((acc, curr) => acc + (curr.score || 0), 0) /
      completedInChartRange.length
    );
  }, [completedInChartRange]);

  const chartScoreTrend = useMemo(() => {
    if (completedInChartRange.length === 0) return null;
    const latestInFilter = completedInChartRange[0];
    if (!latestInFilter || typeof latestInFilter.score !== 'number') return null;
    const latest = Math.round(latestInFilter.score);
    return latest - chartAvgScore;
  }, [completedInChartRange, chartAvgScore]);

  const chartCompletedCount = completedInChartRange.length;
  const chartTotalCount = sessionsInChartRange.length;
  const chartCompletionRatio = chartTotalCount > 0 ? chartCompletedCount / chartTotalCount : 0;
  const circleRadius = 14;
  const circleCircumference = 2 * Math.PI * circleRadius;
  const chartStrokeDashoffset = circleCircumference * (1 - chartCompletionRatio);

  // Chart data calculation (oldest to newest)
  const chartData = useMemo(() => {
    if (sessionsInChartRange.length === 0) return [];
    const sorted = [...sessionsInChartRange].sort((a, b) => a.timestamp - b.timestamp);

    if (sorted.length <= 10) {
      return sorted.map((s) => ({
        date: s.date ? s.date.slice(0, 5) : '—',
        score: typeof s.score === 'number' ? Math.round(s.score) : null,
        status: s.status,
        sessionNumber: s.sessionNumber,
      }));
    }

    // Sample up to 10 points evenly across time range if > 10 sessions
    const numPoints = 10;
    const step = (sorted.length - 1) / (numPoints - 1);
    return Array.from({ length: numPoints }, (_, idx) => {
      const s = sorted[Math.round(idx * step)];
      return {
        date: s.date ? s.date.slice(0, 5) : '—',
        score: typeof s.score === 'number' ? Math.round(s.score) : null,
        status: s.status,
        sessionNumber: s.sessionNumber,
      };
    });
  }, [sessionsInChartRange]);

  // SVG Chart dimensions (wider canvas for lg:col-span-8)
  const svgWidth = 720;
  const svgHeight = 190;
  const padLeft = 32;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 28;
  const plotWidth = svgWidth - padLeft - padRight;
  const plotHeight = svgHeight - padTop - padBottom;

  const points = useMemo(() => {
    const n = chartData.length;
    if (n === 0) return [];
    return chartData.map((d, i) => {
      const x = n === 1 ? padLeft + plotWidth / 2 : padLeft + (i / (n - 1)) * plotWidth;
      const val = d.score !== null ? Math.max(0, Math.min(100, d.score)) : 10;
      const y = padTop + plotHeight - (val / 100) * plotHeight;
      return { ...d, x, y };
    });
  }, [chartData, plotWidth, plotHeight]);

  // SVG Line paths: Solid line for completed points, dashed line for in-progress
  const completedPoints = points.filter((p) => p.score !== null);
  const solidLinePath = useMemo(() => {
    if (completedPoints.length <= 1) return '';
    return completedPoints
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
  }, [completedPoints]);

  const dashedLinePath = useMemo(() => {
    if (completedPoints.length === 0 || points.length === completedPoints.length) return '';
    const lastCompleted = completedPoints[completedPoints.length - 1];
    const lastPoint = points[points.length - 1];
    return `M ${lastCompleted.x.toFixed(1)} ${lastCompleted.y.toFixed(1)} L ${lastPoint.x.toFixed(1)} ${lastPoint.y.toFixed(1)}`;
  }, [completedPoints, points]);


  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 animate-fadeIn">
      {/* 1. Header: Greeting */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <span>👋</span>
          <span>Xin chào, {candidateName}!</span>
        </h2>
      </div>

      {/* 2. Top 4 Stat Metric Cards (Thiết kế chuẩn xác theo giao diện mẫu, nổi khối rõ nét) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Tổng số phiên */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-blue-500/80 dark:hover:border-blue-500 shadow-sm hover:shadow-md flex flex-col justify-between space-y-3 transition-all duration-200 group">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 shrink-0 group-hover:scale-105 transition-transform duration-300 drop-shadow-xs">
              <img
                src="/icons/dashboard/stat_total_sessions.png"
                alt="Tổng số phiên"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Tổng số phiên
            </span>
          </div>

          <div className="flex items-baseline gap-2 pt-1">
            <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              {totalInterviewsCount}
            </span>
            {thisWeekSessionsCount > 0 ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 border border-blue-200/60 dark:border-blue-800/60">
                <TrendingUp className="w-3 h-3" />
                <span>{thisWeekSessionsCount} tuần này</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <span>0 tuần này</span>
              </span>
            )}
          </div>
        </div>

        {/* Card 2: Điểm trung bình */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-blue-500/80 dark:hover:border-blue-500 shadow-sm hover:shadow-md flex flex-col justify-between space-y-3 transition-all duration-200 group">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 shrink-0 group-hover:scale-105 transition-transform duration-300 drop-shadow-xs">
              <img
                src="/icons/dashboard/stat_avg_score.png"
                alt="Điểm trung bình"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Điểm trung bình
            </span>
          </div>

          <div className="flex items-baseline gap-2 pt-1">
            <div className="flex items-baseline gap-0.5">
              <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                {avgScore}
              </span>
              <span className="text-sm font-bold text-slate-400">/100</span>
            </div>
            {scoreDiffFromAvg !== null && scoreDiffFromAvg !== 0 ? (
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${scoreDiffFromAvg > 0
                  ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/60 dark:border-emerald-800/60'
                  : 'text-rose-500 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 border border-rose-200/60 dark:border-rose-800/60'
                }`}>
                {scoreDiffFromAvg > 0 ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                <span>{scoreDiffFromAvg > 0 ? `+${scoreDiffFromAvg}` : scoreDiffFromAvg} so với TB</span>
              </span>
            ) : scoreDiffFromAvg === 0 ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                Bằng điểm TB
              </span>
            ) : null}
          </div>
        </div>

        {/* Card 3: Điểm cao nhất */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-blue-500/80 dark:hover:border-blue-500 shadow-sm hover:shadow-md flex flex-col justify-between space-y-3 transition-all duration-200 group">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 shrink-0 group-hover:scale-105 transition-transform duration-300 drop-shadow-xs">
              <img
                src="/icons/dashboard/stat_high_score.png"
                alt="Điểm cao nhất"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Điểm cao nhất
            </span>
          </div>

          <div className="flex items-baseline gap-1 pt-1">
            <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              {maxScore}
            </span>
            <span className="text-sm font-bold text-slate-400">/100</span>
          </div>
        </div>

        {/* Card 4: Báo cáo mới nhất */}
        <div
          onClick={() => {
            if (latestSession) {
              navigate(
                latestSession.status === 'COMPLETED'
                  ? `/interview/report/${latestSession.id}`
                  : `/interview/room/${latestSession.id}`
              );
            } else {
              navigate('/interview');
            }
          }}
          className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-blue-500/80 dark:hover:border-blue-500 shadow-sm hover:shadow-md flex flex-col justify-between space-y-3 cursor-pointer group transition-all duration-200"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 shrink-0 group-hover:scale-105 transition-transform duration-300 drop-shadow-xs">
                <img
                  src="/icons/dashboard/stat_latest_report.png"
                  alt="Báo cáo mới nhất"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Báo cáo mới nhất
              </span>
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              {latestDate}
            </span>
            <ChevronRight className="w-5 h-5 text-slate-400 dark:text-slate-500 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
          </div>
        </div>
      </div>

      {/* 3. Lower 2-Column Grid: Lịch Sử Phỏng Vấn (4 cols) & Tiến Độ Luyện Tập (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column (4 cols): Lịch Sử Phỏng Vấn (Đồng bộ theo bộ lọc biểu đồ, cuộn xem tối đa 2 phiên trong tầm nhìn) */}
        <div className="lg:col-span-4 flex flex-col">
          <InterviewHistorySidebar
            title="Lịch sử"
            historyItems={sessionsInChartRange}
            totalCount={sessionsInChartRange.length}
            maxListHeight="max-h-[375px]"
            emptyMessage="Không có phiên phỏng vấn nào phù hợp với bộ lọc hiện tại."
            onViewReport={(id) => navigate(`/interview/report/${id}`)}
            onResumeSession={(id) => navigate(`/interview/room/${id}`)}
            onViewAll={() => navigate('/interview')}
            className="h-full shadow-sm hover:shadow-md transition-shadow"
          />
        </div>

        {/* Right Column (8 cols): Tiến Độ Luyện Tập */}
        <div className="lg:col-span-8 h-full rounded-3xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-6 shadow-sm hover:shadow-md flex flex-col justify-between space-y-4 transition-shadow">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-700 pb-3">
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <span>Tiến độ luyện tập</span>
              </h3>
              {selectedPosition !== 'ALL' && (
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                  Vị trí: {selectedPosition}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {availablePositions.length > 0 && (
                <select
                  value={selectedPosition}
                  onChange={(e) => setSelectedPosition(e.target.value)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 focus:outline-none shadow-2xs cursor-pointer"
                >
                  <option value="ALL">Tất cả vị trí</option>
                  {availablePositions.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              )}

              {/* Range Pills: 7 ngày, 30 ngày, Tất cả */}
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-[11px] font-bold border border-slate-300 dark:border-slate-700 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setChartTimeRange('7D')}
                  className={`px-2.5 py-1 rounded-lg transition ${chartTimeRange === '7D'
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                >
                  7 ngày
                </button>
                <button
                  type="button"
                  onClick={() => setChartTimeRange('30D')}
                  className={`px-2.5 py-1 rounded-lg transition ${chartTimeRange === '30D'
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                >
                  30 ngày
                </button>
                <button
                  type="button"
                  onClick={() => setChartTimeRange('ALL')}
                  className={`px-2.5 py-1 rounded-lg transition ${chartTimeRange === 'ALL'
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                >
                  Tất cả
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Line Chart */}
          <div className="relative w-full pt-1 flex-1 flex flex-col justify-center">
            {chartData.length === 0 ? (
              <div className="h-[180px] flex flex-col items-center justify-center text-slate-400 text-xs space-y-1.5 bg-slate-50/60 dark:bg-slate-800/30 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
                <TrendingUp className="w-6 h-6 text-slate-300 dark:text-slate-600 stroke-1" />
                <span>Chưa có dữ liệu phỏng vấn cho vị trí và thời gian này</span>
              </div>
            ) : (
              <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-auto overflow-visible select-none">
                {/* Horizontal Grid lines 0, 20, 40, 60, 80, 100 */}
                {[100, 80, 60, 40, 20, 0].map((val) => {
                  const y = padTop + plotHeight - (val / 100) * plotHeight;
                  return (
                    <g key={val}>
                      <line
                        x1={padLeft}
                        y1={y}
                        x2={svgWidth - padRight}
                        y2={y}
                        stroke="currentColor"
                        className="text-slate-200/90 dark:text-slate-700/80"
                        strokeWidth="1"
                      />
                      <text
                        x={padLeft - 6}
                        y={y + 3}
                        textAnchor="end"
                        className="text-[9px] fill-slate-400 font-semibold"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}

                {/* Solid Blue line */}
                {solidLinePath && (
                  <path
                    d={solidLinePath}
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* Dashed line to in-progress point */}
                {dashedLinePath && (
                  <path
                    d={dashedLinePath}
                    fill="none"
                    stroke="#60A5FA"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                    strokeLinecap="round"
                  />
                )}

                {/* Points */}
                {points.map((p, idx) => {
                  const isFinished = p.score !== null;

                  return (
                    <g key={idx}>
                      {/* Score Label above point */}
                      <text
                        x={p.x}
                        y={p.y - 7}
                        textAnchor="middle"
                        className="text-[10px] font-black fill-slate-800 dark:fill-slate-200"
                      >
                        {isFinished ? p.score : '—'}
                      </text>

                      {/* Point circle */}
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={4}
                        className={
                          isFinished
                            ? 'fill-white stroke-blue-600 stroke-[2.5]'
                            : 'fill-white stroke-slate-400 stroke-[2] stroke-dasharray-[2,2]'
                        }
                      />

                      {/* X-axis date label */}
                      <text
                        x={p.x}
                        y={svgHeight - 10}
                        textAnchor="middle"
                        className="text-[9px] font-semibold fill-slate-400 dark:fill-slate-500"
                      >
                        {p.date}
                      </text>
                    </g>
                  );
                })}
              </svg>
            )}

            {/* Legend below chart */}
            <div className="flex items-center justify-center gap-4 text-[11px] font-medium text-slate-500 pt-2 border-b border-slate-200 dark:border-slate-700 pb-3">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" />
                <span>Đã có điểm</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 border-b-2 border-dashed border-blue-400 inline-block" />
                <span>Chưa có điểm</span>
              </span>
            </div>
          </div>

          {/* 2 Metric Stats Boxes theo bộ lọc biểu đồ */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            {/* Box 1: Điểm trung bình */}
            <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-700 shadow-xs hover:shadow-sm space-y-1 transition-all">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block leading-tight">
                Điểm trung bình (các phiên đã chấm)
              </span>
              <div className="flex items-baseline gap-2 pt-1">
                <div className="flex items-baseline gap-0.5">
                  <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                    {chartAvgScore}
                  </span>
                  <span className="text-xs font-bold text-slate-400">/100</span>
                </div>
                {chartScoreTrend !== null && chartScoreTrend !== 0 && (
                  <span className={`text-xs font-bold flex items-center gap-0.5 ${chartScoreTrend > 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-500 dark:text-rose-400'
                    }`}>
                    {chartScoreTrend > 0 ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingDown className="w-3 h-3" />
                    )}
                    <span>{chartScoreTrend > 0 ? `+${chartScoreTrend}` : chartScoreTrend}</span>
                  </span>
                )}
              </div>
            </div>

            {/* Box 2: Tổng số phiên đã chấm with Circular Progress */}
            <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-700 shadow-xs hover:shadow-sm flex items-center justify-between transition-all">
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block leading-tight">
                  Tổng số phiên đã chấm
                </span>
                <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white pt-1 block">
                  {chartCompletedCount}/{chartTotalCount}
                </span>
              </div>

              {/* Circular SVG Donut Progress */}
              <div className="relative w-10 h-10 shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <circle
                    cx="18"
                    cy="18"
                    r={circleRadius}
                    className="stroke-slate-200 dark:stroke-slate-700"
                    strokeWidth="3.5"
                    fill="none"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r={circleRadius}
                    className="stroke-blue-600 transition-all duration-500"
                    strokeWidth="3.5"
                    strokeDasharray={circleCircumference}
                    strokeDashoffset={chartStrokeDashoffset}
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Mức độ sẵn sàng ứng tuyển & Tag kết luận thống kê */}
          {readiness && (
            <div className="p-3.5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
                  <Target className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>Mức độ sẵn sàng ứng tuyển:</span>
                </div>
                <span className="text-base font-black text-blue-600 dark:text-blue-400 tabular-nums">
                  {readiness.overallReadinessScore}%
                </span>
                {readiness.trendLabel && (
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                      readiness.overallReadinessScore >= 65 && (readiness.trendSlope ?? 0) >= 0
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                        : readiness.overallReadinessScore < 40 || (readiness.trendSlope ?? 0) <= -2
                          ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
                          : 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800'
                    }`}
                  >
                    {(readiness.trendSlope ?? 0) >= 2 ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (readiness.trendSlope ?? 0) <= -2 ? (
                      <TrendingDown className="w-3 h-3" />
                    ) : (
                      <Activity className="w-3 h-3" />
                    )}
                    {readiness.trendLabel}
                  </span>
                )}
              </div>
              {readiness.trendConclusion && (
                <p className="text-[11.5px] font-medium text-slate-600 dark:text-slate-300">
                  {readiness.trendConclusion}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
