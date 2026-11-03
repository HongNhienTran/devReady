import React from 'react';
import { Card } from '@/components/ui/Card';
import { CandidateFilterSegment, CandidateMetrics } from '@/types/candidateManagement';

interface CandidateKpiCardsProps {
  metrics: CandidateMetrics;
  onCardClick: (segment: CandidateFilterSegment) => void;
  onSendReengageAll: () => void;
}

export const CandidateKpiCards: React.FC<CandidateKpiCardsProps> = ({
  metrics,
  onCardClick,
  onSendReengageAll,
}) => {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* KPI 1: Tổng ứng viên / Tổng tài khoản */}
      <Card
        onClick={() => onCardClick('all')}
        className="p-5 bg-white border-2 border-slate-400 rounded-2xl shadow-2xs hover:border-black transition-all cursor-pointer flex flex-col justify-between"
      >
        <div>
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Tổng ứng viên
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-slate-900 tracking-tight leading-none">
              {metrics.total}
            </span>
            <span className="text-sm font-medium text-slate-400">
              / {metrics.totalAccounts} tài khoản
            </span>
          </div>
        </div>

      </Card>

      {/* KPI 2: Tỷ lệ kích hoạt hồ sơ */}
      <Card
        onClick={() => onCardClick('activated')}
        className="p-5 bg-white border-2 border-emerald-300 rounded-2xl shadow-2xs hover:border-emerald-500 transition-all cursor-pointer flex flex-col justify-between"
      >
        <div>
          <div className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">
            Tỷ lệ kích hoạt hồ sơ
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-600 tracking-tight leading-none">
              {metrics.activationRate}%
            </span>
            <span className="text-xs font-medium text-emerald-600">
              ({metrics.activated.length}/{metrics.total} có CV / PV)
            </span>
          </div>
        </div>
      </Card>

      {/* KPI 3: Ứng viên hoạt động 7 ngày qua */}
      <Card
        onClick={() => onCardClick('active_7d')}
        className="p-5 bg-white border-2 border-blue-200 rounded-2xl shadow-2xs hover:border-blue-500 transition-all cursor-pointer flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-500 uppercase tracking-wider">
              Hoạt động 7 ngày qua
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-blue-600 tracking-tight leading-none">
              {metrics.active7d.length}
            </span>
            <span className="text-xs font-semibold text-blue-600">
              ứng viên ({metrics.active7dRate}%)
            </span>
          </div>
        </div>
      </Card>

      {/* KPI 4: Chưa kích hoạt quá 7 ngày */}
      <Card className="p-5 bg-white border-2 border-amber-200 rounded-2xl shadow-2xs hover:border-amber-300 transition-all cursor-pointer flex flex-col justify-between"
        onClick={() => onCardClick('inactive_over_7d')}>
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-800 uppercase tracking-wider">
              Chưa kích hoạt &gt; 7 ngày
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-amber-600 tracking-tight leading-none">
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

