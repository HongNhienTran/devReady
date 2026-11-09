import React from 'react';
import { Search, RefreshCw, X } from 'lucide-react';
import { formatPositionToVietnamese } from '@/utils/positionUtils';
import { LEVEL_FILTER_OPTIONS, LevelOption } from '@/utils/levelUtils';

export type SortOption = 'NEWEST' | 'OLDEST' | 'MOST_CARDS' | 'LEAST_CARDS' | 'NAME_ASC' | 'NAME_DESC';

interface FlashcardSetsFilterBarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onSearch: () => void;
  onClear?: () => void;
  topics: string[];
  positions: string[];
  levels?: LevelOption[];
  selectedTopic: string;
  onTopicChange: (val: string) => void;
  selectedPosition: string;
  onPositionChange: (val: string) => void;
  selectedLevel?: string;
  onLevelChange?: (val: string) => void;
  sortBy: SortOption;
  onSortChange: (val: SortOption) => void;
  onRefresh: () => void;
}

export const FlashcardSetsFilterBar: React.FC<FlashcardSetsFilterBarProps> = ({
  searchQuery,
  onSearchChange,
  onSearch,
  onClear,
  topics,
  positions,
  levels,
  selectedTopic,
  onTopicChange,
  selectedPosition,
  onPositionChange,
  selectedLevel,
  onLevelChange,
  sortBy,
  onSortChange,
  onRefresh,
}) => {
  const availableLevels = levels && levels.length > 0 ? levels : LEVEL_FILTER_OPTIONS;

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
      {/* Search */}
      <form
        className="relative flex flex-1"
        onSubmit={(event) => {
          event.preventDefault();
          onSearch();
        }}
      >
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Tìm theo tên bộ thẻ..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-20 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 transition"
        />
        {searchQuery ? (
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              if (onClear) onClear();
            }}
            className="absolute right-1 top-1/2 -translate-y-1/2 rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-300 cursor-pointer"
            title="Xóa tìm kiếm"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="submit"
            className="absolute right-1 top-1/2 -translate-y-1/2 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700 cursor-pointer"
          >
            <Search className="h-4 w-4" />
          </button>
        )}
      </form>

      {/* Filter Dropdowns */}
      <div className="flex flex-wrap items-center gap-2">
        {/* 1. Chủ đề */}
        <select
          value={selectedTopic}
          onChange={(e) => onTopicChange(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none cursor-pointer"
        >
          <option value="ALL">Tất cả chủ đề</option>
          {topics.map((topic) => (
            <option key={topic} value={topic}>
              {topic === 'OTHER' ? 'Khác' : topic}
            </option>
          ))}
        </select>

        {/* 2. Vị trí */}
        <select
          value={selectedPosition}
          onChange={(e) => onPositionChange(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none cursor-pointer"
        >
          <option value="ALL">Tất cả vị trí</option>
          {positions.map((position) => (
            <option key={position} value={position}>
              {formatPositionToVietnamese(position)}
            </option>
          ))}
        </select>

        {/* 3. Cấp bậc (nếu có handler) */}
        {onLevelChange && (
          <select
            value={selectedLevel || 'ALL'}
            onChange={(e) => onLevelChange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none cursor-pointer"
          >
            {availableLevels.map((lvl) => (
              <option key={lvl.value} value={lvl.value}>
                {lvl.label}
              </option>
            ))}
          </select>
        )}

        {/* 4. Sắp xếp */}
        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as SortOption)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none cursor-pointer"
        >
          <option value="NEWEST">Mới nhất</option>
          <option value="OLDEST">Cũ nhất</option>
          <option value="MOST_CARDS">Nhiều thẻ nhất</option>
          <option value="LEAST_CARDS">Ít thẻ nhất</option>
          <option value="NAME_ASC">Tên A-Z</option>
          <option value="NAME_DESC">Tên Z-A</option>
        </select>

        <button
          onClick={onRefresh}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition cursor-pointer"
          title="Tải lại"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
