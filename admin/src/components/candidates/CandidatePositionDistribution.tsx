import React from 'react';
import { Card } from '@/components/ui/Card';
import { CandidateMetrics } from '@/types/candidateManagement';

interface CandidatePositionDistributionProps {
  metrics: CandidateMetrics;
  onSelectPosition: (pos: string) => void;
  onViewAll: () => void;
}

export const CandidatePositionDistribution: React.FC<CandidatePositionDistributionProps> = ({
  metrics,
  onSelectPosition,
  onViewAll,
}) => {
  const unsetPct = metrics.total > 0 ? Math.round((metrics.unsetCount * 100) / metrics.total) : 0;
  const backendPct = metrics.total > 0 ? Math.round((metrics.backendCount * 100) / metrics.total) : 0;

  return (
    <Card className="lg:col-span-7 p-5 bg-white border border-slate-200/90 rounded-2xl shadow-2xs flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-bold text-slate-900 tracking-tight">
              Phân bố theo Vị trí Mục tiêu
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Bấm vào từng vị trí để lọc nhanh bên màn hình Danh sách
            </p>
          </div>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
            {metrics.total} hồ sơ
          </span>
        </div>

        {/* List of positions */}
        <div className="mt-4 space-y-3.5">
          {/* Nhóm 1: Chưa thiết lập */}
          <div
            onClick={() => onSelectPosition('UNSET')}
            className="p-3.5 rounded-xl border border-slate-100 hover:border-slate-300 bg-slate-50/70 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800 group-hover:text-blue-600 transition-colors">
                Chưa thiết lập mục tiêu
              </span>
              <span className="font-bold text-slate-900">
                {metrics.unsetCount} ứng viên ({unsetPct}%)
              </span>
            </div>
            <div className="mt-2 w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-slate-700 rounded-full transition-all duration-300"
                style={{ width: `${unsetPct}%` }}
              />
            </div>
          </div>

          {/* Nhóm 2: BACKEND_DEVELOPER */}
          <div
            onClick={() => onSelectPosition('BACKEND_DEVELOPER')}
            className="p-3.5 rounded-xl border border-slate-100 hover:border-slate-300 bg-slate-50/70 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800 group-hover:text-blue-600 transition-colors">
                Backend Developer
              </span>
              <span className="font-bold text-slate-900">
                {metrics.backendCount} ứng viên ({backendPct}%)
              </span>
            </div>
            <div className="mt-2 w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-300"
                style={{ width: `${backendPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
        <span className="text-slate-500">
          Cần xem chi tiết hoặc khóa/mở khóa tài khoản?
        </span>
        <button
          type="button"
          onClick={onViewAll}
          className="font-bold text-blue-600 hover:underline cursor-pointer"
        >
          Mở màn hình Danh sách ứng viên →
        </button>
      </div>
    </Card>
  );
};

