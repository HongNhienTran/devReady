import React, { useState } from 'react';
import { Plus, Search, Edit3, Trash2, CheckCircle2 } from 'lucide-react';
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

  return (
    <div className="space-y-4">
      {/* Filter and Create bar */}
      <Card className="p-3.5 bg-white border-slate-200 shadow-xs">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 mb-3">
          <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100">
            Tổng cộng: {filteredJds.length} bản JD mẫu chuẩn hóa
          </span>

          <Button
            variant="primary"
            size="sm"
            onClick={onAddNew}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            className="h-8 text-xs shadow-xs"
          >
            Thêm JD Chuẩn Mới
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6">
            <Input
              placeholder="Tìm kiếm theo chức danh hoặc từ khóa kỹ thuật..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="w-4 h-4 text-slate-400" />}
              className="bg-white"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Lọc theo nhóm ngành"
              className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
            >
              <option value="ALL">Tất cả nhóm ngành</option>
              <option value="BACKEND">Backend</option>
              <option value="FRONTEND">Frontend</option>
              <option value="FULLSTACK">Fullstack</option>
              <option value="DEVOPS">DevOps & Cloud</option>
              <option value="DATA">Data & AI</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              aria-label="Lọc theo cấp bậc"
              className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
            >
              <option value="ALL">Tất cả cấp bậc</option>
              <option value="FRESHER">Fresher</option>
              <option value="JUNIOR">Junior</option>
              <option value="MIDDLE">Middle</option>
              <option value="SENIOR">Senior</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Grid of JD Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredJds.map((jd) => (
          <Card
            key={jd.id}
            className="p-4 bg-white border-slate-200 hover:border-blue-300 transition shadow-2xs flex flex-col justify-between space-y-3"
          >
            <div>
              {/* Header */}
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-100">
                      {jd.level}
                    </span>
                    <span className="text-xs font-medium text-slate-500">{jd.category}</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mt-1">{jd.title}</h4>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onEdit(jd)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-50 transition cursor-pointer"
                    title="Chỉnh sửa JD"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDelete(jd.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                    title="Xóa JD"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Core Skills */}
              <div className="mt-2.5">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Kỹ năng bắt buộc (Must-have):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {jd.coreSkills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-800 border border-slate-200/80"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bonus Skills */}
              {jd.bonusSkills.length > 0 && (
                <div className="mt-2">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Kỹ năng cộng điểm:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {jd.bonusSkills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-100"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Responsibilities summary */}
              <p className="mt-2.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                {jd.responsibilities}
              </p>
            </div>

            {/* Footer RAG Status */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Đã index ({jd.ragChunksCount} chunks)
              </span>
              <span className="text-[10.5px] text-slate-400">Cập nhật: {jd.updatedAt}</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
