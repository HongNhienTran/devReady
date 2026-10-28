import React from 'react';
import { Card } from '@/components/ui/Card';
import { DashboardStats } from '@/types';

interface DashboardScoreSpectrumChartProps {
  stats: DashboardStats | null;
}

export const DashboardScoreSpectrumChart: React.FC<DashboardScoreSpectrumChartProps> = ({
  stats,
}) => {
  const scoreTiers = stats?.scoreDistribution ?? [
    { tierKey: 'EXCELLENT', label: 'Xuất sắc (85 - 100)', range: '85 - 100', count: 0, percentage: 0, color: 'bg-blue-600' },
    { tierKey: 'GOOD', label: 'Khá tốt (70 - 84)', range: '70 - 84', count: 0, percentage: 0, color: 'bg-blue-400' },
    { tierKey: 'AVERAGE', label: 'Đạt chuẩn (50 - 69)', range: '50 - 69', count: 0, percentage: 0, color: 'bg-slate-400' },
    { tierKey: 'POOR', label: 'Cần cải thiện (< 50)', range: '< 50', count: 0, percentage: 0, color: 'bg-rose-500' },
  ];

  const totalAssessed = stats?.totalAssessedSessions ?? 0;

  return (
    <Card className="lg:col-span-4 p-5 bg-white border-slate-200/90 shadow-2xs flex flex-col justify-between space-y-4">
      <div>
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-sm font-bold text-slate-900">
            Phổ Điểm Đánh giá Phiên
          </h2>
          <span className="text-xs font-semibold text-slate-500">
            Điểm TB: <strong className="text-slate-900 font-bold">{totalAssessed > 0 ? stats?.averageScore.toFixed(1) : '0.0'}</strong> / 100
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-1.5 mb-4">
          Phân bổ kết quả trên {totalAssessed} phiên hoàn tất có điểm
        </p>

        {/* Empty State */}
        {totalAssessed === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            Chưa có phiên phỏng vấn nào hoàn tất đánh giá có điểm số.
          </div>
        ) : (
          /* Score Distribution Stacked Bar */
          <div className="space-y-3.5">
            {scoreTiers.map((tier, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="flex items-center gap-2 text-slate-700">
                    <span className={`w-2 h-2 rounded-full ${tier.color}`} />
                    {tier.label}
                  </span>
                  <span className="text-slate-900 font-bold">
                    {tier.count} phiên ({tier.percentage.toFixed(1)}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full ${tier.color} rounded-full transition-all duration-500`}
                    style={{ width: `${Math.min(tier.percentage, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between">
        <span>Tổng mẫu đánh giá: <strong>{totalAssessed}</strong> phiên</span>
        <span className="text-[11px] text-slate-400">Thang điểm 0 - 100</span>
      </div>
    </Card>
  );
};
