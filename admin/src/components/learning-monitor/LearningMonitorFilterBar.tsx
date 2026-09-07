import React from 'react';
import { Search, RefreshCw, Download, FileSpreadsheet } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface LearningMonitorFilterBarProps {
  totalCandidates: number;
  onRefresh: () => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  streakFilter: string;
  onStreakChange: (val: string) => void;
  positionFilter: string;
  onPositionChange: (val: string) => void;
  onExportExcel: () => void;
  onExportCsv: () => void;
}

export const LearningMonitorFilterBar: React.FC<LearningMonitorFilterBarProps> = ({
  totalCandidates,
  onRefresh,
  searchQuery,
  onSearchChange,
  streakFilter,
  onStreakChange,
  positionFilter,
  onPositionChange,
  onExportExcel,
  onExportCsv,
}) => {
  return (
    <Card className="p-3.5 bg-white border-slate-200 shadow-xs">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1.5">
            🔥 Đang theo dõi: {totalCandidates} học viên
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="secondary"
            size="sm"
            onClick={onExportExcel}
            leftIcon={<FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />}
            className="border-slate-200 bg-white hover:bg-slate-50 text-slate-700 h-8 text-xs shadow-xs"
          >
            Xuất Excel
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={onExportCsv}
            leftIcon={<Download className="w-3.5 h-3.5 text-blue-600" />}
            className="border-slate-200 bg-white hover:bg-slate-50 text-slate-700 h-8 text-xs shadow-xs"
          >
            Xuất CSV
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={onRefresh}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            className="border-slate-200 bg-white hover:bg-slate-50 text-slate-700 h-8 text-xs shadow-xs"
          >
            Làm mới
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6">
          <Input
            placeholder="Tìm kiếm theo tên học viên, email..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            leftIcon={<Search className="w-4 h-4 text-slate-400" />}
            className="bg-white"
          />
        </div>

        <div className="md:col-span-3">
          <div className="relative">
            <select
              value={streakFilter}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onStreakChange(e.target.value)}
              aria-label="Lọc theo chuỗi ngày học streak"
              className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
            >
              <option value="ALL">Tất cả chuỗi học (Streak)</option>
              <option value="STREAK_7">Chuỗi xuất sắc (≥ 7 ngày 🔥)</option>
              <option value="STREAK_3">Chuỗi đều đặn (≥ 3 ngày 🔥)</option>
              <option value="STREAK_ACTIVE">Đang có chuỗi (≥ 1 ngày)</option>
              <option value="STREAK_BROKEN">Đứt chuỗi (0 ngày)</option>
            </select>
          </div>
        </div>

        <div className="md:col-span-3">
          <div className="relative">
            <select
              value={positionFilter}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onPositionChange(e.target.value)}
              aria-label="Lọc theo vị trí mục tiêu"
              className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
            >
              <option value="ALL">Tất cả vị trí kỹ thuật</option>
              <option value="BACKEND">Backend Developer</option>
              <option value="FRONTEND">Frontend Developer</option>
              <option value="FULLSTACK">Fullstack Developer</option>
              <option value="DEVOPS">DevOps Engineer</option>
              <option value="DATA">Data & AI Engineer</option>
            </select>
          </div>
        </div>
      </div>
    </Card>
  );
};
