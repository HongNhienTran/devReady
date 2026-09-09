import React from 'react';
import { Search } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';

export type QuizSetSortOption =
  | 'NEWEST'
  | 'OLDEST'
  | 'TITLE_AZ'
  | 'TITLE_ZA'
  | 'QUESTIONS_DESC'
  | 'DURATION_DESC';

interface QuizSetsFilterBarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  selectedTopic: string;
  onTopicChange: (val: string) => void;
  selectedPosition: string;
  onPositionChange: (val: string) => void;
  selectedLevel: string;
  onLevelChange: (val: string) => void;
  sortBy: QuizSetSortOption;
  onSortChange: (val: QuizSetSortOption) => void;
  totalElements: number;
}

export const QuizSetsFilterBar: React.FC<QuizSetsFilterBarProps> = ({
  searchQuery,
  onSearchChange,
  selectedTopic,
  onTopicChange,
  selectedPosition,
  onPositionChange,
  selectedLevel,
  onLevelChange,
  sortBy,
  onSortChange,
  totalElements,
}) => {
  return (
    <Card className="p-4 bg-white border-slate-200 shadow-xs space-y-3">
      <div className="flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search bar */}
        <div className="w-full md:flex-1">
          <Input
            placeholder="Tìm kiếm tên đề thi, công nghệ, chủ đề..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            leftIcon={<Search className="w-4 h-4 text-slate-400" />}
            className="bg-white"
          />
        </div>

        {/* Counter Badge */}
        <div className="shrink-0 flex items-center gap-2">
          <span className="px-3 py-1 rounded-xl text-xs font-bold bg-purple-50 text-purple-700 border border-purple-100">
            Tổng số: {totalElements} bộ đề
          </span>
        </div>
      </div>

      {/* Filter Selects Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 border-t border-slate-100">
        {/* 1. Topic */}
        <div>
          <label className="block text-[11px] font-bold text-slate-500 mb-1">Công nghệ / Topic</label>
          <select
            value={selectedTopic}
            onChange={(e) => onTopicChange(e.target.value)}
            aria-label="Lọc theo công nghệ"
            className="w-full h-9 px-3 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-medium focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition cursor-pointer"
          >
            <option value="ALL">Tất cả công nghệ</option>
            <option value="JavaScript">JavaScript</option>
            <option value="React">React</option>
            <option value="TypeScript">TypeScript</option>
            <option value="Java">Java</option>
            <option value="Spring">Spring / Spring Boot</option>
            <option value="Python">Python</option>
            <option value="DevOps">DevOps / Docker</option>
            <option value="SQL">SQL & Database</option>
            <option value="Architecture">System Architecture</option>
          </select>
        </div>

        {/* 2. Position */}
        <div>
          <label className="block text-[11px] font-bold text-slate-500 mb-1">Vị trí mục tiêu</label>
          <select
            value={selectedPosition}
            onChange={(e) => onPositionChange(e.target.value)}
            aria-label="Lọc theo vị trí"
            className="w-full h-9 px-3 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-medium focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition cursor-pointer"
          >
            <option value="ALL">Tất cả vị trí</option>
            <option value="FRONTEND_DEVELOPER">Frontend Developer</option>
            <option value="BACKEND_DEVELOPER">Backend Developer</option>
            <option value="FULLSTACK_DEVELOPER">Fullstack Developer</option>
            <option value="DEVOPS_ENGINEER">DevOps Engineer</option>
            <option value="MOBILE_DEVELOPER">Mobile Developer</option>
            <option value="QA_QC_ENGINEER">QA / QC Engineer</option>
          </select>
        </div>

        {/* 3. Level */}
        <div>
          <label className="block text-[11px] font-bold text-slate-500 mb-1">Cấp bậc (Level)</label>
          <select
            value={selectedLevel}
            onChange={(e) => onLevelChange(e.target.value)}
            aria-label="Lọc theo cấp bậc"
            className="w-full h-9 px-3 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-medium focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition cursor-pointer"
          >
            <option value="ALL">Tất cả cấp bậc</option>
            <option value="INTERN">Intern</option>
            <option value="FRESHER">Fresher</option>
            <option value="JUNIOR">Junior</option>
            <option value="MIDDLE">Middle</option>
            <option value="SENIOR">Senior</option>
          </select>
        </div>

        {/* 4. Sort By */}
        <div>
          <label className="block text-[11px] font-bold text-slate-500 mb-1">Sắp xếp</label>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as QuizSetSortOption)}
            aria-label="Sắp xếp kết quả"
            className="w-full h-9 px-3 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-medium focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition cursor-pointer"
          >
            <option value="NEWEST">Mới nhất trước</option>
            <option value="OLDEST">Cũ nhất trước</option>
            <option value="TITLE_AZ">Tên đề (A → Z)</option>
            <option value="TITLE_ZA">Tên đề (Z → A)</option>
            <option value="QUESTIONS_DESC">Nhiều câu hỏi nhất</option>
            <option value="DURATION_DESC">Thời lượng dài nhất</option>
          </select>
        </div>
      </div>
    </Card>
  );
};
