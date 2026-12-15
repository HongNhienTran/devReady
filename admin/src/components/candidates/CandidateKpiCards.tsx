import React from 'react';
import { Card } from '@/components/ui/Card';
import { CandidateFilterSegment, CandidateMetrics } from '@/types/candidateManagement';

interface CandidateKpiCardsProps {
  metrics: CandidateMetrics;
  onCardClick: (segment: CandidateFilterSegment) => void;
  onSendReengageAll?: () => void;
}

export const CandidateKpiCards: React.FC<CandidateKpiCardsProps> = ({
  metrics,
  onCardClick,
}) => {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* KPI 1: Tổng ứng viên / Tổng tài khoản */}
      <Card
        hoverEffect
        onClick={() => onCardClick('all')}
        className="p-4 min-h-[112px] cursor-pointer flex flex-col justify-between"
      >
        <div>
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Tổng ứng viên
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-slate-900 tracking-tight leading-none">
              {metrics.total}
            </span>
            <span className="text-xs font-medium text-slate-400">
              / {metrics.totalAccounts} tài khoản
            </span>
          </div>
        </div>
      </Card>

      {/* KPI 2: Tỷ lệ kích hoạt hồ sơ */}
      <Card
        hoverEffect
        onClick={() => onCardClick('activated')}
        className="p-4 min-h-[112px] cursor-pointer flex flex-col justify-between"
      >
        <div>
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Tỷ lệ kích hoạt hồ sơ
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-emerald-600 tracking-tight leading-none">
              {metrics.activationRate}%
            </span>
            <span className="text-xs font-medium text-slate-500">
              ({metrics.activated.length}/{metrics.total} có CV / PV)
            </span>
          </div>
        </div>
      </Card>

      {/* KPI 3: Ứng viên hoạt động 7 ngày qua */}
      <Card
        hoverEffect
        onClick={() => onCardClick('active_7d')}
        className="p-4 min-h-[112px] cursor-pointer flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Hoạt động 7 ngày qua
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-brand-600 tracking-tight leading-none">
              {metrics.active7d.length}
            </span>
            <span className="text-xs font-medium text-slate-500">
              ứng viên ({metrics.active7dRate}%)
            </span>
          </div>
        </div>
      </Card>

      {/* KPI 4: Chưa kích hoạt quá 7 ngày */}
      <Card
        hoverEffect
        onClick={() => onCardClick('inactive_over_7d')}
        className="p-4 min-h-[112px] cursor-pointer flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Chưa kích hoạt &gt; 7 ngày
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-amber-600 tracking-tight leading-none">
              {metrics.inactiveOver7d.length}
            </span>
            <span className="text-xs font-medium text-slate-500">
              ứng viên
            </span>
          </div>
        </div>
      </Card>
    </section>
  );
};

