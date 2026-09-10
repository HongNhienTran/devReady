import React from 'react';
import { Card } from '@/components/ui/Card';
import { AdminInterviewSession } from '@/types';
import { Award, Layers } from 'lucide-react';

interface InterviewAnalyticsChartProps {
  sessions: AdminInterviewSession[];
}

export const InterviewAnalyticsChart: React.FC<InterviewAnalyticsChartProps> = ({
  sessions,
}) => {
  // Score Spectrum calculation
  const spectrum = {
    excellent: 0, // >= 80
    good: 0,      // 65 - 79
    average: 0,   // 50 - 64
    needsWork: 0, // < 50
  };

  const positionCounts: Record<string, number> = {};

  sessions.forEach((s) => {
    // Score
    if (s.overallScore !== undefined && s.overallScore !== null) {
      if (s.overallScore >= 80) spectrum.excellent += 1;
      else if (s.overallScore >= 65) spectrum.good += 1;
      else if (s.overallScore >= 50) spectrum.average += 1;
      else spectrum.needsWork += 1;
    }

    // Position
    const pos = s.position || 'Khác';
    positionCounts[pos] = (positionCounts[pos] || 0) + 1;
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
    'bg-purple-600',
    'bg-amber-500',
    'bg-teal-600',
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* 1. Score Spectrum Breakdown */}
      <Card className="lg:col-span-6 p-5 bg-white border-slate-200/90 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-100">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Phân bố Phổ điểm Đánh giá AI
              </h3>
              <p className="text-xs text-slate-500">
                Tỷ lệ phân cấp năng lực ứng viên qua các vòng phỏng vấn
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
            {totalEvaluated} phiên có điểm
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
          {/* Excellent */}
          <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-100 text-center">
            <p className="text-[11px] font-bold text-emerald-800">Xuất sắc</p>
            <p className="text-xs text-slate-500">80 - 100 điểm</p>
            <p className="text-xl font-black text-emerald-700 mt-1">
              {spectrum.excellent}
              <span className="text-xs font-normal text-slate-500 block">
                ({Math.round((spectrum.excellent / totalEvaluated) * 100)}%)
              </span>
            </p>
          </div>

          {/* Good */}
          <div className="p-3 rounded-2xl bg-blue-50/70 border border-blue-100 text-center">
            <p className="text-[11px] font-bold text-blue-800">Đạt chuẩn</p>
            <p className="text-xs text-slate-500">65 - 79 điểm</p>
            <p className="text-xl font-black text-blue-700 mt-1">
              {spectrum.good}
              <span className="text-xs font-normal text-slate-500 block">
                ({Math.round((spectrum.good / totalEvaluated) * 100)}%)
              </span>
            </p>
          </div>

          {/* Average */}
          <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-100 text-center">
            <p className="text-[11px] font-bold text-amber-800">Trung bình</p>
            <p className="text-xs text-slate-500">50 - 64 điểm</p>
            <p className="text-xl font-black text-amber-700 mt-1">
              {spectrum.average}
              <span className="text-xs font-normal text-slate-500 block">
                ({Math.round((spectrum.average / totalEvaluated) * 100)}%)
              </span>
            </p>
          </div>

          {/* Needs Work */}
          <div className="p-3 rounded-2xl bg-rose-50/70 border border-rose-100 text-center">
            <p className="text-[11px] font-bold text-rose-800">Cần rèn luyện</p>
            <p className="text-xs text-slate-500">&lt; 50 điểm</p>
            <p className="text-xl font-black text-rose-700 mt-1">
              {spectrum.needsWork}
              <span className="text-xs font-normal text-slate-500 block">
                ({Math.round((spectrum.needsWork / totalEvaluated) * 100)}%)
              </span>
            </p>
          </div>
        </div>

        {/* Stacked spectrum bar */}
        <div className="w-full bg-slate-100 h-3 rounded-full flex overflow-hidden shadow-inner">
          <div
            className="bg-emerald-500 h-full"
            style={{ width: `${(spectrum.excellent / totalEvaluated) * 100}%` }}
            title={`Xuất sắc: ${spectrum.excellent}`}
          />
          <div
            className="bg-blue-500 h-full"
            style={{ width: `${(spectrum.good / totalEvaluated) * 100}%` }}
            title={`Đạt chuẩn: ${spectrum.good}`}
          />
          <div
            className="bg-amber-500 h-full"
            style={{ width: `${(spectrum.average / totalEvaluated) * 100}%` }}
            title={`Trung bình: ${spectrum.average}`}
          />
          <div
            className="bg-rose-500 h-full"
            style={{ width: `${(spectrum.needsWork / totalEvaluated) * 100}%` }}
            title={`Cần rèn luyện: ${spectrum.needsWork}`}
          />
        </div>
      </Card>

      {/* 2. Position Distribution */}
      <Card className="lg:col-span-6 p-5 bg-white border-slate-200/90 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Phân bố Phiên theo Vị trí Tuyển dụng
              </h3>
              <p className="text-xs text-slate-500">
                Các vai trò được ứng viên thực hành phỏng vấn nhiều nhất
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
            {sessions.length} phiên
          </span>
        </div>

        {/* Bar chart rows */}
        <div className="space-y-2.5 pt-1">
          {sortedPositions.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-4 text-center">Chưa có dữ liệu phiên</p>
          ) : (
            sortedPositions.slice(0, 5).map((pos, idx) => (
              <div key={pos.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 truncate max-w-[250px]">
                    {pos.name}
                  </span>
                  <span className="font-bold text-slate-900">
                    {pos.count} phiên{' '}
                    <span className="text-slate-400 font-normal">({pos.percentage}%)</span>
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${positionColors[idx % positionColors.length]}`}
                    style={{ width: `${Math.max(pos.percentage, 5)}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
};
