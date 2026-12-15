import React, { useState, useMemo, useEffect } from 'react';
import {
  Plus,
  Search,
  Eye,
  Trash2,
  CheckCircle2,
  EyeOff,
  Briefcase,
  Loader2,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { AdminPagination } from '@/components/ui/AdminPagination';
import { useResponsivePageSize } from '@/hooks/useResponsivePageSize';
import { AdminSampleJd } from '@/types';

export const SAMPLE_JD_POSITIONS: { value: string; label: string }[] = [
  { value: 'FRONTEND_DEVELOPER', label: 'Frontend Developer' },
  { value: 'BACKEND_DEVELOPER', label: 'Backend Developer' },
  { value: 'FULLSTACK_DEVELOPER', label: 'Fullstack Developer' },
  { value: 'MOBILE_DEVELOPER', label: 'Mobile Developer' },
  { value: 'DEVOPS_ENGINEER', label: 'DevOps Engineer' },
  { value: 'DATA_ENGINEER', label: 'Data Engineer' },
  { value: 'AI_ENGINEER', label: 'AI Engineer' },
  { value: 'QA_AUTOMATION', label: 'QA Automation' },
];

export const getPositionLabel = (pos: string): string => {
  return SAMPLE_JD_POSITIONS.find((p) => p.value === pos)?.label || pos;
};

export const getLevelLabel = (level: string): string => {
  switch ((level || 'ALL').toUpperCase()) {
    case 'ALL':
      return 'Intern & Fresher';
    case 'INTERN':
      return 'Intern';
    case 'FRESHER':
      return 'Fresher';
    default:
      return level;
  }
};

interface JobDescriptionsTabProps {
  jds: AdminSampleJd[];
  isLoading?: boolean;
  togglingId?: string | null;
  initialPosition?: string;
  onAddNew: () => void;
  onEdit: (jd: AdminSampleJd) => void;
  onToggleActive: (id: string) => void;
  onDelete: (id: string) => void;
}

export const JobDescriptionsTab: React.FC<JobDescriptionsTabProps> = ({
  jds,
  isLoading = false,
  togglingId = null,
  initialPosition,
  onAddNew,
  onEdit,
  onToggleActive,
  onDelete,
}) => {
  const [search, setSearch] = useState('');
  const [positionFilter, setPositionFilter] = useState(initialPosition || 'ALL');

  React.useEffect(() => {
    if (initialPosition) {
      setPositionFilter(initialPosition);
    }
  }, [initialPosition]);
  const [levelFilter, setLevelFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = useResponsivePageSize({ rowHeight: 68, reservedHeight: 420, min: 4, max: 12 });

  const filteredJds = jds.filter((j) => {
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchTitle = j.title.toLowerCase().includes(q);
      const matchContent = j.content.toLowerCase().includes(q);
      const matchSkills =
        (j.coreSkills || []).some((s) => s.toLowerCase().includes(q)) ||
        (j.bonusSkills || []).some((s) => s.toLowerCase().includes(q));
      if (!matchTitle && !matchContent && !matchSkills) return false;
    }
    if (positionFilter !== 'ALL' && j.position !== positionFilter) return false;
    if (levelFilter !== 'ALL' && j.level !== levelFilter) return false;
    if (statusFilter === 'ACTIVE' && !j.isActive) return false;
    if (statusFilter === 'INACTIVE' && j.isActive) return false;
    return true;
  });

  useEffect(() => {
    setCurrentPage(0);
  }, [search, positionFilter, levelFilter, statusFilter, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredJds.length / pageSize));
  const safePage = Math.min(currentPage, totalPages - 1);
  const pagedJds = useMemo(() => {
    const start = safePage * pageSize;
    return filteredJds.slice(start, start + pageSize);
  }, [filteredJds, safePage, pageSize]);

  const getLevelBadgeClass = (level: string) => {
    switch ((level || 'ALL').toUpperCase()) {
      case 'INTERN':
        return 'bg-teal-50 text-teal-700 border-teal-200';
      case 'FRESHER':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'ALL':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const formatDate = (iso?: string) => {
    if (!iso) return 'Vừa xong';
    try {
      return new Date(iso).toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="space-y-4">
      {/* Cảnh báo lọc vị trí từ Action Center */}
      {positionFilter !== 'ALL' && initialPosition === positionFilter && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs flex items-center justify-between gap-2">
          <span>
            Đang lọc JD mẫu cho vị trí: <strong className="font-semibold">{getPositionLabel(positionFilter)}</strong> (theo cảnh báo ATS)
          </span>
          <button
            type="button"
            onClick={() => setPositionFilter('ALL')}
            className="text-amber-700 underline font-semibold hover:text-amber-900 cursor-pointer"
          >
            Xem tất cả
          </button>
        </div>
      )}

      {/* Filter and Actions Bar */}
      <Card className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-2xs">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <div className="flex flex-1 flex-col sm:flex-row flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="w-full sm:w-72">
              <Input
                placeholder="Tìm tiêu đề, kỹ năng, nội dung JD..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search className="w-4 h-4 text-slate-400" />}
                className="bg-white"
              />
            </div>

            {/* Position Filter */}
            <div className="w-full sm:w-48">
              <select
                value={positionFilter}
                onChange={(e) => setPositionFilter(e.target.value)}
                aria-label="Lọc theo vị trí ứng tuyển"
                className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
              >
                <option value="ALL">Tất cả vị trí (8)</option>
                {SAMPLE_JD_POSITIONS.map((pos) => (
                  <option key={pos.value} value={pos.value}>
                    {pos.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Level Filter */}
            <div className="w-full sm:w-44">
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                aria-label="Lọc theo cấp bậc"
                className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
              >
                <option value="ALL">Mọi cấp độ lọc</option>
                <option value="INTERN">Chỉ Intern</option>
                <option value="FRESHER">Chỉ Fresher</option>
              </select>
            </div>

            {/* Status Filter */}
            <div className="w-full sm:w-40">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'ACTIVE' | 'INACTIVE')}
                aria-label="Lọc theo trạng thái hiển thị"
                className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
              >
                <option value="ALL">Tất cả trạng thái</option>
                <option value="ACTIVE">Đang hiển thị</option>
                <option value="INACTIVE">Đang ẩn</option>
              </select>
            </div>
          </div>

          {/* Add JD Button */}
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="primary"
              size="sm"
              onClick={onAddNew}
              leftIcon={<Plus className="w-4 h-4" />}
              className="text-xs h-10 px-4 font-semibold shadow-xs whitespace-nowrap"
            >
              Thêm JD Mẫu
            </Button>
          </div>
        </div>
      </Card>

      {/* Loading State */}
      {isLoading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <Loader2 className="w-7 h-7 text-blue-600 animate-spin mx-auto mb-2.5" />
          <p className="text-xs font-semibold text-slate-600">Đang tải danh sách JD mẫu từ cơ sở dữ liệu...</p>
        </div>
      ) : filteredJds.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <Briefcase className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h4 className="text-sm font-bold text-slate-700">Không tìm thấy JD mẫu phù hợp</h4>
          <p className="text-xs text-slate-400 mt-1">
            Hãy thử thay đổi bộ lọc hoặc bấm "Thêm JD Mẫu" để tạo mô tả công việc mới cho ứng viên.
          </p>
        </div>
      ) : (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Tiêu đề JD mẫu</th>
                  <th className="py-3.5 px-4">Vị trí</th>
                  <th className="py-3.5 px-4">Cấp bậc</th>
                  <th className="py-3.5 px-4">Kỹ năng trọng tâm</th>
                  <th className="py-3.5 px-4">Trạng thái</th>
                  <th className="py-3.5 px-4">Cập nhật</th>
                  <th className="py-3.5 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {pagedJds.map((jd) => {
                  const isToggling = togglingId === jd.id;
                  const coreSkills = jd.coreSkills || [];

                  return (
                    <tr
                      key={jd.id}
                      onClick={() => onEdit(jd)}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4 max-w-[280px]">
                        <p className="font-bold text-slate-900 line-clamp-1">{jd.title}</p>
                        <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{jd.content}</p>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-lg">
                          {getPositionLabel(jd.position)}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${getLevelBadgeClass(
                            jd.level
                          )}`}
                        >
                          {getLevelLabel(jd.level)}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 max-w-[220px]">
                        <div className="flex flex-wrap gap-1">
                          {coreSkills.slice(0, 3).map((skill, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700"
                            >
                              {skill}
                            </span>
                          ))}
                          {coreSkills.length > 3 && (
                            <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-500">
                              +{coreSkills.length - 3}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          disabled={isToggling}
                          onClick={() => onToggleActive(jd.id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer disabled:opacity-50 ${
                            jd.isActive
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                              : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                          }`}
                        >
                          {isToggling ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : jd.isActive ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                          )}
                          <span>{jd.isActive ? 'Đang hiển thị' : 'Đang ẩn'}</span>
                        </button>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-500">
                        {formatDate(jd.updatedAt)}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEdit(jd)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-blue-600 hover:bg-blue-50 transition cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Chi tiết</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(jd.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                            title="Xóa JD mẫu"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <AdminPagination
            currentPage={safePage}
            totalPages={totalPages}
            totalElements={filteredJds.length}
            itemLabel="JD mẫu"
            onPageChange={setCurrentPage}
          />
        </Card>
      )}
    </div>
  );
};
