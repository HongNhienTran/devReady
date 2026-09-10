import React from 'react';
import { Card } from '@/components/ui/Card';
import { DashboardStats } from '@/types';

interface DashboardScoreSpectrumChartProps {
  stats: DashboardStats | null;
}

export const DashboardScoreSpectrumChart: React.FC<DashboardScoreSpectrumChartProps> = ({
  stats,
}) => {
  const scoreTiers = [
    { label: 'Xuất sắc (85 - 100)', count: 28, pct: 32, color: 'bg-blue-600' },
    { label: 'Khá tốt (70 - 84)', count: 36, pct: 41, color: 'bg-blue-400' },
    { label: 'Đạt chuẩn (50 - 69)', count: 18, pct: 21, color: 'bg-slate-400' },
    { label: 'Cần cải thiện (< 50)', count: 5, pct: 6, color: 'bg-rose-500' },
  ];

  return (
    <Card className="lg:col-span-4 p-5 bg-white border-slate-200/90 shadow-2xs flex flex-col justify-between space-y-4">
      <div>
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-sm font-bold text-slate-900">
            Phổ Điểm Đánh giá
          </h2>
          <span className="text-xs font-semibold text-slate-500">
            Điểm TB: <strong className="text-slate-900 font-bold">{stats?.averageScore.toFixed(1) ?? '0.0'}</strong>
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-1.5 mb-4">
          Tỷ lệ ứng viên theo các thang điểm chuẩn phỏng vấn
        </p>

        {/* Score Distribution Stacked Bar */}
        <div className="space-y-3.5">
          {scoreTiers.map((tier, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="flex items-center gap-2 text-slate-700">
                  <span className={`w-2 h-2 rounded-full ${tier.color}`} />
                  {tier.label}
                </span>
                <span className="text-slate-900 font-bold">
                  {tier.count} ứng viên ({tier.pct}%)
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full ${tier.color} rounded-full transition-all duration-500`}
                  style={{ width: `${tier.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 text-xs text-slate-500">
        Dữ liệu tổng hợp từ các phiên phỏng vấn đã hoàn tất chấm điểm
      </div>
    </Card>
  );
};
