import React, { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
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

const isDiagnosticNonSkill = (text: string): boolean => {
  const lower = text.trim().toLowerCase();
  if (!lower || lower.length > 95) return true;
  return (
    lower.includes('chưa trả lời') ||
    lower.includes('chưa hoàn thành') ||
    lower.includes('thiếu dữ liệu') ||
    lower.includes('không có dữ liệu') ||
    lower.includes('chưa có dữ liệu') ||
    lower.includes('ở trạng thái') ||
    lower.includes('trong lịch sử') ||
    lower.includes('thiếu hụt kiến thức kỹ thuật trọng tâm')
  );
};

const getMostImprovedSkill = (
  current?: SessionTimelinePoint | null,
  previous?: SessionTimelinePoint | null
): string => {
  if (
    !current ||
    !previous ||
    (current.overallScore ?? 0) <= 0 ||
    (previous.overallScore ?? 0) <= 0
  ) {
    return 'Chưa có dữ liệu';
  }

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
      box: 'bg-[#EEF3F9] dark:bg-slate-800 border-[#D8E3F0] dark:border-slate-700',
      num: 'text-[#556D8C] dark:text-slate-400',
    };
  }
  if (score >= 70) {
    return {
      box: 'bg-[#E6F0FD] dark:bg-blue-950/50 border-[#C8DCFA] dark:border-blue-800',
      num: 'text-[#1B4FD8] dark:text-blue-300',
    };
  }
  return {
    box: 'bg-[#F4F1E6] dark:bg-amber-950/50 border-[#E3DBC3] dark:border-amber-800',
    num: 'text-[#785B1A] dark:text-amber-300',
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
      <div className="rounded-2xl bg-[#F9FBFF] dark:bg-slate-900 border border-[#D8E4F3] dark:border-slate-800 p-5 animate-pulse flex items-center justify-between">
        <div className="h-5 w-64 bg-[#E4EDF8] dark:bg-slate-800 rounded-lg" />
        <div className="h-5 w-5 bg-[#E4EDF8] dark:bg-slate-800 rounded-full" />
      </div>
    );
  }

  const totalSessions = analytics?.totalSessions ?? (session ? 1 : 0);
  const isMultiSession = totalSessions > 1;
  const avgScore =
    analytics?.averageScore != null
      ? Math.round(analytics.averageScore * 10) / 10
      : Math.round(currentScore);
  const highestScore =
    analytics?.highestScore != null
      ? Math.round(analytics.highestScore * 10) / 10
      : Math.round(currentScore);
  const resolvedList = (analytics?.resolvedWeaknesses || []).filter(
    (w) => !isDiagnosticNonSkill(w)
  );

  const timeline = analytics?.timeline || [];
  const matchedIdx = session?.id
    ? timeline.findIndex((p) => p.sessionId === session.id)
    : -1;
  const effectiveIdx = matchedIdx >= 0 ? matchedIdx : timeline.length - 1;

  const latestPoint: SessionTimelinePoint | null =
    effectiveIdx >= 0
      ? timeline[effectiveIdx]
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
    effectiveIdx >= 1 ? timeline[effectiveIdx - 1] : null;
  const thirdPoint: SessionTimelinePoint | null =
    effectiveIdx >= 2 ? timeline[effectiveIdx - 2] : null;

  const latestScoreVal = Math.round(latestPoint?.overallScore ?? currentScore);
  const prevScoreVal = prevPoint?.overallScore != null ? Math.round(prevPoint.overallScore) : null;
  const latestDiff =
    prevScoreVal != null && latestScoreVal > 0 && prevScoreVal > 0
      ? latestScoreVal - prevScoreVal
      : null;

  const latestImprovedSkill = getMostImprovedSkill(latestPoint, prevPoint);
  const prevImprovedSkill = getMostImprovedSkill(prevPoint, thirdPoint);

  const latestScoreStyle = getSessionScoreStyle(latestScoreVal);
  const prevScoreStyle = getSessionScoreStyle(prevScoreVal);

  return (
    <section className="rounded-2xl bg-[#F9FBFF] dark:bg-slate-900 border-2 border-[#B6D3F7] dark:border-slate-800 overflow-hidden">
      {/* Clickable Header */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-3 px-5 py-4 sm:px-6 sm:py-5 text-left cursor-pointer bg-[#D1E6FF] dark:bg-slate-800/50 dark:hover:bg-slate-800/80 transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <h2 className="text-base sm:text-lg font-bold text-[#10233F] dark:text-white tracking-tight truncate">
            Tiến trình qua các buổi phỏng vấn:{' '}
            <span className="text-[#1D4ED8] dark:text-blue-400">
              {session?.position || 'Ứng viên'}
            </span>
          </h2>
        </div>

        <span className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-[#D4E2F4] dark:border-slate-700 flex items-center justify-center shrink-0">
          <ChevronDown
            className={`w-4 h-4 text-[#435E85] dark:text-slate-300 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''
              }`}
          />
        </span>
      </button>

      {/* Collapsible Content */}
      {isOpen && (
        <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-5 border-t dark:border-slate-800 space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* LEFT COLUMN: So sánh 2 lượt gần nhất */}
            <div className="lg:col-span-7  dark:border-slate-800 dark:bg-slate-800/30 p-4 flex flex-col justify-center">
              <div className="relative pl-6 space-y-3">
                <div className="absolute left-[7px] top-6 bottom-6 w-[2px] bg-[#B6D3F7] dark:bg-slate-700 rounded-full" />

                {/* Lượt 1: Buổi gần nhất */}
                <div className="relative">
                  <span className="absolute -left-6 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#2563EB] ring-4 ring-[#DCE9FC] dark:ring-blue-950" />

                  <div className="p-3.5 rounded-xl bg-[#EAF2FC] dark:bg-blue-950/30 border border-[#7A9EC7] dark:border-blue-800/70 flex items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm sm:text-[15px] font-bold text-[#10233F] dark:text-white tabular-nums">
                          {formatDateVN(latestPoint?.date || session?.endedAt || session?.createdAt)}
                        </span>
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#2563EB] text-white">
                          Buổi gần nhất
                        </span>
                      </div>
                      <p className="text-xs text-[#435E85] dark:text-slate-300 font-normal truncate">
                        Cải thiện nhiều nhất:{' '}
                        <span className="font-semibold text-[#1B4B99] dark:text-blue-300">
                          {latestImprovedSkill}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div
                        className={`px-3 py-1 rounded-lg border flex items-baseline gap-0.5 ${latestScoreStyle.box}`}
                      >
                        <span className={`text-base sm:text-lg font-bold tabular-nums ${latestScoreStyle.num}`}>
                          {latestScoreVal}
                        </span>
                        <span className="text-xs font-medium text-[#556D8C] dark:text-slate-400">
                          /100
                        </span>
                      </div>

                      <div className="w-12 flex justify-center">
                        {latestDiff != null && latestDiff !== 0 ? (
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold border tabular-nums ${latestDiff > 0
                              ? 'bg-[#E8F5F0] text-[#146958] border-[#C6E3D9] dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                              : 'bg-[#F5F1E6] text-[#785B1A] border-[#E3DBC3] dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                              }`}
                          >
                            {latestDiff > 0 ? `+${latestDiff}` : latestDiff}
                          </span>
                        ) : (
                          <span className="text-sm font-medium text-[#8498B5]">—</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Lượt 2: Buổi trước */}
                <div className="relative">
                  <span className="absolute -left-[23px] top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#8EA5C4] dark:bg-slate-500 ring-4 ring-[#E5EEF9] dark:ring-slate-800" />

                  <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-[#7A9EC7] dark:border-slate-700/80 flex items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm sm:text-[15px] font-semibold text-[#2A3F5F] dark:text-slate-200 tabular-nums">
                          {prevPoint ? formatDateVN(prevPoint.date) : '--/--/----'}
                        </span>
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#EEF3FA] text-[#4A6385] border border-[#D8E3F2] dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
                          Buổi trước
                        </span>
                      </div>
                      <p className="text-xs text-[#556D8C] dark:text-slate-400 font-normal truncate">
                        Cải thiện nhiều nhất:{' '}
                        <span className="font-medium text-[#1F3352] dark:text-slate-200">
                          {prevPoint ? prevImprovedSkill : 'Chưa có dữ liệu'}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div
                        className={`px-3 py-1 rounded-lg border flex items-baseline gap-0.5 ${prevScoreStyle.box}`}
                      >
                        <span className={`text-base sm:text-lg font-bold tabular-nums ${prevScoreStyle.num}`}>
                          {prevScoreVal != null ? prevScoreVal : '--'}
                        </span>
                        <span className="text-xs font-medium text-[#556D8C] dark:text-slate-400">
                          /100
                        </span>
                      </div>

                      <div className="w-12 flex justify-center">
                        <span className="text-sm font-medium text-[#8498B5]">—</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: 3 chỉ số thống kê đồng nhất tông xanh dịu */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
              <div className="col-span-2 p-4 rounded-xl bg-[#EEF4FC] dark:bg-slate-800/50 border border-[#7A9EC7] dark:border-slate-800 flex items-center justify-between gap-3">
                <span className="text-[11px] font-bold text-[#4A6385] dark:text-slate-300 uppercase tracking-wider">
                  Số buổi đã luyện tập
                </span>

                <div className="flex items-baseline gap-1.5 shrink-0">
                  <span className="text-2xl font-bold text-[#10233F] dark:text-white tabular-nums">
                    {totalSessions}
                  </span>
                  <span className="text-xs font-medium text-[#556D8C] dark:text-slate-400">
                    buổi
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#EEF4FC] dark:bg-slate-800/50 border border-[#7A9EC7] dark:border-slate-800 flex flex-col justify-between space-y-1">
                <span className="text-[11px] font-bold text-[#1E4B94] dark:text-blue-300 uppercase tracking-wider block">
                  Điểm cao nhất
                </span>
                <div className="flex items-baseline gap-1 pt-0.5">
                  <span className="text-2xl font-bold text-[#2563EB] dark:text-blue-400 tabular-nums">
                    {highestScore}
                  </span>
                  <span className="text-xs font-medium text-[#556D8C] dark:text-slate-400">/100</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#EEF4FC] dark:bg-slate-800/50 border border-[#7A9EC7] dark:border-slate-800 flex flex-col justify-between space-y-1">
                <span className="text-[11px] font-bold text-[#4A6385] dark:text-slate-300 uppercase tracking-wider block">
                  Điểm trung bình
                </span>
                <div className="flex items-baseline gap-1 pt-0.5">
                  <span className="text-2xl font-bold text-[#10233F] dark:text-white tabular-nums">
                    {avgScore}
                  </span>
                  <span className="text-xs font-medium text-[#556D8C] dark:text-slate-400">/100</span>
                </div>
              </div>
            </div>
          </div>

          {/* Resolved Weaknesses Section */}
          {isMultiSession && resolvedList.length > 0 && (
            <div className="pt-4 border-t-2 border-[#B6D3F7] dark:border-slate-800 space-y-2.5">
              <div className="text-xs font-bold text-[#165E4E] dark:text-emerald-300 uppercase tracking-wider">
                Kỹ năng bạn đã khắc phục qua các buổi:
              </div>
              <div className="flex flex-wrap gap-2">
                {resolvedList.map((weakness, wIdx) => (
                  <span
                    key={wIdx}
                    className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium bg-[#EBF5F2] dark:bg-emerald-950/40 text-[#165E4E] dark:text-emerald-300 border border-[#CCE3DC] dark:border-emerald-800/70"
                  >
                    {weakness}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )
      }
    </section >
  );
};
