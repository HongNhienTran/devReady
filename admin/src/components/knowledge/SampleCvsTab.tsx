import React, { useState } from 'react';
import { Plus, Search, Edit3, Trash2, CheckCircle2, Award } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export interface BenchmarkSampleCv {
  id: string;
  title: string;
  roleTarget: string;
  experienceLevel: string;
  industry: string;
  atsScore: number;
  highlightKeywords: string[];
  summaryExcerpt: string;
  ragChunksCount: number;
  updatedAt: string;
}

interface SampleCvsTabProps {
  cvs: BenchmarkSampleCv[];
  onAddNew: () => void;
  onEdit: (cv: BenchmarkSampleCv) => void;
  onDelete: (id: string) => void;
}

export const SampleCvsTab: React.FC<SampleCvsTabProps> = ({
  cvs,
  onAddNew,
  onEdit,
  onDelete,
}) => {
  const [search, setSearch] = useState('');
  const [industryFilter, setIndustryFilter] = useState('ALL');

  const filteredCvs = cvs.filter((c) => {
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchTitle = c.title.toLowerCase().includes(q);
      const matchRole = c.roleTarget.toLowerCase().includes(q);
      const matchKeys = c.highlightKeywords.some((k) => k.toLowerCase().includes(q));
      if (!matchTitle && !matchRole && !matchKeys) return false;
    }
    if (industryFilter !== 'ALL' && c.industry !== industryFilter) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Filter bar */}
      <Card className="p-3.5 bg-white border-slate-200 shadow-xs">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 mb-3">
          <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100">
            Tổng cộng: {filteredCvs.length} CV mẫu benchmark ATS
          </span>

          <Button
            variant="primary"
            size="sm"
            onClick={onAddNew}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            className="h-8 text-xs shadow-xs"
          >
            Thêm CV Mẫu Mới
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8">
            <Input
              placeholder="Tìm kiếm theo chức danh hoặc từ khóa ATS..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="w-4 h-4 text-slate-400" />}
              className="bg-white"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
              aria-label="Lọc theo lĩnh vực"
              className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
            >
              <option value="ALL">Tất cả lĩnh vực (Industry)</option>
              <option value="Fintech & Banking">Fintech & Banking</option>
              <option value="E-Commerce">E-Commerce & Retail</option>
              <option value="SaaS & Cloud">SaaS & Enterprise Cloud</option>
              <option value="AI & Big Data">AI & Data Analytics</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Grid of Sample CV Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredCvs.map((cv) => (
          <Card
            key={cv.id}
            className="p-4 bg-white border-slate-200 hover:border-blue-300 transition shadow-2xs flex flex-col justify-between space-y-3"
          >
            <div>
              {/* Header */}
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center gap-1">
                      <Award className="w-3 h-3 text-emerald-600" /> ATS {cv.atsScore}/100
                    </span>
                    <span className="text-xs text-slate-500">{cv.industry}</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mt-1">{cv.title}</h4>
                  <p className="text-[11px] text-slate-500">{cv.roleTarget} • {cv.experienceLevel}</p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onEdit(cv)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-50 transition cursor-pointer"
                    title="Chỉnh sửa CV mẫu"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDelete(cv.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                    title="Xóa CV mẫu"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Summary excerpt */}
              <p className="mt-2 text-xs text-slate-600 leading-relaxed italic bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                "{cv.summaryExcerpt}"
              </p>

              {/* Benchmark Keywords */}
              <div className="mt-2.5">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Từ khóa vàng chuẩn ATS:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {cv.highlightKeywords.map((kw, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-100"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Vectorized ({cv.ragChunksCount} chunks)
              </span>
              <span className="text-[10.5px] text-slate-400">Cập nhật: {cv.updatedAt}</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
