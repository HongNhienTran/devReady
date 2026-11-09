import React, { useState } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  CheckCircle2,
  EyeOff,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Loader2,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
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
    case 'JUNIOR':
      return 'Junior';
    case 'MIDDLE':
      return 'Middle';
    case 'SENIOR':
      return 'Senior';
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
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredJds.map((jd) => {
            const isExpanded = !!expandedIds[jd.id];
            const isToggling = togglingId === jd.id;

            return (
              <Card
                key={jd.id}
                className={`p-5 bg-white border rounded-xl transition flex flex-col justify-between ${
                  jd.isActive
                    ? 'border-slate-200 hover:border-slate-300 hover:shadow-xs'
                    : 'border-slate-200/80 bg-slate-50/40 opacity-85'
                }`}
              >
                <div>
                  {/* Header: Badges & Action Buttons */}
                  <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-md">
                        {getPositionLabel(jd.position)}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-xs font-semibold border ${getLevelBadgeClass(
                          jd.level
                        )}`}
                      >
                        {getLevelLabel(jd.level)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onEdit(jd)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition cursor-pointer"
                        title="Chỉnh sửa JD mẫu"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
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
                  </div>

                  {/* Job Title */}
                  <h3 className="text-sm font-bold text-slate-900 mt-3 leading-snug">{jd.title}</h3>

                  {/* Content Preview / Full Content */}
                  <div className="mt-2.5 rounded-lg bg-slate-50 border border-slate-100 p-3">
                    <p
                      className={`text-xs text-slate-600 leading-relaxed whitespace-pre-line ${
                        isExpanded ? '' : 'line-clamp-3'
                      }`}
                    >
                      {jd.content}
                    </p>
                    <button
                      type="button"
                      onClick={() => toggleExpand(jd.id)}
                      className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                    >
                      {isExpanded ? (
                        <>
                          Thu gọn nội dung <ChevronUp className="w-3 h-3" />
                        </>
                      ) : (
                        <>
                          Xem toàn bộ JD <ChevronDown className="w-3 h-3" />
                        </>
                      )}
                    </button>
                  </div>

                  {/* Core & Bonus Skills */}
                  {((jd.coreSkills && jd.coreSkills.length > 0) ||
                    (jd.bonusSkills && jd.bonusSkills.length > 0)) && (
                    <div className="mt-3.5">
                      <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                        Kỹ năng trọng tâm:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {(jd.coreSkills || []).map((skill, idx) => (
                          <span
                            key={`core-${idx}`}
                            className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-white text-slate-700 border border-slate-200"
                          >
                            {skill}
                          </span>
                        ))}
                        {(jd.bonusSkills || []).map((skill, idx) => (
                          <span
                            key={`bonus-${idx}`}
                            className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-teal-50 text-teal-700 border border-teal-200"
                          >
                            +{skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer: Toggle Active for Candidates + Timestamp */}
                <div className="pt-3 mt-4 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    disabled={isToggling}
                    onClick={() => onToggleActive(jd.id)}
                    title="Bấm để bật/tắt hiển thị JD mẫu này cho ứng viên"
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
                    {jd.isActive ? 'Đang hiển thị cho ứng viên' : 'Đang ẩn (Nháp)'}
                  </button>

                  <span className="text-[11px] text-slate-400">
                    Cập nhật: {formatDate(jd.updatedAt)}
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
