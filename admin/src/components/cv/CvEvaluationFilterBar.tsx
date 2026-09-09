import React from 'react';
import { Search, RefreshCw, FileText, Download, FileSpreadsheet } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface CvEvaluationFilterBarProps {
  totalElements: number;
  onRefresh: () => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  positionFilter: string;
  onPositionChange: (val: string) => void;
  levelFilter: string;
  onLevelChange: (val: string) => void;
  onExportExcel: () => void;
  onExportCsv: () => void;
}

export const CvEvaluationFilterBar: React.FC<CvEvaluationFilterBarProps> = ({
  totalElements,
  onRefresh,
  searchQuery,
  onSearchChange,
  positionFilter,
  onPositionChange,
  levelFilter,
  onLevelChange,
  onExportExcel,
  onExportCsv,
}) => {
  return (
    <Card className="p-4 bg-white border-slate-200 shadow-xs">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Danh sách lượt chấm CV ATS</h3>
            <p className="text-xs text-slate-500">
              Tổng cộng: <strong className="text-blue-600 font-semibold">{totalElements}</strong> kết quả phân tích
            </p>
          </div>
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

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-slate-100">
        {/* Search Input */}
        <div className="md:col-span-6">
          <Input
            placeholder="Tìm kiếm theo tên ứng viên, email, tên file CV, vị trí..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            leftIcon={<Search className="w-4 h-4 text-slate-400" />}
            className="bg-white"
          />
        </div>

        {/* Position Filter */}
        <div className="md:col-span-3">
          <div className="relative">
            <select
              value={positionFilter}
              onChange={(e) => onPositionChange(e.target.value)}
              aria-label="Lọc theo vị trí ứng tuyển"
              className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
            >
              <option value="ALL">Tất cả vị trí</option>
              <option value="FRONTEND">Frontend Developer</option>
              <option value="BACKEND">Backend Developer</option>
              <option value="FULLSTACK">Fullstack Developer</option>
              <option value="MOBILE">Mobile Developer</option>
              <option value="DEVOPS">DevOps Engineer</option>
              <option value="DATA">Data Engineer / AI</option>
              <option value="QA">QA / Tester</option>
            </select>
          </div>
        </div>

        {/* Level Filter */}
        <div className="md:col-span-3">
          <div className="relative">
            <select
              value={levelFilter}
              onChange={(e) => onLevelChange(e.target.value)}
              aria-label="Lọc theo cấp bậc"
              className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
            >
              <option value="ALL">Tất cả cấp bậc</option>
              <option value="INTERN">Intern</option>
              <option value="FRESHER">Fresher</option>
              <option value="JUNIOR">Junior</option>
              <option value="MIDDLE">Middle</option>
              <option value="SENIOR">Senior</option>
            </select>
          </div>
        </div>
      </div>
    </Card>
  );
};
