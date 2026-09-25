import React from 'react';
import { Search, RefreshCw, Download, FileSpreadsheet } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface CandidateFilterBarProps {
  totalElements: number;
  onRefresh: () => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  statusFilter: string;
  onStatusChange: (val: string) => void;
  careerFilter: string;
  onCareerChange: (val: string) => void;
  onExportExcel: () => void;
  onExportCsv: () => void;
}

export const CandidateFilterBar: React.FC<CandidateFilterBarProps> = ({
  totalElements,
  onRefresh,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  careerFilter,
  onCareerChange,
  onExportExcel,
  onExportCsv,
}) => {
  return (
    <Card className="p-3.5 bg-white border-slate-200 shadow-xs">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100">
            Tổng cộng: {totalElements} ứng viên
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
            placeholder="Tìm kiếm theo họ tên, email..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            leftIcon={<Search className="w-4 h-4 text-slate-400" />}
            className="bg-white"
          />
        </div>

        <div className="md:col-span-3">
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onStatusChange(e.target.value)}
              aria-label="Lọc theo trạng thái tài khoản"
              className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="ACTIVE">Hoạt động (Active)</option>
              <option value="LOCKED">Bị khóa (Locked)</option>
            </select>
          </div>
        </div>

        <div className="md:col-span-3">
          <div className="relative">
            <select
              value={careerFilter}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onCareerChange(e.target.value)}
              aria-label="Lọc theo vị trí mục tiêu"
              className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
            >
              <option value="ALL">Tất cả vị trí</option>
              <option value="BACKEND_DEVELOPER">Backend Developer</option>
              <option value="FRONTEND_DEVELOPER">Frontend Developer</option>
              <option value="FULLSTACK_DEVELOPER">Fullstack Developer</option>
              <option value="MOBILE_DEVELOPER">Mobile Developer</option>
              <option value="AI_ENGINEER">AI Engineer</option>
              <option value="DATA_ENGINEER">Data Engineer</option>
              <option value="DEVOPS_ENGINEER">DevOps Engineer</option>
              <option value="QA_AUTOMATION">QA Automation</option>
            </select>
          </div>
        </div>
      </div>
    </Card>
  );
};
