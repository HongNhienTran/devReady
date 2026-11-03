import React from 'react';
import { Search, ArrowLeft, RotateCcw, Mail } from 'lucide-react';
import { CandidateFilterSegment, CandidateMetrics } from '@/types/candidateManagement';

interface CandidateListFilterBarProps {
  metrics: CandidateMetrics;
  segment: CandidateFilterSegment;
  onSegmentChange: (segment: CandidateFilterSegment) => void;
  search: string;
  onSearchChange: (search: string) => void;
  positionFilter: string;
  onPositionChange: (pos: string) => void;
  onResetFilters: () => void;
  onBackToOverview: () => void;
  onSendReengageAll: () => void;
}

export const CandidateListFilterBar: React.FC<CandidateListFilterBarProps> = ({
  metrics,
  segment,
  onSegmentChange,
  search,
  onSearchChange,
  positionFilter,
  onPositionChange,
  onResetFilters,
  onBackToOverview,
  onSendReengageAll,
}) => {
  const segmentTabs = [
    { id: 'all' as CandidateFilterSegment, label: `Tất cả (${metrics.total})` },
    {
      id: 'activated' as CandidateFilterSegment,
      label: `Đã kích hoạt (${metrics.activated.length})`,
    },
    {
      id: 'active_7d' as CandidateFilterSegment,
      label: `Hoạt động 7N (${metrics.active7d.length})`,
    },
    {
      id: 'inactive_over_7d' as CandidateFilterSegment,
      label: `Chưa kích hoạt > 7N (${metrics.inactiveOver7d.length})`,
    },
  ];

  const hasActiveFilters = segment !== 'all' || positionFilter !== 'ALL' || search.trim() !== '';

  const pendingReengageCount = metrics.pendingReengage
    ? metrics.pendingReengage.length
    : metrics.inactiveOver7d.filter((c) => !c.reengagementSentAt).length;

  return (
    <div className="space-y-3.5">
      {/* Top Segment Tabs & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onBackToOverview}
            className="mr-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Tổng quan</span>
          </button>

          {segmentTabs.map((tab) => {
            const isActive = segment === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSegmentChange(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${isActive
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'bg-white border border-slate-200/90 text-slate-600 hover:bg-slate-50'
                  }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onSendReengageAll}
          disabled={pendingReengageCount === 0}
          className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs self-start sm:self-auto disabled:opacity-50"
        >
          <Mail className="w-3.5 h-3.5" />
          <span>
            {pendingReengageCount === 0
              ? 'Đã gửi kích cầu tất cả'
              : `Gửi email kích cầu (${pendingReengageCount})`}
          </span>
        </button>
      </div>

      {/* Search & Dropdown Filter Bar */}
      <div className="p-3.5 bg-white border border-slate-200/90 rounded-2xl shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm theo tên hoặc email ứng viên..."
            className="w-full h-9 pl-9 pr-3 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={positionFilter}
            onChange={(e) => onPositionChange(e.target.value)}
            className="h-9 px-3 rounded-xl border border-slate-200 text-xs font-semibold bg-white text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 cursor-pointer"
          >
            <option value="ALL">Tất cả vị trí</option>
            <option value="UNSET">Chưa thiết lập</option>
            <option value="BACKEND_DEVELOPER">Backend Developer</option>
            <option value="FRONTEND_DEVELOPER">Frontend Developer</option>
            <option value="FULLSTACK_DEVELOPER">Fullstack Developer</option>
            <option value="AI_ENGINEER">AI Engineer</option>
            <option value="DATA_ENGINEER">Data Engineer</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className=" p-2 border-2 bg-blue-600  border-blue-300  rounded-xl hover:bg-blue-700 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-white font-bold" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

