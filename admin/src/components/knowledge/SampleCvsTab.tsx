import React, { useState } from 'react';
import { Plus, Search, Edit3, Trash2, CheckCircle, FileText, Award } from 'lucide-react';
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
      {/* Filter and Actions Bar */}
      <Card className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-2xs">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex flex-1 flex-col sm:flex-row items-center gap-3">
            {/* Search Input */}
            <div className="w-full sm:w-96">
              <Input
                placeholder="Tìm kiếm theo vị trí hoặc từ khóa kỹ năng..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search className="w-4 h-4 text-slate-400" />}
                className="bg-white"
              />
            </div>

            {/* Industry Filter */}
            <div className="w-full sm:w-60">
              <select
                value={industryFilter}
                onChange={(e) => setIndustryFilter(e.target.value)}
                aria-label="Lọc theo lĩnh vực"
                className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
              >
                <option value="ALL">Tất cả lĩnh vực</option>
                <option value="Fintech & Banking">Fintech & Banking</option>
                <option value="E-Commerce">E-Commerce & Retail</option>
                <option value="SaaS & Cloud">SaaS & Cloud</option>
                <option value="AI & Big Data">AI & Big Data</option>
              </select>
            </div>
          </div>

          {/* Add Sample CV Button */}
          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={onAddNew}
              leftIcon={<Plus className="w-4 h-4" />}
              className="text-xs h-10 px-4 font-semibold shadow-xs whitespace-nowrap"
            >
              Thêm CV Mẫu
            </Button>
          </div>
        </div>
      </Card>

      {/* Grid of Sample CV Cards */}
      {filteredCvs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h4 className="text-sm font-bold text-slate-700">Không tìm thấy hồ sơ mẫu benchmark phù hợp</h4>
          <p className="text-xs text-slate-400 mt-1">Hãy thử thay đổi từ khóa tìm kiếm hoặc bộ lọc lĩnh vực</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCvs.map((cv) => (
            <Card
              key={cv.id}
              className="p-5 bg-white border border-slate-200 rounded-xl hover:border-slate-300 hover:shadow-xs transition flex flex-col justify-between"
            >
              <div>
                {/* Header: Score Badge & Actions */}
                <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <Award className="w-3.5 h-3.5 text-emerald-600" />
                      Chuẩn ATS {cv.atsScore}/100
                    </span>
                    <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
                      {cv.experienceLevel}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onEdit(cv)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-50 transition cursor-pointer"
                      title="Chỉnh sửa hồ sơ mẫu"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDelete(cv.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      title="Xóa hồ sơ mẫu"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* CV Title & Role */}
                <div className="mt-3">
                  <h3 className="text-sm font-bold text-slate-900 leading-snug">
                    {cv.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Lĩnh vực: <strong className="text-slate-700">{cv.industry}</strong> • Vị trí: <strong className="text-slate-700">{cv.roleTarget}</strong>
                  </p>
                </div>

                {/* Summary Excerpt */}
                <p className="mt-2 text-xs text-slate-600 leading-relaxed line-clamp-2">
                  {cv.summaryExcerpt}
                </p>

                {/* Highlight Keywords */}
                <div className="mt-3.5">
                  <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Từ khóa chuyên môn nổi bật:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {cv.highlightKeywords.map((keyword, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-50 text-slate-700 border border-slate-200"
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="pt-3 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1 text-emerald-600 font-medium text-xs">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> Hồ sơ tham chiếu chuẩn
                </span>
                <span className="text-[11px] text-slate-400">Cập nhật: {cv.updatedAt}</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
