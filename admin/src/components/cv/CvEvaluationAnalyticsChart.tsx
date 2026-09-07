import React from 'react';
import { Card } from '@/components/ui/Card';
import { AdminCvEvaluationItem } from '@/types';
import { Award, Layers } from 'lucide-react';

interface CvEvaluationAnalyticsChartProps {
  evaluations: AdminCvEvaluationItem[];
}

export const CvEvaluationAnalyticsChart: React.FC<CvEvaluationAnalyticsChartProps> = ({
  evaluations,
}) => {
  // Score Spectrum calculation
  const scoreSpectrum = {
    topTier: 0,   // >= 80
    qualified: 0, // 65 - 79
    average: 0,   // 50 - 64
    poor: 0,      // < 50
  };

  const positionMap: Record<string, number> = {};
  let totalTechMatch = 0;
  let countTechMatch = 0;

  evaluations.forEach((item) => {
    const s = item.score ?? 0;
    if (s >= 80) scoreSpectrum.topTier += 1;
    else if (s >= 65) scoreSpectrum.qualified += 1;
    else if (s >= 50) scoreSpectrum.average += 1;
    else scoreSpectrum.poor += 1;

    const pos = item.targetPosition || 'Chưa phân loại';
    positionMap[pos] = (positionMap[pos] || 0) + 1;

    if (item.techMatchPercentage !== undefined && item.techMatchPercentage !== null) {
      totalTechMatch += item.techMatchPercentage;
      countTechMatch += 1;
    }
  });

  const total = evaluations.length || 1;
  const avgTechMatch = countTechMatch ? Math.round(totalTechMatch / countTechMatch) : 0;

  const sortedPositions = Object.entries(positionMap)
    .map(([name, count]) => ({
      name,
      count,
      percentage: Math.round((count / total) * 100),
    }))
    .sort((a, b) => b.count - a.count);

  const colors = ['bg-blue-600', 'bg-emerald-600', 'bg-indigo-600', 'bg-purple-600', 'bg-amber-500'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* 1. ATS Score Spectrum */}
      <Card className="lg:col-span-6 p-5 bg-white border-slate-200/90 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-100">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Phổ điểm Đánh giá Hồ sơ ATS
              </h3>
              <p className="text-xs text-slate-500">
                Chất lượng và mức độ tương thích ATS của các bản CV
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
            {evaluations.length} lượt chấm
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
          <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-100 text-center">
            <p className="text-[11px] font-bold text-emerald-800">Xuất sắc</p>
            <p className="text-xs text-slate-500">&ge; 80 điểm</p>
            <p className="text-xl font-black text-emerald-700 mt-1">
              {scoreSpectrum.topTier}
              <span className="text-xs font-normal text-slate-500 block">
                ({Math.round((scoreSpectrum.topTier / total) * 100)}%)
              </span>
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-blue-50/70 border border-blue-100 text-center">
            <p className="text-[11px] font-bold text-blue-800">Đạt chuẩn</p>
            <p className="text-xs text-slate-500">65 - 79 điểm</p>
            <p className="text-xl font-black text-blue-700 mt-1">
              {scoreSpectrum.qualified}
              <span className="text-xs font-normal text-slate-500 block">
                ({Math.round((scoreSpectrum.qualified / total) * 100)}%)
              </span>
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-100 text-center">
            <p className="text-[11px] font-bold text-amber-800">Trung bình</p>
            <p className="text-xs text-slate-500">50 - 64 điểm</p>
            <p className="text-xl font-black text-amber-700 mt-1">
              {scoreSpectrum.average}
              <span className="text-xs font-normal text-slate-500 block">
                ({Math.round((scoreSpectrum.average / total) * 100)}%)
              </span>
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-rose-50/70 border border-rose-100 text-center">
            <p className="text-[11px] font-bold text-rose-800">Chưa đạt</p>
            <p className="text-xs text-slate-500">&lt; 50 điểm</p>
            <p className="text-xl font-black text-rose-700 mt-1">
              {scoreSpectrum.poor}
              <span className="text-xs font-normal text-slate-500 block">
                ({Math.round((scoreSpectrum.poor / total) * 100)}%)
              </span>
            </p>
          </div>
        </div>

        {/* Stacked spectrum bar */}
        <div className="w-full bg-slate-100 h-3 rounded-full flex overflow-hidden shadow-inner">
          <div
            className="bg-emerald-500 h-full"
            style={{ width: `${(scoreSpectrum.topTier / total) * 100}%` }}
            title={`Xuất sắc: ${scoreSpectrum.topTier}`}
          />
          <div
            className="bg-blue-500 h-full"
            style={{ width: `${(scoreSpectrum.qualified / total) * 100}%` }}
            title={`Đạt chuẩn: ${scoreSpectrum.qualified}`}
          />
          <div
            className="bg-amber-500 h-full"
            style={{ width: `${(scoreSpectrum.average / total) * 100}%` }}
            title={`Trung bình: ${scoreSpectrum.average}`}
          />
          <div
            className="bg-rose-500 h-full"
            style={{ width: `${(scoreSpectrum.poor / total) * 100}%` }}
            title={`Chưa đạt: ${scoreSpectrum.poor}`}
          />
        </div>
      </Card>

      {/* 2. Target Position Breakdown */}
      <Card className="lg:col-span-6 p-5 bg-white border-slate-200/90 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Phân bố Hồ sơ theo Vị trí Mục tiêu
              </h3>
              <p className="text-xs text-slate-500">
                Độ tương thích Tech Stack trung bình: <strong className="text-emerald-600">{avgTechMatch}%</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Positions Progress Bars */}
        <div className="space-y-2.5 pt-1">
          {sortedPositions.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-4 text-center">Chưa có dữ liệu vị trí</p>
          ) : (
            sortedPositions.slice(0, 5).map((pos, idx) => (
              <div key={pos.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 truncate max-w-[250px]">
                    {pos.name}
                  </span>
                  <span className="font-bold text-slate-900">
                    {pos.count} hồ sơ{' '}
                    <span className="text-slate-400 font-normal">({pos.percentage}%)</span>
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${colors[idx % colors.length]}`}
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
