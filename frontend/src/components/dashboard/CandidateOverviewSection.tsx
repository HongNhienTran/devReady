import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Video,
  FileText,
  Clock,
  Trophy,
  Star,
  CheckCircle2,
  ChevronRight,
  Code2,
  TrendingUp,
  TrendingDown,
  Calendar,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { candidateService, CandidateProfile } from '@/services/candidateService';
import { interviewService } from '@/services/interviewService';
import { InterviewSessionItem } from '@/types';

export interface EnrichedInterviewItem extends InterviewSessionItem {
  timestamp: number;
  sessionNumber: number;
}

interface CandidateOverviewSectionProps {
  profile?: CandidateProfile | null;
}

// Mini Sparkline Waves matching screenshot
const BlueWave = () => (
  <svg width="40" height="20" viewBox="0 0 40 20" fill="none" className="text-blue-500 shrink-0">
    <path
      d="M2 15C8 12 14 18 20 10C26 2 32 8 38 4"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const AmberWave = () => (
  <svg width="40" height="20" viewBox="0 0 40 20" fill="none" className="text-amber-500 shrink-0">
    <path
      d="M2 10C8 15 14 14 20 9C26 4 32 10 38 5"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const EmeraldWave = () => (
  <svg width="40" height="20" viewBox="0 0 40 20" fill="none" className="text-emerald-500 shrink-0">
    <path
      d="M2 16C8 14 14 9 20 13C26 17 32 7 38 3"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const CandidateOverviewSection: React.FC<CandidateOverviewSectionProps> = ({ profile: initialProfile }) => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<CandidateProfile | null>(initialProfile || null);
  const [recentInterviews, setRecentInterviews] = useState<EnrichedInterviewItem[]>([]);
  const [isLoadingInterviews, setIsLoadingInterviews] = useState<boolean>(true);

  // Filter state
  const [selectedPosition, setSelectedPosition] = useState<string>('ALL');
  const [timeFilter, setTimeFilter] = useState<'7D' | '30D' | 'CUSTOM' | 'ALL'>('7D');
  const [customStartDate, setCustomStartDate] = useState<string>('');
  const [customEndDate, setCustomEndDate] = useState<string>('');
  const [chartTimeRange, setChartTimeRange] = useState<'7D' | '30D' | 'ALL'>('7D');

  useEffect(() => {
    if (!profile) {
      candidateService
        .getProfile()
        .then((res) => {
          if (res.success && res.data) {
            setProfile(res.data);
          }
        })
        .catch(() => {});
    }
  }, []);

  // Lấy lịch sử phỏng vấn thực tế từ Database
  useEffect(() => {
    setIsLoadingInterviews(true);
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
      })
      .finally(() => {
        setIsLoadingInterviews(false);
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
    return recentInterviews.filter((s) => filterByTimeRange(s.timestamp, '7D', referenceTime)).length;
  }, [recentInterviews, referenceTime]);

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

  const overallScoreTrend = useMemo(() => {
    if (completedSessions.length < 2) return null;
    const sorted = [...completedSessions].sort((a, b) => a.timestamp - b.timestamp);
    const half = Math.floor(sorted.length / 2);
    const firstHalf = sorted.slice(0, half);
    const secondHalf = sorted.slice(half);
    const avg1 = firstHalf.reduce((a, b) => a + (b.score || 0), 0) / firstHalf.length;
    const avg2 = secondHalf.reduce((a, b) => a + (b.score || 0), 0) / secondHalf.length;
    return Math.round(avg2 - avg1);
  }, [completedSessions]);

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

  // Filtered interviews list by selectedPosition AND timeFilter (kèm custom date)
  const filteredInterviews = useMemo(() => {
    return recentInterviews.filter((item) => {
      const matchPos = selectedPosition === 'ALL' || item.position === selectedPosition;
      const matchTime = filterByTimeRange(
        item.timestamp,
        timeFilter,
        referenceTime,
        customStartDate,
        customEndDate
      );
      return matchPos && matchTime;
    });
  }, [recentInterviews, selectedPosition, timeFilter, referenceTime, customStartDate, customEndDate]);

  // Sessions in selected chart time range ('7D' | '30D' | 'ALL') AND selectedPosition
  const sessionsInChartRange = useMemo(() => {
    return recentInterviews.filter((item) => {
      const matchPos = selectedPosition === 'ALL' || item.position === selectedPosition;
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
    if (completedInChartRange.length < 2) return null;
    const sorted = [...completedInChartRange].sort((a, b) => a.timestamp - b.timestamp);
    const half = Math.floor(sorted.length / 2);
    const firstHalf = sorted.slice(0, half);
    const secondHalf = sorted.slice(half);
    const avg1 = firstHalf.reduce((a, b) => a + (b.score || 0), 0) / firstHalf.length;
    const avg2 = secondHalf.reduce((a, b) => a + (b.score || 0), 0) / secondHalf.length;
    return Math.round(avg2 - avg1);
  }, [completedInChartRange]);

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

  // SVG Chart dimensions
  const svgWidth = 480;
  const svgHeight = 175;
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
    <div className="w-full space-y-6 animate-fadeIn">
      {/* 1. Header: Greeting & Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <span>👋</span>
            <span>Xin chào, {candidateName}!</span>
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Cùng xem lại kết quả và tiếp tục cải thiện kỹ năng của bạn nhé!
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/interview')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-md shadow-blue-500/20 active:scale-95 transition cursor-pointer"
          >
            <Video className="w-4 h-4" />
            <span>Vào phòng phỏng vấn</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Top 4 Stat Metric Cards (Thiết kế chuẩn xác theo giao diện mẫu) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Tổng số phiên */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <Video className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                Tổng số phiên
              </span>
            </div>
            <BlueWave />
          </div>

          <div className="flex items-baseline gap-2 pt-1">
            <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              {totalInterviewsCount}
            </span>
            {thisWeekSessionsCount > 0 ? (
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50">
                <TrendingUp className="w-3 h-3" />
                <span>+{thisWeekSessionsCount} tuần này</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-bold text-slate-500 bg-slate-100 dark:bg-slate-800">
                <span>0 tuần này</span>
              </span>
            )}
          </div>

          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
            Phiên đã thực hiện
          </p>
        </div>

        {/* Card 2: Điểm trung bình */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-500 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Star className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                Điểm trung bình
              </span>
            </div>
            <AmberWave />
          </div>

          <div className="flex items-baseline gap-2 pt-1">
            <div className="flex items-baseline gap-0.5">
              <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                {avgScore}
              </span>
              <span className="text-sm font-bold text-slate-400">/100</span>
            </div>
            {overallScoreTrend !== null && overallScoreTrend !== 0 ? (
              <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                overallScoreTrend > 0
                  ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50'
                  : 'text-rose-500 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50'
              }`}>
                {overallScoreTrend > 0 ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                <span>{overallScoreTrend > 0 ? `+${overallScoreTrend}` : overallScoreTrend} điểm</span>
              </span>
            ) : (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold text-slate-500 bg-slate-100 dark:bg-slate-800">
                Ổn định
              </span>
            )}
          </div>

          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
            Trên các phiên có điểm
          </p>
        </div>

        {/* Card 3: Điểm cao nhất */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Trophy className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                Điểm cao nhất
              </span>
            </div>
            <EmeraldWave />
          </div>

          <div className="flex items-baseline gap-1 pt-1">
            <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              {maxScore}
            </span>
            <span className="text-sm font-bold text-slate-400">/100</span>
          </div>

          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
            Kỷ lục cá nhân
          </p>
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
          className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between space-y-3 cursor-pointer group hover:border-purple-300 dark:hover:border-purple-700 transition"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                Báo cáo mới nhất
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              {latestDate}
            </span>
            <ChevronRight className="w-5 h-5 text-blue-600 group-hover:translate-x-1 transition-transform" />
          </div>

          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
            Đã cập nhật gần đây
          </p>
        </div>
      </div>

      {/* 3. Lower 2-Column Grid: Lịch Sử Phỏng Vấn & Tiến Độ Luyện Tập */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column (7 cols): Lịch Sử Phỏng Vấn Gần Đây */}
        <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs flex flex-col justify-between space-y-4">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span>Lịch sử phỏng vấn gần đây</span>
              </h3>
              <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                Xem lại kết quả và feedback của từng phiên
              </p>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-2 flex-wrap">
              {availablePositions.length > 0 && (
                <select
                  value={selectedPosition}
                  onChange={(e) => setSelectedPosition(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer"
                >
                  <option value="ALL">Tất cả vị trí</option>
                  {availablePositions.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              )}

              <select
                value={timeFilter}
                onChange={(e) => setTimeFilter(e.target.value as any)}
                className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer"
              >
                <option value="7D">7 ngày gần đây</option>
                <option value="30D">30 ngày gần đây</option>
                <option value="CUSTOM">Tùy chọn ngày...</option>
                <option value="ALL">Tất cả thời gian</option>
              </select>

              {timeFilter === 'CUSTOM' && (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs bg-slate-50 dark:bg-slate-800/80 border border-blue-300 dark:border-blue-700 text-slate-700 dark:text-slate-300 animate-fadeIn">
                  <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <input
                    type="date"
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                    title="Từ ngày"
                    className="bg-transparent text-xs text-slate-700 dark:text-slate-300 outline-none cursor-pointer"
                  />
                  <span className="text-slate-400 font-bold">→</span>
                  <input
                    type="date"
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                    title="Đến ngày"
                    className="bg-transparent text-xs text-slate-700 dark:text-slate-300 outline-none cursor-pointer"
                  />
                </div>
              )}

              <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                {filteredInterviews.length} phiên
              </span>
            </div>
          </div>

          {/* Session Cards List */}
          <div className="space-y-2.5 flex-1">
            {isLoadingInterviews ? (
              <div className="text-center py-10 text-xs text-slate-400">
                Đang nạp lịch sử phỏng vấn...
              </div>
            ) : filteredInterviews.length > 0 ? (
              filteredInterviews.slice(0, 4).map((session, idx) => {
                const isNew = idx === 0 && selectedPosition === 'ALL' && timeFilter === 'ALL';
                const isCompleted = session.status === 'COMPLETED' && session.score !== null;
                const scoreVal = session.score !== undefined && session.score !== null ? Math.round(session.score) : null;

                return (
                  <div
                    key={session.id || idx}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-blue-400/80 dark:hover:border-blue-600 transition flex items-center justify-between gap-4 shadow-2xs group"
                  >
                    {/* Left: Icon & Info */}
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                        <Code2 className="w-5 h-5" />
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            {session.position} ({session.level})
                          </h4>
                          {isNew && (
                            <span className="px-2 py-0.2 rounded-full text-[10px] font-bold bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                              Mới
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Phiên #{session.sessionNumber} • {session.date}
                        </p>

                        <div className="flex items-center gap-1.5 pt-0.5">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-blue-50/70 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
                            Technical
                          </span>
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                            {session.level}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Status, Score & Action */}
                    <div className="flex items-center gap-4 shrink-0">
                      {isCompleted ? (
                        <>
                          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Đã hoàn thành</span>
                          </div>

                          <div className="text-right">
                            <div className="text-base font-extrabold text-slate-900 dark:text-white">
                              {scoreVal}
                            </div>
                            <div className="text-[10px] text-slate-400 font-semibold">/100</div>
                          </div>

                          <button
                            type="button"
                            onClick={() => navigate(`/interview/report/${session.id}`)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 transition cursor-pointer"
                          >
                            <span>Xem báo cáo</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800">
                            <Clock className="w-3.5 h-3.5 text-blue-600" />
                            <span>Đang đánh giá</span>
                          </div>

                          <div className="text-right">
                            <div className="text-base font-extrabold text-slate-400">—</div>
                            <div className="text-[10px] text-slate-400 font-semibold">/100</div>
                          </div>

                          <button
                            type="button"
                            onClick={() => navigate(`/interview/room/${session.id}`)}
                            className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-600 transition cursor-pointer"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-10 space-y-2">
                <p className="text-xs text-slate-400">
                  {recentInterviews.length === 0
                    ? 'Chưa có phiên phỏng vấn nào.'
                    : 'Không tìm thấy phiên phỏng vấn nào phù hợp với bộ lọc đã chọn.'}
                </p>
                {recentInterviews.length > 0 && (selectedPosition !== 'ALL' || timeFilter !== 'ALL' || customStartDate || customEndDate) ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPosition('ALL');
                      setTimeFilter('ALL');
                      setCustomStartDate('');
                      setCustomEndDate('');
                    }}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-400 transition cursor-pointer"
                  >
                    Đặt lại bộ lọc
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigate('/interview')}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 transition cursor-pointer"
                  >
                    Bắt đầu phỏng vấn ngay
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Bottom Button */}
          {filteredInterviews.length > 0 && (
            <div className="flex justify-center pt-2 mt-auto">
              <button
                type="button"
                onClick={() => navigate('/interview')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50/70 hover:bg-blue-100 dark:bg-blue-950/50 dark:hover:bg-blue-900/60 transition cursor-pointer"
              >
                <span>Xem tất cả lịch sử ({filteredInterviews.length})</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Right Column (5 cols): Tiến Độ Luyện Tập */}
        <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs flex flex-col justify-between space-y-4">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <span>Tiến độ luyện tập</span>
              </h3>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                {selectedPosition === 'ALL'
                  ? 'Điểm số theo từng phiên gần đây'
                  : `Vị trí: ${selectedPosition}`}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {availablePositions.length > 0 && (
                <select
                  value={selectedPosition}
                  onChange={(e) => setSelectedPosition(e.target.value)}
                  className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer"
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
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setChartTimeRange('7D')}
                  className={`px-2.5 py-1 rounded-lg transition ${
                    chartTimeRange === '7D'
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  7 ngày
                </button>
                <button
                  type="button"
                  onClick={() => setChartTimeRange('30D')}
                  className={`px-2.5 py-1 rounded-lg transition ${
                    chartTimeRange === '30D'
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  30 ngày
                </button>
                <button
                  type="button"
                  onClick={() => setChartTimeRange('ALL')}
                  className={`px-2.5 py-1 rounded-lg transition ${
                    chartTimeRange === 'ALL'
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
          <div className="relative w-full pt-1">
            {chartData.length === 0 ? (
              <div className="h-[180px] flex flex-col items-center justify-center text-slate-400 text-xs space-y-1.5 bg-slate-50/60 dark:bg-slate-800/30 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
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
                        className="text-slate-100 dark:text-slate-800"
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
            <div className="flex items-center justify-center gap-4 text-[11px] font-medium text-slate-500 pt-2 border-b border-slate-100 dark:border-slate-800 pb-3">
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
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-1">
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
                  <span className={`text-xs font-bold flex items-center gap-0.5 ${
                    chartScoreTrend > 0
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
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between">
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
        </div>
      </div>
    </div>
  );
};
