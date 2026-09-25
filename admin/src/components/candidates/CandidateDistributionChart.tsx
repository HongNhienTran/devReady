import React from 'react';
import { Card } from '@/components/ui/Card';
import { CandidateItem } from '@/types';
import { Briefcase, TrendingUp } from 'lucide-react';

interface CandidateDistributionChartProps {
  candidates: CandidateItem[];
}

export const CandidateDistributionChart: React.FC<CandidateDistributionChartProps> = ({
  candidates,
}) => {
  // Aggregate position distribution
  const positionCounts: Record<string, number> = {};
  const statusCounts = { ACTIVE: 0, LOCKED: 0, INACTIVE: 0 };

  candidates.forEach((c) => {
    const position = c.positionGoal || 'Chưa thiết lập';
    positionCounts[position] = (positionCounts[position] || 0) + 1;

    if (c.status === 'ACTIVE') statusCounts.ACTIVE += 1;
    else if (c.status === 'LOCKED') statusCounts.LOCKED += 1;
    else statusCounts.INACTIVE += 1;
  });

  const total = candidates.length || 1;

  // Format position list sorted descending
  const sortedCareers = Object.entries(positionCounts)
    .map(([name, count]) => ({
      name,
      count,
      percentage: Math.round((count / total) * 100),
    }))
    .sort((a, b) => b.count - a.count);

  const careerColors = [
    'bg-blue-600 text-blue-600',
    'bg-emerald-600 text-emerald-600',
    'bg-purple-600 text-purple-600',
    'bg-amber-500 text-amber-500',
    'bg-indigo-600 text-indigo-600',
    'bg-rose-500 text-rose-500',
    'bg-teal-600 text-teal-600',
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Position Goal Distribution */}
      <Card className="lg:col-span-8 p-5 bg-white border-slate-200/90 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <Briefcase className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Phân bố Ứng viên theo Vị trí Mục tiêu (Target Position)
              </h3>
              <p className="text-xs text-slate-500">
                Tỷ lệ phân bố mục tiêu vị trí chuyên môn của ứng viên
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
            {candidates.length} hồ sơ mẫu
          </span>
        </div>

        {/* Bar chart rows */}
        <div className="space-y-3 pt-1">
          {sortedCareers.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-4 text-center">Chưa có dữ liệu phân bố</p>
          ) : (
            sortedCareers.slice(0, 6).map((item, idx) => {
              const colorClass = careerColors[idx % careerColors.length];
              return (
                <div key={item.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 truncate max-w-[300px]">
                      {item.name}
                    </span>
                    <span className="font-bold text-slate-900">
                      {item.count} ứng viên{' '}
                      <span className="text-slate-400 font-normal">({item.percentage}%)</span>
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${colorClass.split(' ')[0]}`}
                      style={{ width: `${Math.max(item.percentage, 4)}%` }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </Card>

      {/* Account Status & Engagement Overview */}
      <Card className="lg:col-span-4 p-5 bg-white border-slate-200/90 shadow-2xs flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600 border border-purple-100">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Tình trạng tài khoản</h3>
              <p className="text-xs text-slate-500">Mức độ kích hoạt và sử dụng</p>
            </div>
          </div>
        </div>

        {/* Donut style representation */}
        <div className="space-y-3 my-auto py-2">
          <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="text-xs font-semibold text-slate-800">Đang hoạt động (Active)</span>
            </div>
            <span className="text-xs font-bold text-emerald-700">
              {statusCounts.ACTIVE} ({Math.round((statusCounts.ACTIVE / total) * 100)}%)
            </span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-rose-50/60 border border-rose-100">
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-full bg-rose-500" />
              <span className="text-xs font-semibold text-slate-800">Đang bị khóa (Locked)</span>
            </div>
            <span className="text-xs font-bold text-rose-700">
              {statusCounts.LOCKED} ({Math.round((statusCounts.LOCKED / total) * 100)}%)
            </span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-full bg-slate-400" />
              <span className="text-xs font-semibold text-slate-800">Chưa kích hoạt / Khác</span>
            </div>
            <span className="text-xs font-bold text-slate-700">
              {statusCounts.INACTIVE} ({Math.round((statusCounts.INACTIVE / total) * 100)}%)
            </span>
          </div>
        </div>

        <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-100 text-[11px] text-blue-700 font-medium">
          💡 Ứng viên có trạng thái hoạt động có thể tham gia mock interview và phân tích CV ATS trực tiếp.
        </div>
      </Card>
    </div>
  );
};
