import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  RotateCcw,
  Clock,
  Trophy,
  Video,
  FileText,
  Award,
  ArrowUpRight,
  TrendingUp,
  BarChart3,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { candidateService, CandidateProfile } from '@/services/candidateService';
import { interviewService } from '@/services/interviewService';
import { InterviewSessionItem } from '@/types';

interface CandidateOverviewSectionProps {
  profile?: CandidateProfile | null;
}

export const CandidateOverviewSection: React.FC<CandidateOverviewSectionProps> = ({ profile: initialProfile }) => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<CandidateProfile | null>(initialProfile || null);
  const [recentInterviews, setRecentInterviews] = useState<InterviewSessionItem[]>([]);
  const [selectedPosition, setSelectedPosition] = useState<string>('ALL');
  const [isLoadingInterviews, setIsLoadingInterviews] = useState<boolean>(true);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  useEffect(() => {
    // Fetch profile if not provided
    if (!profile) {
      candidateService.getProfile()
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
    setIsLoadingInterviews(true);
    interviewService.getCandidateInterviewHistory()
      .then((sessions) => {
        const items: InterviewSessionItem[] = (sessions || []).map((s) => ({
          id: s.id,
          position: s.position,
          level: s.level as any,
          type: s.mode as any,
          score: s.overallScore,
          date: s.createdAt ? new Date(s.createdAt).toLocaleDateString('vi-VN') : '',
          status: s.status as any,
        }));
        setRecentInterviews(items);
      })
      .catch((err) => {
        console.warn('>>> Không thể tải lịch sử phỏng vấn:', err);
      })
      .finally(() => {
        setIsLoadingInterviews(false);
      });
  }, []);

  // Display Name priority: user.fullName -> profile.fullName -> 'Lập trình viên'
  const candidateName = user?.fullName || 'Lập trình viên';

  // Dynamic / Real Stats Calculation 100% focused on Interviews
  const totalInterviewsCount = recentInterviews.length;
  const completedSessions = useMemo(
    () => recentInterviews.filter((s) => s.status === 'COMPLETED' && typeof s.score === 'number'),
    [recentInterviews]
  );
  const avgScore = useMemo(() => {
    if (completedSessions.length === 0) return null;
    return Math.round(completedSessions.reduce((acc, curr) => acc + (curr.score || 0), 0) / completedSessions.length);
  }, [completedSessions]);

  const maxScore = useMemo(() => {
    if (completedSessions.length === 0) return null;
    return Math.max(...completedSessions.map((s) => Math.round(s.score || 0)));
  }, [completedSessions]);

  const latestSession = recentInterviews[0];
  const latestScore = useMemo(() => {
    if (!latestSession || latestSession.status !== 'COMPLETED' || typeof latestSession.score !== 'number') {
      return null;
    }
    return Math.round(latestSession.score);
  }, [latestSession]);

  // Progression & filtering by position
  const availablePositions = useMemo(() => {
    const set = new Set<string>();
    recentInterviews.forEach((i) => {
      if (i.position && i.position.trim()) set.add(i.position.trim());
    });
    return Array.from(set);
  }, [recentInterviews]);

  const filteredInterviews = useMemo(() => {
    if (selectedPosition === 'ALL') return recentInterviews;
    return recentInterviews.filter((i) => i.position === selectedPosition);
  }, [recentInterviews, selectedPosition]);

  const progressionStats = useMemo(() => {
    const completed = filteredInterviews.filter((s) => s.status === 'COMPLETED' && typeof s.score === 'number');
    if (completed.length === 0) return null;
    const scores = completed.map((s) => Math.round(s.score as number));
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    const max = Math.max(...scores);
    const latest = scores[0];
    const oldest = scores[scores.length - 1];
    const delta = scores.length > 1 ? latest - oldest : 0;
    return { avgScore: avg, maxScore: max, latestScore: latest, delta, count: completed.length };
  }, [filteredInterviews]);

  // Chart data calculation: Lấy tối đa 7 phiên hoàn thành gần nhất theo thứ tự thời gian tăng dần
  const chartData = useMemo(() => {
    const completed = filteredInterviews
      .filter((s) => s.status === 'COMPLETED' && typeof s.score === 'number')
      .slice(0, 7)
      .reverse();

    return completed.map((s, idx) => ({
      index: idx + 1,
      label: `L${idx + 1}`,
      fullLabel: `Lần #${idx + 1}`,
      score: Math.round(s.score as number),
      position: s.position,
      date: s.date,
    }));
  }, [filteredInterviews]);

  // SVG Chart layout constants
  const svgWidth = 320;
  const svgHeight = 150;
  const padLeft = 30;
  const padRight = 20;
  const padTop = 24;
  const padBottom = 26;
  const plotWidth = svgWidth - padLeft - padRight;
  const plotHeight = svgHeight - padTop - padBottom;

  const points = useMemo(() => {
    const n = chartData.length;
    if (n === 0) return [];
    return chartData.map((d, i) => {
      const x = n === 1 ? padLeft + plotWidth / 2 : padLeft + (i / (n - 1)) * plotWidth;
      const clampedScore = Math.max(0, Math.min(100, d.score));
      const y = padTop + plotHeight - (clampedScore / 100) * plotHeight;
      return { ...d, x, y };
    });
  }, [chartData]);

  const linePath = useMemo(() => {
    if (points.length === 0) return '';
    return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  }, [points]);

  const areaPath = useMemo(() => {
    if (points.length === 0) return '';
    const baseY = padTop + plotHeight;
    return `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${baseY} L ${points[0].x.toFixed(1)} ${baseY} Z`;
  }, [linePath, points]);

  const stats = [
    {
      title: 'Tổng Phiên Phỏng Vấn',
      value: `${totalInterviewsCount} phiên`,
      icon: Video,
      color: 'text-blue-600',
    },
    {
      title: 'Điểm Đánh Giá Trung Bình',
      value: avgScore != null ? `${avgScore}/100` : '--/100',
      icon: Award,
      color: 'text-amber-500',
    },
    {
      title: 'Điểm Cao Nhất Đạt Được',
      value: maxScore != null ? `${maxScore}/100` : '--/100',
      icon: Trophy,
      color: 'text-emerald-600',
    },
    {
      title: 'Phiên Gần Nhất',
      value: latestScore != null ? `${latestScore}/100` : (latestSession ? 'Đang làm' : '--/100'),
      icon: RotateCcw,
      color: 'text-rose-500',
    },
  ];

  return (
    <div className="w-full space-y-6 animate-fadeIn">
      {/* 1. Header: Greeting & Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Xin chào, {candidateName}!
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Theo dõi thống kê hoạt động và điểm số kỹ năng của bạn
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/interview')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-md shadow-brand-600/20 active:scale-95 transition cursor-pointer"
          >
            <Video className="w-4 h-4" />
            <span>Vào phòng phỏng vấn</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/resume')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-750 active:scale-95 transition cursor-pointer shadow-xs"
          >
            <FileText className="w-4 h-4 text-slate-400" />
            <span>Tải lên CV</span>
          </button>
        </div>
      </div>

      {/* 2. 4 Stat Metric Cards (Tối giản, không viền, không nền quanh icon) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200 group"
            >
              <div className="space-y-1">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {stat.title}
                </p>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {stat.value}
                </p>
              </div>
              <div className="flex items-center justify-center shrink-0 pr-1">
                <Icon className={`w-7 h-7 ${stat.color} stroke-[1.8] group-hover:scale-110 transition-transform duration-200`} />
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Lower 2-Column Grid: Recent Interviews & Progression Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 / 12): Lịch Sử Phỏng Vấn Gần Đây & Đo Lường Tiến Bộ */}
        <div className="lg:col-span-8">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4 h-full flex flex-col justify-between">
            <div className="space-y-3">
              {/* Header with Title and Position Selector */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Clock className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                  <span>Lịch Sử Phỏng Vấn Gần Đây</span>
                </h3>
                <div className="flex items-center gap-2">
                  {availablePositions.length > 0 && (
                    <select
                      value={selectedPosition}
                      onChange={(e) => setSelectedPosition(e.target.value)}
                      className="text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 focus:outline-none focus:ring-1 focus:ring-brand-500 cursor-pointer"
                    >
                      <option value="ALL">Tất cả vị trí ({recentInterviews.length})</option>
                      {availablePositions.map((pos) => (
                        <option key={pos} value={pos}>
                          {pos} ({recentInterviews.filter((i) => i.position === pos).length})
                        </option>
                      ))}
                    </select>
                  )}
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 shrink-0">
                    {filteredInterviews.length} phiên
                  </span>
                </div>
              </div>

              {/* Compact Inline Progression Metrics Bar */}
              {progressionStats && (
                <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-3">
                    <span>Điểm TB: <strong className="text-slate-900 dark:text-white">{progressionStats.avgScore}/100</strong></span>
                    <span className="text-slate-300 dark:text-slate-700">•</span>
                    <span>Cao nhất: <strong className="text-slate-900 dark:text-white">{progressionStats.maxScore}/100</strong></span>
                    <span className="text-slate-300 dark:text-slate-700">•</span>
                    <span>Gần nhất: <strong className="text-slate-900 dark:text-white">{progressionStats.latestScore}/100</strong></span>
                  </div>
                  {progressionStats.count > 1 && (
                    <div className={`flex items-center gap-1 font-semibold ${
                      progressionStats.delta > 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : progressionStats.delta < 0
                        ? 'text-rose-500'
                        : 'text-slate-500'
                    }`}>
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>
                        {progressionStats.delta > 0
                          ? `Tiến bộ +${progressionStats.delta} điểm`
                          : progressionStats.delta < 0
                          ? `Giảm ${Math.abs(progressionStats.delta)} điểm`
                          : 'Điểm số ổn định'}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Sessions List */}
              <div className="space-y-3 pt-1">
                {isLoadingInterviews ? (
                  <div className="text-center py-8 text-xs text-slate-400">
                    Đang nạp lịch sử phỏng vấn gần đây...
                  </div>
                ) : filteredInterviews.length > 0 ? (
                  filteredInterviews.slice(0, 4).map((session, idx) => (
                    <div
                      key={session.id}
                      className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 hover:border-brand-400 dark:hover:border-brand-500 transition"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold shrink-0">
                          {session.type === 'VIDEO_CALL' ? <Video className="w-5 h-5" /> : <Award className="w-5 h-5" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                              Lần #{filteredInterviews.length - idx}
                            </span>
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                              Phỏng vấn {session.position || 'Kỹ thuật'} ({session.level || 'Junior'})
                            </h4>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            {session.status === 'COMPLETED'
                              ? `Hoàn thành • Điểm đánh giá: ${session.score !== undefined && session.score !== null ? Math.round(session.score) : 85}/100`
                              : 'Đang thực hiện'}
                            {session.date ? ` • ${session.date}` : ''}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          navigate(session.status === 'COMPLETED' ? `/interview/report/${session.id}` : `/interview/room/${session.id}`)
                        }
                        className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 dark:text-brand-400 hover:text-brand-700 transition shrink-0 ml-2"
                      >
                        <span>{session.status === 'COMPLETED' ? 'Xem báo cáo' : 'Tiếp tục'}</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 space-y-3">
                    <p className="text-xs text-slate-400">Không tìm thấy phiên phỏng vấn nào cho vị trí này.</p>
                    <div>
                      <button
                        type="button"
                        onClick={() => navigate('/interview')}
                        className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                      >
                        Bắt đầu phỏng vấn ngay
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (4 / 12): Biểu Đồ Tiến Trình Điểm Số */}
        <div className="lg:col-span-4">
          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4 h-full flex flex-col justify-between">
            <div className="space-y-3">
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-brand-50 dark:bg-brand-950/60 flex items-center justify-center text-brand-600 dark:text-brand-400">
                    <BarChart3 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                      Tiến Độ Điểm Số
                    </h3>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate max-w-[140px]">
                      {selectedPosition === 'ALL' ? 'Tất cả vị trí' : selectedPosition}
                    </p>
                  </div>
                </div>

                {progressionStats && progressionStats.count > 1 ? (
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold shrink-0 ${
                      progressionStats.delta > 0
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                        : progressionStats.delta < 0
                        ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 border border-rose-200'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {progressionStats.delta > 0 ? `+${progressionStats.delta} đ` : `${progressionStats.delta} đ`}
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 shrink-0">
                    {points.length} phiên
                  </span>
                )}
              </div>

              {/* Chart SVG */}
              {points.length > 0 ? (
                <div className="relative w-full pt-1">
                  <svg
                    viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                    className="w-full h-auto overflow-visible select-none"
                  >
                    <defs>
                      <linearGradient id="scoreTrendGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563EB" stopOpacity="0.32" />
                        <stop offset="100%" stopColor="#2563EB" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>

                    {/* Horizontal Reference Grid Lines */}
                    {[100, 50, 0].map((val) => {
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
                            strokeDasharray={val === 0 ? 'none' : '3 3'}
                            strokeWidth="1"
                          />
                          <text
                            x={padLeft - 6}
                            y={y + 3}
                            textAnchor="end"
                            className="text-[9px] fill-slate-400 dark:fill-slate-500 font-semibold"
                          >
                            {val}
                          </text>
                        </g>
                      );
                    })}

                    {/* Area fill */}
                    {points.length > 1 && (
                      <path d={areaPath} fill="url(#scoreTrendGradient)" />
                    )}

                    {/* Line stroke */}
                    {points.length > 1 && (
                      <path
                        d={linePath}
                        fill="none"
                        stroke="#2563EB"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    )}

                    {/* Points & Labels */}
                    {points.map((p, idx) => {
                      const isHovered = hoveredIndex === idx;
                      return (
                        <g
                          key={idx}
                          onMouseEnter={() => setHoveredIndex(idx)}
                          onMouseLeave={() => setHoveredIndex(null)}
                          className="cursor-pointer group"
                        >
                          {/* Score Label above point */}
                          <text
                            x={p.x}
                            y={p.y - 7}
                            textAnchor="middle"
                            className={`text-[10px] font-black transition-all ${
                              isHovered
                                ? 'fill-brand-600 dark:fill-brand-400 font-extrabold'
                                : 'fill-slate-700 dark:fill-slate-300'
                            }`}
                          >
                            {p.score}
                          </text>

                          {/* Outer pulse ring on hover */}
                          {isHovered && (
                            <circle
                              cx={p.x}
                              cy={p.y}
                              r="8"
                              fill="#2563EB"
                              opacity="0.2"
                              className="animate-ping"
                            />
                          )}

                          {/* Point Dot */}
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r={isHovered ? 5.5 : 4}
                            className="fill-white dark:fill-slate-900 stroke-brand-600 dark:stroke-brand-400 stroke-[2.5] transition-all"
                          />

                          {/* X-axis label */}
                          <text
                            x={p.x}
                            y={svgHeight - 8}
                            textAnchor="middle"
                            className={`text-[10px] font-semibold transition-colors ${
                              isHovered
                                ? 'fill-brand-600 dark:fill-brand-400 font-bold'
                                : 'fill-slate-400 dark:fill-slate-500'
                            }`}
                          >
                            {p.label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>

                  {/* Active Tooltip Info on Hover */}
                  {hoveredIndex !== null && points[hoveredIndex] && (
                    <div className="mt-1 text-center text-[11px] font-medium text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/80 rounded-lg py-1 px-2 border border-slate-200/60 dark:border-slate-700/60 animate-fadeIn">
                      <span className="font-bold text-brand-600 dark:text-brand-400">
                        {points[hoveredIndex].fullLabel}
                      </span>
                      : {points[hoveredIndex].score}/100 điểm
                      {points[hoveredIndex].date ? ` • ${points[hoveredIndex].date}` : ''}
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-8 text-center space-y-2">
                  <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
                    <BarChart3 className="w-6 h-6" />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-[200px] mx-auto">
                    Chưa có đủ dữ liệu hoàn thành để vẽ biểu đồ tiến độ.
                  </p>
                </div>
              )}

              {/* 2 Small Stat Pills below chart */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/60 text-center">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">
                    Điểm Trung Bình
                  </span>
                  <span className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5 block">
                    {progressionStats?.avgScore ? `${progressionStats.avgScore}/100` : '--/100'}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/60 text-center">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">
                    Điểm Kỷ Lục
                  </span>
                  <span className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5 block">
                    {progressionStats?.maxScore ? `${progressionStats.maxScore}/100` : '--/100'}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Action Button */}
            <button
              type="button"
              onClick={() => navigate('/interview')}
              className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-600/20 active:scale-95 transition cursor-pointer"
            >
              Luyện tập phiên mới
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

