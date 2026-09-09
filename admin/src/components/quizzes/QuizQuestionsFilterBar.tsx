import React from 'react';
import { Search } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';

export type QuestionSortOption = 'NEWEST' | 'OLDEST' | 'QUESTION_AZ' | 'QUESTION_ZA';

interface QuizQuestionsFilterBarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  selectedTech: string;
  onTechChange: (val: string) => void;
  selectedLevel: string;
  onLevelChange: (val: string) => void;
  selectedPosition: string;
  onPositionChange: (val: string) => void;
  sortBy: QuestionSortOption;
  onSortChange: (val: QuestionSortOption) => void;
  totalElements: number;
}

export const QuizQuestionsFilterBar: React.FC<QuizQuestionsFilterBarProps> = ({
  searchQuery,
  onSearchChange,
  selectedTech,
  onTechChange,
  selectedLevel,
  onLevelChange,
  selectedPosition,
  onPositionChange,
  sortBy,
  onSortChange,
  totalElements,
}) => {
  return (
    <Card className="p-4 bg-white border-slate-200 shadow-xs space-y-3">
      <div className="flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search Input */}
        <div className="w-full md:flex-1">
          <Input
            placeholder="Tìm kiếm nội dung câu hỏi, từ khóa kỹ thuật, code snippet..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            leftIcon={<Search className="w-4 h-4 text-slate-400" />}
            className="bg-white"
          />
        </div>

        {/* Counter Badge */}
        <div className="shrink-0 flex items-center gap-2">
          <span className="px-3 py-1 rounded-xl text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100">
            Tổng cộng: {totalElements} câu hỏi lẻ
          </span>
        </div>
      </div>

      {/* Filter Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 border-t border-slate-100">
        {/* 1. Technology */}
        <div>
          <label className="block text-[11px] font-bold text-slate-500 mb-1">Công nghệ</label>
          <select
            value={selectedTech}
            onChange={(e) => onTechChange(e.target.value)}
            aria-label="Lọc theo công nghệ"
            className="w-full h-9 px-3 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
          >
            <option value="ALL">Tất cả công nghệ</option>
            <option value="Java">Java</option>
            <option value="JavaScript">JavaScript</option>
            <option value="React">React</option>
            <option value="TypeScript">TypeScript</option>
            <option value="Python">Python</option>
            <option value="Spring">Spring</option>
            <option value="DevOps">DevOps</option>
            <option value="SQL">SQL</option>
            <option value="Architecture">Architecture</option>
          </select>
        </div>

        {/* 2. Level */}
        <div>
          <label className="block text-[11px] font-bold text-slate-500 mb-1">Cấp bậc</label>
          <select
            value={selectedLevel}
            onChange={(e) => onLevelChange(e.target.value)}
            aria-label="Lọc theo cấp độ"
            className="w-full h-9 px-3 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
          >
            <option value="ALL">Tất cả cấp bậc</option>
            <option value="INTERN">Intern</option>
            <option value="FRESHER">Fresher</option>
            <option value="JUNIOR">Junior</option>
            <option value="MIDDLE">Middle</option>
            <option value="SENIOR">Senior</option>
          </select>
        </div>

        {/* 3. Position */}
        <div>
          <label className="block text-[11px] font-bold text-slate-500 mb-1">Vị trí mục tiêu</label>
          <select
            value={selectedPosition}
            onChange={(e) => onPositionChange(e.target.value)}
            aria-label="Lọc theo vị trí"
            className="w-full h-9 px-3 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
          >
            <option value="ALL">Tất cả vị trí</option>
            <option value="FRONTEND_DEVELOPER">Frontend Dev</option>
            <option value="BACKEND_DEVELOPER">Backend Dev</option>
            <option value="FULLSTACK_DEVELOPER">Fullstack Dev</option>
            <option value="DEVOPS_ENGINEER">DevOps Eng</option>
            <option value="MOBILE_DEVELOPER">Mobile Dev</option>
            <option value="QA_QC_ENGINEER">QA/QC Eng</option>
          </select>
        </div>

        {/* 4. Sort By */}
        <div>
          <label className="block text-[11px] font-bold text-slate-500 mb-1">Sắp xếp</label>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as QuestionSortOption)}
            aria-label="Sắp xếp câu hỏi"
            className="w-full h-9 px-3 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
          >
            <option value="NEWEST">Mới nhất trước</option>
            <option value="OLDEST">Cũ nhất trước</option>
            <option value="QUESTION_AZ">Câu hỏi (A → Z)</option>
            <option value="QUESTION_ZA">Câu hỏi (Z → A)</option>
          </select>
        </div>
      </div>
    </Card>
  );
};
