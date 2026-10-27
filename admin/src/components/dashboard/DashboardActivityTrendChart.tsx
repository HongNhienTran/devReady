import React, { useState, useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { DashboardStats, TrendDataPoint } from '@/types';

interface DashboardActivityTrendChartProps {
  stats: DashboardStats | null;
}

export const DashboardActivityTrendChart: React.FC<DashboardActivityTrendChartProps> = ({
  stats,
}) => {
  const [trendRange, setTrendRange] = useState<'7D' | '30D' | '90D'>('7D');

  const trendData: TrendDataPoint[] = useMemo(() => {
    if (!stats) return [];
    if (trendRange === '7D') return stats.trend7d ?? [];
    if (trendRange === '30D') return stats.trend30d ?? [];
    return stats.trend90d ?? [];
  }, [stats, trendRange]);

  const periodInterviews = useMemo(() => {
    return trendData.reduce((acc, d) => acc + (d.interviews || 0), 0);
  }, [trendData]);

  const periodCvs = useMemo(() => {
    return trendData.reduce((acc, d) => acc + (d.cvs || 0), 0);
  }, [trendData]);

  const maxTrendVal = Math.max(
    ...trendData.flatMap((d) => [d.interviews, d.cvs]),
    10
  );

  const chartHeight = 180;
  const chartWidth = 580;
  const stepX = trendData.length > 1 ? chartWidth / (trendData.length - 1) : chartWidth;

  const getPoints = (key: 'interviews' | 'cvs') => {
    return trendData.map((d, i) => {
      const x = i * stepX;
      const val = d[key] || 0;
      const y = chartHeight - (val / maxTrendVal) * (chartHeight - 35) - 15;
      return { x, y, val };
    });
  };

  const interviewPoints = getPoints('interviews');
  const cvPoints = getPoints('cvs');

  const makePath = (points: { x: number; y: number }[]) => {
    if (points.length === 0) return '';
    return points.reduce((acc, p, i) => {
      if (i === 0) return `M ${p.x},${p.y}`;
      const prev = points[i - 1];
      const cx = (prev.x + p.x) / 2;
      return `${acc} C ${cx},${prev.y} ${cx},${p.y} ${p.x},${p.y}`;
    }, '');
  };

  const interviewLinePath = makePath(interviewPoints);
  const cvLinePath = makePath(cvPoints);

  const interviewAreaPath = interviewLinePath
    ? `${interviewLinePath} L ${chartWidth},${chartHeight} L 0,${chartHeight} Z`
    : '';
  const cvAreaPath = cvLinePath
    ? `${cvLinePath} L ${chartWidth},${chartHeight} L 0,${chartHeight} Z`
    : '';

  // Filter X-axis labels to avoid crowding on 30D / 90D
  const displayLabels = useMemo(() => {
    if (trendRange === '7D') {
      return trendData.map((d, i) => ({ label: d.label, show: true, index: i }));
    }
    if (trendRange === '30D') {
      return trendData.map((d, i) => ({ label: d.label, show: i % 5 === 0 || i === trendData.length - 1, index: i }));
    }
    return trendData.map((d, i) => ({ label: d.label, show: i % 15 === 0 || i === trendData.length - 1, index: i }));
  }, [trendData, trendRange]);

  return (
    <Card className="lg:col-span-8 p-5 bg-white border-slate-200/90 shadow-2xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Xu hướng Hoạt động Phỏng vấn & Đánh giá CV
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Dữ liệu thực tế ghi nhận theo mốc thời gian hoạt động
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
              {r === '7D' ? '7 Ngày qua' : r === '30D' ? '30 Ngày qua' : 'Quý này (90N)'}
            </button>
          ))}
        </div>
      </div>

      {/* Chart Legend & Period Totals */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-medium pt-1">
        <div className="flex items-center gap-4 text-slate-600">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
            <span>
              Phỏng vấn hoàn tất: <strong className="text-slate-900 font-bold">{periodInterviews}</strong> phiên
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-400" />
            <span>
              Phân tích CV ATS: <strong className="text-slate-900 font-bold">{periodCvs}</strong> lượt
            </span>
          </div>
        </div>
        <span className="text-[11px] text-slate-400 font-normal">
          Khoảng thời gian: {trendData.length > 0 ? `${trendData[0].date} → ${trendData[trendData.length - 1].date}` : 'Chưa có'}
        </span>
      </div>

      {/* Empty State */}
      {trendData.length === 0 ? (
        <div className="h-[200px] flex items-center justify-center text-xs text-slate-400">
          Chưa ghi nhận dữ liệu hoạt động trong khoảng thời gian này.
        </div>
      ) : (
        /* SVG Area Chart Container */
        <div className="w-full overflow-x-auto pt-2">
          <div className="min-w-[540px] h-[180px]">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="w-full h-full overflow-visible"
            >
              <defs>
                <linearGradient id="interviewGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="cvGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#60a5fa" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid guidelines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                const y = 15 + ratio * (chartHeight - 35);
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
              {cvAreaPath && <path d={cvAreaPath} fill="url(#cvGrad)" />}
              {interviewAreaPath && <path d={interviewAreaPath} fill="url(#interviewGrad)" />}

              {/* Lines */}
              {cvLinePath && (
                <path
                  d={cvLinePath}
                  fill="none"
                  stroke="#60a5fa"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              )}
              {interviewLinePath && (
                <path
                  d={interviewLinePath}
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              )}

              {/* Data Points (Render dots when dataset <= 14 points or if value > 0) */}
              {cvPoints.map((p, i) => (
                (trendRange === '7D' || p.val > 0) && (
                  <circle
                    key={`cv-${i}`}
                    cx={p.x}
                    cy={p.y}
                    r={trendRange === '7D' ? 3 : 2}
                    fill="#ffffff"
                    stroke="#60a5fa"
                    strokeWidth="2"
                  />
                )
              ))}

              {interviewPoints.map((p, i) => (
                (trendRange === '7D' || p.val > 0) && (
                  <g key={`int-${i}`}>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={trendRange === '7D' ? 3.5 : 2.5}
                      fill="#2563eb"
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    {trendRange === '7D' && (
                      <text
                        x={p.x}
                        y={p.y - 7}
                        textAnchor="middle"
                        className="text-[10px] font-bold fill-slate-700 font-sans"
                      >
                        {p.val}
                      </text>
                    )}
                  </g>
                )
              ))}
            </svg>
          </div>

          {/* X-axis labels */}
          <div className="flex justify-between text-[11px] font-semibold text-slate-400 pt-2 border-t border-slate-100">
            {displayLabels.filter(d => d.show).map((d) => (
              <span key={d.index}>{d.label}</span>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};
