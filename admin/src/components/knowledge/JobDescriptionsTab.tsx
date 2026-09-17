import React, { useState } from 'react';
import { Plus, Search, Edit3, Trash2, CheckCircle, Briefcase } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export interface StandardJobDescription {
  id: string;
  title: string;
  level: string;
  category: string;
  coreSkills: string[];
  bonusSkills: string[];
  responsibilities: string;
  ragChunksCount: number;
  updatedAt: string;
}

interface JobDescriptionsTabProps {
  jds: StandardJobDescription[];
  onAddNew: () => void;
  onEdit: (jd: StandardJobDescription) => void;
  onDelete: (id: string) => void;
}

export const JobDescriptionsTab: React.FC<JobDescriptionsTabProps> = ({
  jds,
  onAddNew,
  onEdit,
  onDelete,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [levelFilter, setLevelFilter] = useState('ALL');

  const filteredJds = jds.filter((j) => {
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchTitle = j.title.toLowerCase().includes(q);
      const matchSkills = j.coreSkills.some((s) => s.toLowerCase().includes(q));
      if (!matchTitle && !matchSkills) return false;
    }
    if (categoryFilter !== 'ALL' && j.category !== categoryFilter) return false;
    if (levelFilter !== 'ALL' && j.level !== levelFilter) return false;
    return true;
  });

  const getLevelBadgeClass = (level: string) => {
    switch (level.toUpperCase()) {
      case 'SENIOR':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'MIDDLE':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'JUNIOR':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-4">
      {/* Filter and Actions Bar */}
      <Card className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-2xs">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex flex-1 flex-col sm:flex-row items-center gap-3">
            {/* Search Input */}
            <div className="w-full sm:w-80">
              <Input
                placeholder="Tìm kiếm vị trí tuyển dụng, kỹ năng..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search className="w-4 h-4 text-slate-400" />}
                className="bg-white"
              />
            </div>

            {/* Category Filter */}
            <div className="w-full sm:w-48">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Lọc theo lĩnh vực"
                className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
              >
                <option value="ALL">Tất cả lĩnh vực</option>
                <option value="BACKEND">Backend</option>
                <option value="FRONTEND">Frontend</option>
                <option value="FULLSTACK">Fullstack</option>
                <option value="DEVOPS">DevOps & Cloud</option>
                <option value="DATA">Data & AI</option>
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
                <option value="ALL">Tất cả cấp bậc</option>
                <option value="FRESHER">Fresher</option>
                <option value="JUNIOR">Junior</option>
                <option value="MIDDLE">Middle</option>
                <option value="SENIOR">Senior</option>
              </select>
            </div>
          </div>

          {/* Add JD Button */}
          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={onAddNew}
              leftIcon={<Plus className="w-4 h-4" />}
              className="text-xs h-10 px-4 font-semibold shadow-xs whitespace-nowrap"
            >
              Thêm JD Mới
            </Button>
          </div>
        </div>
      </Card>

      {/* Grid of JD Cards */}
      {filteredJds.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <Briefcase className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h4 className="text-sm font-bold text-slate-700">Không tìm thấy bản mô tả công việc phù hợp</h4>
          <p className="text-xs text-slate-400 mt-1">Hãy thử thay đổi từ khóa tìm kiếm hoặc bộ lọc</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredJds.map((jd) => (
            <Card
              key={jd.id}
              className="p-5 bg-white border border-slate-200 rounded-xl hover:border-slate-300 hover:shadow-xs transition flex flex-col justify-between"
            >
              <div>
                {/* Header: Badges & Action Buttons */}
                <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-md text-xs font-bold border ${getLevelBadgeClass(jd.level)}`}>
                      {jd.level}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-md">
                      {jd.category}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onEdit(jd)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-50 transition cursor-pointer"
                      title="Chỉnh sửa mô tả công việc"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDelete(jd.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      title="Xóa mô tả công việc"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Job Title */}
                <h3 className="text-sm font-bold text-slate-900 mt-3 leading-snug">
                  {jd.title}
                </h3>

                {/* Responsibilities */}
                <p className="mt-2 text-xs text-slate-600 leading-relaxed line-clamp-2">
                  {jd.responsibilities}
                </p>

                {/* Core Skills */}
                <div className="mt-3.5">
                  <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Yêu cầu chuyên môn:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {jd.coreSkills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-50 text-slate-700 border border-slate-200"
                      >
                        {skill}
                      </span>
                    ))}
                    {jd.bonusSkills.map((skill, idx) => (
                      <span
                        key={`bonus-${idx}`}
                        className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100"
                      >
                        +{skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="pt-3 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1 text-emerald-600 font-medium text-xs">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> Đang áp dụng đối chiếu
                </span>
                <span className="text-[11px] text-slate-400">Cập nhật: {jd.updatedAt}</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
