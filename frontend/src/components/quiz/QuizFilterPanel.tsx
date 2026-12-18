import React, { useId, useState } from 'react';
import { Search, X, RotateCcw, Plus, Check, Filter, ChevronDown, ArrowUpDown } from 'lucide-react';
import { POSITION_SELECT_OPTIONS } from '@/utils/positionUtils';
import { formatQuizLevel } from '@/utils/quizLevelUtils';
import type { QuizAttemptStatusFilter, QuizSortOption } from '@/services/quizService';

export const QUIZ_SORT_OPTIONS: { value: QuizSortOption; label: string }[] = [
  { value: 'newest', label: 'Mới nhất' },
  { value: 'duration_asc', label: 'Thời gian ngắn nhất' },
  { value: 'questions_desc', label: 'Nhiều câu nhất' },
  { value: 'title_asc', label: 'Tên A → Z' },
];

export const QUIZ_ATTEMPT_STATUS_OPTIONS: { value: QuizAttemptStatusFilter; label: string }[] = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'NOT_ATTEMPTED', label: 'Chưa làm' },
  { value: 'FAILED', label: 'Chưa đạt' },
  { value: 'PASSED', label: 'Đã đạt' },
];

export interface QuizFilterPanelProps {
  searchInput: string;
  onSearchInputChange: (value: string) => void;
  /** Từ khóa đang áp dụng; khác ô nhập thì hiện kính lúp, giống nhau thì hiện nút x */
  appliedSearch: string;
  onSearchSubmit: () => void;
  onSearchClear: () => void;

  sort: QuizSortOption;
  onSortChange: (value: QuizSortOption) => void;

  position: string;
  onPositionChange: (value: string) => void;

  level: string;
  onLevelChange: (value: string) => void;
  levelOptions: string[];

  attemptStatus: QuizAttemptStatusFilter;
  onAttemptStatusChange: (value: QuizAttemptStatusFilter) => void;

  selectedTopics: string[];
  onTopicsChange: (topics: string[]) => void;
  topicOptions: string[];

  /** Số bộ lọc phụ đang bật (vị trí, mức độ, trạng thái, chủ đề) — hiển thị trên badge mobile */
  activeSecondaryCount: number;
  hasActiveFilters: boolean;
  onReset: () => void;
}

const fieldLabel = 'block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400';
const selectClass =
  'w-full h-11 px-3 pr-8 rounded-xl bg-slate-50 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-sm lg:text-xs font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition cursor-pointer shadow-sm';

const chipClass = (selected: boolean) =>
  `inline-flex min-h-[44px] lg:min-h-[32px] items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium transition border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
    selected
      ? 'bg-brand-50 dark:bg-brand-950/70 border-brand-500 text-brand-700 dark:text-brand-300 font-bold shadow-sm'
      : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
  }`;

export const QuizFilterPanel: React.FC<QuizFilterPanelProps> = ({
  searchInput,
  onSearchInputChange,
  appliedSearch,
  onSearchSubmit,
  onSearchClear,
  sort,
  onSortChange,
  position,
  onPositionChange,
  level,
  onLevelChange,
  levelOptions,
  attemptStatus,
  onAttemptStatusChange,
  selectedTopics,
  onTopicsChange,
  topicOptions,
  activeSecondaryCount,
  hasActiveFilters,
  onReset,
}) => {
  const idPrefix = useId();
  const ids = {
    search: `${idPrefix}-search`,
    sort: `${idPrefix}-sort`,
    position: `${idPrefix}-position`,
    level: `${idPrefix}-level`,
    status: `${idPrefix}-status`,
    topic: `${idPrefix}-topic`,
    secondary: `${idPrefix}-secondary`,
  };
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const toggleTopic = (topic: string) => {
    const exists = selectedTopics.some((t) => t.toLowerCase() === topic.toLowerCase());
    onTopicsChange(
      exists ? selectedTopics.filter((t) => t.toLowerCase() !== topic.toLowerCase()) : [...selectedTopics, topic]
    );
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-brand-600 dark:text-brand-400" aria-hidden="true" />
          <h3 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Bộ lọc tìm kiếm</h3>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="-my-2 inline-flex min-h-[44px] items-center gap-1 px-1 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>Đặt lại</span>
          </button>
        )}
      </div>

      {/* Tìm kiếm — luôn hiển thị */}
      <div className="space-y-1.5">
        <label htmlFor={ids.search} className={fieldLabel}>
          Từ khoá tìm kiếm
        </label>
        <div className="relative">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id={ids.search}
            type="search"
            value={searchInput}
            onChange={(e) => onSearchInputChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                onSearchSubmit();
              }
            }}
            placeholder="Tên đề hoặc chủ đề..."
            className="w-full h-11 pl-9 pr-11 [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-cancel-button]:hidden rounded-xl bg-slate-50 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-sm lg:text-xs font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition shadow-sm placeholder-slate-400"
          />
          {searchInput.trim() !== appliedSearch.trim() ? (
            <button
              type="button"
              onClick={onSearchSubmit}
              className="absolute right-0 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center text-brand-600 hover:text-brand-700 dark:text-brand-400"
              aria-label="Tìm kiếm"
              title="Tìm kiếm"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : searchInput && (
            <button
              type="button"
              onClick={onSearchClear}
              className="absolute right-0 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="Xoá từ khoá"
              title="Xoá từ khoá"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Sắp xếp — luôn hiển thị */}
      <div className="space-y-1.5">
        <label htmlFor={ids.sort} className={`${fieldLabel} flex items-center gap-1`}>
          <ArrowUpDown className="w-3.5 h-3.5" aria-hidden="true" />
          Sắp xếp theo
        </label>
        <select
          id={ids.sort}
          value={sort}
          onChange={(e) => onSortChange(e.target.value as QuizSortOption)}
          className={selectClass}
        >
          {QUIZ_SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Nút mở bộ lọc phụ trên mobile (< lg) */}
      <button
        type="button"
        onClick={() => setIsMobileOpen((v) => !v)}
        aria-expanded={isMobileOpen}
        aria-controls={ids.secondary}
        className="lg:hidden w-full min-h-[44px] inline-flex items-center justify-between gap-2 px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      >
        <span className="inline-flex items-center gap-2">
          <Filter className="w-4 h-4 text-brand-600 dark:text-brand-400" aria-hidden="true" />
          Bộ lọc
          {activeSecondaryCount > 0 && (
            <span
              className="inline-flex min-w-[20px] h-5 items-center justify-center rounded-full bg-brand-600 px-1.5 text-[11px] font-bold text-white"
              aria-label={`${activeSecondaryCount} bộ lọc đang bật`}
            >
              {activeSecondaryCount}
            </span>
          )}
        </span>
        <ChevronDown
          className={`w-4 h-4 transition-transform ${isMobileOpen ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {/* Bộ lọc phụ: luôn mở trên desktop, gập/mở trên mobile */}
      <div id={ids.secondary} className={`${isMobileOpen ? 'block' : 'hidden'} lg:block space-y-4`}>
        {/* Vị trí */}
        <div className="space-y-1.5 pt-3 border-t border-slate-100 dark:border-slate-800">
          <label htmlFor={ids.position} className={fieldLabel}>
            Vị trí chuyên môn
          </label>
          <select
            id={ids.position}
            value={position}
            onChange={(e) => onPositionChange(e.target.value)}
            className={selectClass}
          >
            <option value="">Tất cả vị trí</option>
            {POSITION_SELECT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Mức độ — giá trị lấy từ DB */}
        <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <span id={ids.level} className={fieldLabel}>
            Mức độ
          </span>
          <div role="group" aria-labelledby={ids.level} className="flex flex-wrap gap-1.5">
            {['', ...levelOptions].map((value) => {
              const selected = level === value;
              return (
                <button
                  key={value || 'ALL'}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onLevelChange(value)}
                  className={chipClass(selected)}
                >
                  {value ? formatQuizLevel(value) : 'Tất cả'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Trạng thái làm bài */}
        <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <span id={ids.status} className={fieldLabel}>
            Trạng thái làm bài
          </span>
          <div role="group" aria-labelledby={ids.status} className="grid grid-cols-2 gap-1.5">
            {QUIZ_ATTEMPT_STATUS_OPTIONS.map((opt) => {
              const selected = attemptStatus === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onAttemptStatusChange(opt.value)}
                  className={`${chipClass(selected)} justify-center`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Chủ đề / công nghệ */}
        <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <span id={ids.topic} className={fieldLabel}>
              Chủ đề / Công nghệ
            </span>
            {selectedTopics.length > 0 && (
              <button
                type="button"
                onClick={() => onTopicsChange([])}
                className="-my-2 inline-flex min-h-[44px] items-center px-1 text-[11px] text-brand-600 dark:text-brand-400 hover:underline font-medium cursor-pointer"
              >
                Bỏ chọn ({selectedTopics.length})
              </button>
            )}
          </div>
          {topicOptions.length === 0 ? (
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-dashed border-slate-200 dark:border-slate-700 text-xs text-slate-400">
              Chưa có chủ đề nào.
            </div>
          ) : (
            <div
              role="group"
              aria-labelledby={ids.topic}
              className="flex flex-wrap items-center gap-1.5 max-h-56 lg:max-h-48 overflow-y-auto pr-1"
            >
              {topicOptions.map((topic) => {
                const selected = selectedTopics.some((t) => t.toLowerCase() === topic.toLowerCase());
                return (
                  <button
                    key={topic}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleTopic(topic)}
                    className={`inline-flex min-h-[44px] lg:min-h-[28px] items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                      selected
                        ? 'bg-brand-600 text-white border-brand-600 font-semibold shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-brand-400'
                    }`}
                  >
                    {selected ? (
                      <Check className="w-3 h-3" aria-hidden="true" />
                    ) : (
                      <Plus className="w-3 h-3 text-slate-400" aria-hidden="true" />
                    )}
                    <span>{topic}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
