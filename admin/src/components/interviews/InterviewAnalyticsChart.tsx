import React from 'react';
import { Card } from '@/components/ui/Card';
import { AdminInterviewSession } from '@/types';

interface InterviewAnalyticsChartProps {
  sessions: AdminInterviewSession[];
}

export const InterviewAnalyticsChart: React.FC<InterviewAnalyticsChartProps> = ({
  sessions,
}) => {
  // 1. Score Spectrum calculation (đồng bộ 4 mốc với DashboardScoreSpectrumChart)
  const spectrum = {
    excellent: 0, // >= 85
    good: 0,      // 70 - 84
    average: 0,   // 50 - 69
    needsWork: 0, // < 50
  };

  // 2. Position counts
  const positionCounts: Record<string, number> = {};

  // 3. Status breakdown
  const statusCounts = {
    completed: 0,
    inProgress: 0,
    cancelled: 0,
  };

  // 4. Mode comparison (VIDEO_CALL vs TEXT_CHAT)
  const modeStats = {
    video: { count: 0, scoreSum: 0, scoredCount: 0 },
    chat: { count: 0, scoreSum: 0, scoredCount: 0 },
  };

  sessions.forEach((s) => {
    const hasScore = s.overallScore !== undefined && s.overallScore !== null;
    if (hasScore) {
      const score = s.overallScore!;
      if (score >= 85) spectrum.excellent += 1;
      else if (score >= 70) spectrum.good += 1;
      else if (score >= 50) spectrum.average += 1;
      else spectrum.needsWork += 1;
    }

    const pos = s.position || 'Khác';
    positionCounts[pos] = (positionCounts[pos] || 0) + 1;

    const status = (s.status || '').toUpperCase();
    if (status === 'COMPLETED') statusCounts.completed += 1;
    else if (status === 'CANCELLED') statusCounts.cancelled += 1;
    else statusCounts.inProgress += 1;

    const mode = (s.interviewType || '').toUpperCase();
    if (mode === 'TEXT_CHAT') {
      modeStats.chat.count += 1;
      if (hasScore) {
        modeStats.chat.scoreSum += s.overallScore!;
        modeStats.chat.scoredCount += 1;
      }
    } else {
      modeStats.video.count += 1;
      if (hasScore) {
        modeStats.video.scoreSum += s.overallScore!;
        modeStats.video.scoredCount += 1;
      }
    }
  });

  const totalEvaluated =
    spectrum.excellent + spectrum.good + spectrum.average + spectrum.needsWork || 1;
  const totalSessions = sessions.length || 1;

  const sortedPositions = Object.entries(positionCounts)
    .map(([name, count]) => ({
      name,
      count,
      percentage: Math.round((count / totalSessions) * 100),
    }))
    .sort((a, b) => b.count - a.count);

  const positionColors = [
    'bg-blue-600',
    'bg-emerald-600',
    'bg-indigo-600',
    'bg-slate-600',
    'bg-amber-500',
  ];

  const completionPct = sessions.length
    ? Math.round((statusCounts.completed / totalSessions) * 100)
    : 0;
  const videoAvg = modeStats.video.scoredCount
    ? (modeStats.video.scoreSum / modeStats.video.scoredCount).toFixed(1)
    : '0.0';
  const chatAvg = modeStats.chat.scoredCount
    ? (modeStats.chat.scoreSum / modeStats.chat.scoredCount).toFixed(1)
    : '0.0';

  return (
    <div className="space-y-4">
      {/* Row 1: Phổ điểm & Vị trí */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-6 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">
              Phân bố Phổ điểm Đánh giá AI
            </h3>
            <span className="text-xs font-bold text-slate-500">
              {spectrum.excellent + spectrum.good + spectrum.average + spectrum.needsWork} phiên có điểm
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-100 text-center">
              <p className="text-[11px] font-bold text-emerald-800">Xuất sắc</p>
              <p className="text-[11px] text-slate-500">85 - 100</p>
              <p className="text-xl font-black text-emerald-700 mt-1 tabular-nums">
                {spectrum.excellent}
                <span className="text-xs font-normal text-slate-500 block">
                  ({Math.round((spectrum.excellent / totalEvaluated) * 100)}%)
                </span>
              </p>
            </div>

            <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100 text-center">
              <p className="text-[11px] font-bold text-blue-800">Khá tốt</p>
              <p className="text-[11px] text-slate-500">70 - 84</p>
              <p className="text-xl font-black text-blue-700 mt-1 tabular-nums">
                {spectrum.good}
                <span className="text-xs font-normal text-slate-500 block">
                  ({Math.round((spectrum.good / totalEvaluated) * 100)}%)
                </span>
              </p>
            </div>

            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-100 text-center">
              <p className="text-[11px] font-bold text-amber-800">Trung bình</p>
              <p className="text-[11px] text-slate-500">50 - 69</p>
              <p className="text-xl font-black text-amber-700 mt-1 tabular-nums">
                {spectrum.average}
                <span className="text-xs font-normal text-slate-500 block">
                  ({Math.round((spectrum.average / totalEvaluated) * 100)}%)
                </span>
              </p>
            </div>

            <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-100 text-center">
              <p className="text-[11px] font-bold text-rose-800">Cần cải thiện</p>
              <p className="text-[11px] text-slate-500">&lt; 50</p>
              <p className="text-xl font-black text-rose-700 mt-1 tabular-nums">
                {spectrum.needsWork}
                <span className="text-xs font-normal text-slate-500 block">
                  ({Math.round((spectrum.needsWork / totalEvaluated) * 100)}%)
                </span>
              </p>
            </div>
          </div>

          <div className="w-full bg-slate-100 h-2.5 rounded-full flex overflow-hidden">
            <div
              className="bg-emerald-500 h-full"
              style={{ width: `${(spectrum.excellent / totalEvaluated) * 100}%` }}
            />
            <div
              className="bg-blue-500 h-full"
              style={{ width: `${(spectrum.good / totalEvaluated) * 100}%` }}
            />
            <div
              className="bg-amber-500 h-full"
              style={{ width: `${(spectrum.average / totalEvaluated) * 100}%` }}
            />
            <div
              className="bg-rose-500 h-full"
              style={{ width: `${(spectrum.needsWork / totalEvaluated) * 100}%` }}
            />
          </div>
        </Card>

        <Card className="lg:col-span-6 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">
              Phân bố Phiên theo Vị trí Tuyển dụng
            </h3>
            <span className="text-xs font-bold text-slate-500">
              {sessions.length} phiên
            </span>
          </div>

          <div className="space-y-3">
            {sortedPositions.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-4 text-center">Chưa có dữ liệu phiên</p>
            ) : (
              sortedPositions.slice(0, 5).map((pos, idx) => (
                <div key={pos.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 truncate max-w-[260px]">
                      {pos.name}
                    </span>
                    <span className="font-bold text-slate-900 tabular-nums">
                      {pos.count} phiên{' '}
                      <span className="text-slate-400 font-normal">({pos.percentage}%)</span>
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${positionColors[idx % positionColors.length]}`}
                      style={{ width: `${Math.max(pos.percentage, 4)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Row 2: Tỷ lệ hoàn thành & So sánh Video vs Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-6 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">
              Tỷ lệ Hoàn thành &amp; Trạng thái Phiên
            </h3>
            <span className="text-xs font-bold text-emerald-700">
              Hoàn thành: {completionPct}%
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <p className="text-xs font-bold text-slate-600">Hoàn thành</p>
              <p className="text-2xl font-black text-emerald-600 mt-1 tabular-nums">
                {statusCounts.completed}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {sessions.length ? Math.round((statusCounts.completed / totalSessions) * 100) : 0}% tổng phiên
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <p className="text-xs font-bold text-slate-600">Đang / Chờ</p>
              <p className="text-2xl font-black text-blue-600 mt-1 tabular-nums">
                {statusCounts.inProgress}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {sessions.length ? Math.round((statusCounts.inProgress / totalSessions) * 100) : 0}% tổng phiên
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <p className="text-xs font-bold text-slate-600">Đã hủy</p>
              <p className="text-2xl font-black text-rose-600 mt-1 tabular-nums">
                {statusCounts.cancelled}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {sessions.length ? Math.round((statusCounts.cancelled / totalSessions) * 100) : 0}% tổng phiên
              </p>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-6 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">
              So sánh Hình thức Phỏng vấn (Video vs Chat)
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">Phỏng vấn Video</span>
                <span className="text-xs font-extrabold text-blue-600 tabular-nums">
                  {sessions.length ? Math.round((modeStats.video.count / totalSessions) * 100) : 0}%
                </span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-black text-slate-900 tabular-nums">
                  {modeStats.video.count} <span className="text-xs font-semibold text-slate-500">phiên</span>
                </span>
                <span className="text-xs font-bold text-slate-600 tabular-nums">
                  TB: <strong className="text-slate-900">{videoAvg}</strong>/100
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">Phỏng vấn Chat</span>
                <span className="text-xs font-extrabold text-emerald-600 tabular-nums">
                  {sessions.length ? Math.round((modeStats.chat.count / totalSessions) * 100) : 0}%
                </span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-black text-slate-900 tabular-nums">
                  {modeStats.chat.count} <span className="text-xs font-semibold text-slate-500">phiên</span>
                </span>
                <span className="text-xs font-bold text-slate-600 tabular-nums">
                  TB: <strong className="text-slate-900">{chatAvg}</strong>/100
                </span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
