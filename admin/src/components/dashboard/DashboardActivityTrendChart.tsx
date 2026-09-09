import React, { useState, useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { DashboardStats } from '@/types';

interface DashboardActivityTrendChartProps {
  stats: DashboardStats | null;
}

export const DashboardActivityTrendChart: React.FC<DashboardActivityTrendChartProps> = ({
  stats,
}) => {
  const [trendRange, setTrendRange] = useState<'7D' | '30D' | '90D'>('7D');

  const trendData = useMemo(() => {
    if (trendRange === '7D') {
      return [
        { label: 'T2', interviews: 12, cvs: 18 },
        { label: 'T3', interviews: 19, cvs: 24 },
        { label: 'T4', interviews: 15, cvs: 22 },
        { label: 'T5', interviews: 26, cvs: 31 },
        { label: 'T6', interviews: 32, cvs: 38 },
        { label: 'T7', interviews: 28, cvs: 29 },
        { label: 'CN', interviews: 22, cvs: 25 },
      ];
    }
    if (trendRange === '30D') {
      return [
        { label: 'Tuần 1', interviews: 74, cvs: 98 },
        { label: 'Tuần 2', interviews: 92, cvs: 115 },
        { label: 'Tuần 3', interviews: 110, cvs: 142 },
        { label: 'Tuần 4', interviews: 135, cvs: 168 },
      ];
    }
    return [
      { label: 'Tháng 1', interviews: 240, cvs: 310 },
      { label: 'Tháng 2', interviews: 320, cvs: 410 },
      { label: 'Tháng 3', interviews: 450, cvs: 580 },
    ];
  }, [trendRange]);

  const maxTrendVal = Math.max(
    ...trendData.flatMap((d: { interviews: number; cvs: number }) => [d.interviews, d.cvs]),
    40
  );
  const chartHeight = 180;
  const chartWidth = 580;
  const stepX = chartWidth / (trendData.length - 1 || 1);

  const getPoints = (key: 'interviews' | 'cvs') => {
    return trendData.map((d: { interviews: number; cvs: number }, i: number) => {
      const x = i * stepX;
      const y = chartHeight - (d[key] / maxTrendVal) * (chartHeight - 30) - 15;
      return { x, y, val: d[key] };
    });
  };

  const interviewPoints = getPoints('interviews');
  const cvPoints = getPoints('cvs');

  const makePath = (points: { x: number; y: number }[]) => {
    return points.reduce((acc, p, i) => {
      if (i === 0) return `M ${p.x},${p.y}`;
      const prev = points[i - 1];
      const cx = (prev.x + p.x) / 2;
      return `${acc} C ${cx},${prev.y} ${cx},${p.y} ${p.x},${p.y}`;
    }, '');
  };

  const interviewLinePath = makePath(interviewPoints);
  const cvLinePath = makePath(cvPoints);

  const interviewAreaPath = `${interviewLinePath} L ${chartWidth},${chartHeight} L 0,${chartHeight} Z`;
  const cvAreaPath = `${cvLinePath} L ${chartWidth},${chartHeight} L 0,${chartHeight} Z`;

  return (
    <Card className="lg:col-span-8 p-5 bg-white border-slate-200/90 shadow-2xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Xu hướng Hoạt động Phỏng vấn & Đánh giá CV
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tần suất tham gia mock interview và phân tích hồ sơ
          </p>
        </div>

        {/* Time range selector */}
        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 border border-slate-200/80 shrink-0">
          {(['7D', '30D', '90D'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setTrendRange(r)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                trendRange === r
                  ? 'bg-white text-slate-900 shadow-2xs font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {r === '7D' ? '7 Ngày' : r === '30D' ? '30 Ngày' : 'Quý này'}
            </button>
          ))}
        </div>
      </div>

      {/* Chart Legend */}
      <div className="flex items-center gap-4 text-xs font-medium text-slate-600 pt-1">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
          <span>Phiên Phỏng vấn ({stats?.totalInterviews ?? 0})</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-400" />
          <span>Lượt phân tích CV ({stats?.totalCvEvaluations ?? 0})</span>
        </div>
      </div>

      {/* SVG Area Chart Container */}
      <div className="w-full overflow-x-auto pt-2">
        <div className="min-w-[540px] h-[180px]">
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            className="w-full h-full overflow-visible"
          >
            <defs>
              <linearGradient id="interviewGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563eb" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="cvGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#60a5fa" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Grid guidelines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
              const y = 15 + ratio * (chartHeight - 30);
              return (
                <line
                  key={idx}
                  x1="0"
                  y1={y}
                  x2={chartWidth}
                  y2={y}
                  stroke="#f1f5f9"
                  strokeDasharray="4 4"
                />
              );
            })}

            {/* Area fills */}
            <path d={cvAreaPath} fill="url(#cvGrad)" />
            <path d={interviewAreaPath} fill="url(#interviewGrad)" />

            {/* Lines */}
            <path
              d={cvLinePath}
              fill="none"
              stroke="#60a5fa"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d={interviewLinePath}
              fill="none"
              stroke="#2563eb"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Data Points */}
            {cvPoints.map((p: { x: number; y: number; val: number }, i: number) => (
              <circle
                key={`cv-${i}`}
                cx={p.x}
                cy={p.y}
                r="3"
                fill="#ffffff"
                stroke="#60a5fa"
                strokeWidth="2"
              />
            ))}

            {interviewPoints.map((p: { x: number; y: number; val: number }, i: number) => (
              <g key={`int-${i}`}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="3.5"
                  fill="#2563eb"
                  stroke="#ffffff"
                  strokeWidth="2"
                />
                <text
                  x={p.x}
                  y={p.y - 7}
                  textAnchor="middle"
                  className="text-[10px] font-bold fill-slate-700 font-sans"
                >
                  {p.val}
                </text>
              </g>
            ))}
          </svg>
        </div>

        {/* X-axis labels */}
        <div className="flex justify-between text-[11px] font-semibold text-slate-400 pt-2 border-t border-slate-100">
          {trendData.map((d: { label: string }, i: number) => (
            <span key={i}>{d.label}</span>
          ))}
        </div>
      </div>
    </Card>
  );
};
