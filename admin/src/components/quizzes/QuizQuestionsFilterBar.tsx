import React from 'react';
import { Search, RefreshCw, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';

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
  onRefresh?: () => void;
  onAddNewQuestion?: () => void;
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
  onRefresh,
  onAddNewQuestion,
}) => {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
      {/* Search Input */}
      <div className="relative flex-1">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Tìm câu hỏi theo nội dung, công nghệ, từ khóa..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 transition"
        />
      </div>

      {/* Filter Dropdowns & Actions */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Technology */}
        <select
          value={selectedTech}
          onChange={(e) => onTechChange(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none cursor-pointer"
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

        {/* Level */}
        <select
          value={selectedLevel}
          onChange={(e) => onLevelChange(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none cursor-pointer"
        >
          <option value="ALL">Tất cả cấp bậc</option>
          <option value="INTERN">Intern</option>
          <option value="FRESHER">Fresher</option>
          <option value="JUNIOR">Junior</option>
          <option value="MIDDLE">Middle</option>
          <option value="SENIOR">Senior</option>
        </select>

        {/* Position */}
        <select
          value={selectedPosition}
          onChange={(e) => onPositionChange(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none cursor-pointer"
        >
          <option value="ALL">Tất cả vị trí</option>
          <option value="FRONTEND_DEVELOPER">Frontend Dev</option>
          <option value="BACKEND_DEVELOPER">Backend Dev</option>
          <option value="FULLSTACK_DEVELOPER">Fullstack Dev</option>
          <option value="DEVOPS_ENGINEER">DevOps Eng</option>
          <option value="MOBILE_DEVELOPER">Mobile Dev</option>
          <option value="QA_QC_ENGINEER">QA/QC Eng</option>
        </select>

        {/* Sort By */}
        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as QuestionSortOption)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none cursor-pointer"
        >
          <option value="NEWEST">Mới nhất</option>
          <option value="OLDEST">Cũ nhất</option>
          <option value="QUESTION_AZ">Câu hỏi A-Z</option>
          <option value="QUESTION_ZA">Câu hỏi Z-A</option>
        </select>

        {/* Refresh Button */}
        {onRefresh && (
          <button
            onClick={onRefresh}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition cursor-pointer"
            title="Tải lại danh sách"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        )}

        {/* Add Question Button */}
        {onAddNewQuestion && (
          <Button
            variant="primary"
            size="sm"
            onClick={onAddNewQuestion}
            className="flex items-center gap-1.5 text-xs h-9 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Thêm câu hỏi mới</span>
          </Button>
        )}
      </div>
    </div>
  );
};
