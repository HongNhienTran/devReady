import React from 'react';
import { Search, RefreshCw, Plus, X } from 'lucide-react';
import { formatPositionToVietnamese, FLASHCARD_POSITION_OPTIONS } from '@/utils/positionUtils';
import { LEVEL_FILTER_OPTIONS, LevelOption } from '@/utils/levelUtils';

export type QuestionSortOption = 'NEWEST' | 'OLDEST' | 'QUESTION_AZ' | 'QUESTION_ZA';

const DEFAULT_TOPICS = [
  'JavaScript',
  'React',
  'TypeScript',
  'Java',
  'Spring',
  'Python',
  'DevOps',
  'SQL',
  'Architecture',
];

interface QuizQuestionsFilterBarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onClear?: () => void;
  topics?: string[];
  positions?: string[];
  levels?: LevelOption[];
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
  onClear,
  topics,
  positions,
  levels,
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
  const availableTopics = topics && topics.length > 0 ? topics : DEFAULT_TOPICS;
  const availableLevels = levels && levels.length > 0 ? levels : LEVEL_FILTER_OPTIONS;

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
      {/* Search Input with Clear Button */}
      <div className="relative flex-1">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Tìm câu hỏi theo nội dung, công nghệ, từ khóa..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-12 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 transition"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              if (onClear) onClear();
            }}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600 transition cursor-pointer"
            title="Xóa tìm kiếm"
          >
            <X className="h-4 w-4" />
          </button>
        )}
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
          {availableTopics.map((t) => (
            <option key={t} value={t}>
              {t === 'OTHER' ? 'Khác' : t}
            </option>
          ))}
        </select>

        {/* Level */}
        <select
          value={selectedLevel}
          onChange={(e) => onLevelChange(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none cursor-pointer"
        >
          {availableLevels.map((lvl) => (
            <option key={lvl.value} value={lvl.value}>
              {lvl.label}
            </option>
          ))}
        </select>

        {/* Position */}
        <select
          value={selectedPosition}
          onChange={(e) => onPositionChange(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none cursor-pointer"
        >
          {positions && positions.length > 0 ? (
            <>
              <option value="ALL">Tất cả vị trí</option>
              {positions.map((p) => (
                <option key={p} value={p}>
                  {formatPositionToVietnamese(p)}
                </option>
              ))}
            </>
          ) : (
            FLASHCARD_POSITION_OPTIONS.map((pos) => (
              <option key={pos.value} value={pos.value}>
                {pos.label}
              </option>
            ))
          )}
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
            type="button"
            onClick={onRefresh}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition cursor-pointer"
            title="Tải lại và xóa bộ lọc"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        )}

        {/* Add Question Button */}
        {onAddNewQuestion && (
          <button
            type="button"
            onClick={onAddNewQuestion}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Thêm câu hỏi</span>
          </button>
        )}
      </div>
    </div>
  );
};
