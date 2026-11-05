import React from 'react';
import { Search, ArrowUpDown, X, RotateCcw, Plus, Check, Filter } from 'lucide-react';
import {
  POSITION_SELECT_OPTIONS,
  formatPositionToVietnamese,
} from '@/utils/positionUtils';
import { DEFAULT_TECH_OPTIONS } from '@/utils/topicUtils';
import { canonicalizeSkill } from '@/utils/skillCategorizer';

export interface FilterSortOption {
  value: string;
  label: string;
}

export interface FilterLevelOption {
  value: string;
  label: string;
}

export interface FlashcardFilterBarProps {
  layout?: 'horizontal' | 'vertical';

  // Tìm kiếm
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  searchPlaceholder?: string;

  // Lọc công nghệ & nghề nghiệp
  selectedTechs: string[];
  onTechsChange: (techs: string[]) => void;
  selectedCareers: string[];
  onCareersChange: (careers: string[]) => void;

  // Mức độ thẻ (Cơ bản / Nâng cao)
  level?: string;
  onLevelChange?: (lvl: any) => void;
  levelLabel?: string;
  levelOptions?: FilterLevelOption[];

  // Sắp xếp
  sortBy?: string;
  onSortChange?: (sort: string) => void;
  sortOptions?: FilterSortOption[];

  // Danh sách gợi ý options
  techOptions?: string[];
  careerOptions?: string[];

  // Reset
  onReset?: () => void;
}

const DEFAULT_LEVEL_OPTIONS: FilterLevelOption[] = [
  { value: '', label: 'Tất cả mức độ' },
  { value: 'BEGINNER', label: 'Cơ bản' },
  { value: 'INTERMEDIATE', label: 'Nâng cao' },
];

export const FlashcardFilterBar: React.FC<FlashcardFilterBarProps> = ({
  layout = 'horizontal',
  searchQuery = '',
  onSearchChange,
  searchPlaceholder = 'Tìm kiếm theo tên hoặc từ khóa...',
  selectedTechs,
  onTechsChange,
  selectedCareers,
  onCareersChange,
  level = '',
  onLevelChange,
  levelLabel = 'Mức độ',
  levelOptions,
  sortBy,
  onSortChange,
  sortOptions = [],
  techOptions,
  careerOptions,
  onReset,
}) => {
  const activeLevelOptions = levelOptions || DEFAULT_LEVEL_OPTIONS;

  // Chuẩn hoá danh sách kỹ năng công nghệ:
  // - Lấy từ techOptions (nếu có từ DB/API) hoặc DEFAULT_TECH_OPTIONS từ utils
  // - Ánh xạ qua canonicalizeSkill từ skillCategorizer để hiển thị tên chuẩn (React, Spring Boot, ...)
  // - Khử trùng lặp không phân biệt hoa thường
  const availableTechs = React.useMemo(() => {
    const rawList =
      techOptions && techOptions.length > 0
        ? techOptions.filter(Boolean)
        : DEFAULT_TECH_OPTIONS;

    const seen = new Set<string>();
    const list: string[] = [];

    for (const raw of rawList) {
      if (!raw || !raw.trim()) continue;
      const canonical = canonicalizeSkill(raw).name;
      const key = canonical.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(canonical);
      }
    }

    return list.sort((a, b) => a.localeCompare(b, 'vi'));
  }, [techOptions]);

  // Hợp nhất danh sách vị trí chuyên môn từ backend (nếu có) và danh mục chuẩn tiếng Việt từ positionUtils
  const availableCareers = React.useMemo(() => {
    if (!careerOptions || careerOptions.length === 0) {
      return POSITION_SELECT_OPTIONS;
    }

    const seen = new Set<string>();
    const list: { value: string; label: string }[] = [];

    // Nạp từ careerOptions (từ database/API) trước, map qua formatPositionToVietnamese
    careerOptions.forEach((pos) => {
      if (!pos || pos === 'ALL') return;
      if (!seen.has(pos)) {
        seen.add(pos);
        list.push({
          value: pos,
          label: formatPositionToVietnamese(pos),
        });
      }
    });

    // Bổ sung các vị trí chuẩn phổ biến nếu DB chưa có
    POSITION_SELECT_OPTIONS.forEach((opt) => {
      if (!seen.has(opt.value)) {
        seen.add(opt.value);
        list.push(opt);
      }
    });

    return list;
  }, [careerOptions]);

  const hasActiveFilters = Boolean(
    searchQuery.trim() !== '' ||
    selectedTechs.length > 0 ||
    selectedCareers.length > 0 ||
    Boolean(level)
  );

  const toggleTech = (tech: string) => {
    const exists = selectedTechs.some((t) => t.toLowerCase() === tech.toLowerCase());
    if (exists) {
      onTechsChange(selectedTechs.filter((t) => t.toLowerCase() !== tech.toLowerCase()));
    } else {
      onTechsChange([...selectedTechs, tech]);
    }
  };

  const handleResetAll = () => {
    onSearchChange?.('');
    onTechsChange([]);
    onCareersChange([]);
    onLevelChange?.('');
    onReset?.();
  };

  if (layout === 'vertical') {
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
        {/* Header Bộ lọc */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            <h3 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider">
              Bộ Lọc Tìm Kiếm
            </h3>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetAll}
              className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Đặt lại</span>
            </button>
          )}
        </div>

        {/* 1. Ô Tìm kiếm */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Từ khoá tìm kiếm
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full h-10 pl-9 pr-8 rounded-xl bg-slate-50 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-xs font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition shadow-2xs placeholder-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange?.('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5"
                title="Xoá từ khoá"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* 2. Dropdown Sắp xếp */}
        {sortOptions.length > 0 && onSortChange && (
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Sắp xếp theo
            </label>
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value)}
                className="w-full h-10 px-3 pr-8 rounded-xl bg-slate-50 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-xs font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition cursor-pointer shadow-2xs"
              >
                {sortOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* 3. Vị trí chuyên môn */}
        <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Vị trí chuyên môn
          </label>
          <select
            value={selectedCareers[0] || ''}
            onChange={(e) => {
              const val = e.target.value;
              onCareersChange(val ? [val] : []);
            }}
            className="w-full h-10 px-3 pr-8 rounded-xl bg-slate-50 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-xs font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition cursor-pointer shadow-2xs"
          >
            <option value="">-- Tất cả vị trí chuyên môn --</option>
            {availableCareers.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* 4. Mức độ thẻ / câu hỏi */}
        {onLevelChange && (
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {levelLabel}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {activeLevelOptions.map((opt) => {
                const isSelected = (level || '') === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onLevelChange(opt.value)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition border cursor-pointer ${
                      isSelected
                        ? 'bg-brand-50 dark:bg-brand-950/70 border-brand-500 text-brand-700 dark:text-brand-300 font-bold shadow-2xs'
                        : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 5. Kỹ năng công nghệ */}
        <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Kỹ năng công nghệ
            </label>
            {selectedTechs.length > 0 && (
              <button
                type="button"
                onClick={() => onTechsChange([])}
                className="text-[11px] text-brand-600 dark:text-brand-400 hover:underline font-medium cursor-pointer"
              >
                Bỏ chọn ({selectedTechs.length})
              </button>
            )}
          </div>
          {availableTechs.length === 0 ? (
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-dashed border-slate-200 dark:border-slate-700 text-xs text-slate-400">
              Chưa có tag công nghệ.
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-1.5 max-h-48 overflow-y-auto pr-1">
              {availableTechs.map((tech) => {
                const isSelected = selectedTechs.some((t) => t.toLowerCase() === tech.toLowerCase());
                return (
                  <button
                    key={tech}
                    type="button"
                    onClick={() => toggleTech(tech)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer border ${
                      isSelected
                        ? 'bg-brand-600 text-white border-brand-600 font-semibold shadow-2xs'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-brand-400'
                    }`}
                  >
                    {isSelected ? (
                      <Check className="w-3 h-3" />
                    ) : (
                      <Plus className="w-3 h-3 text-slate-400" />
                    )}
                    <span>{tech}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
      {/* 1. Hàng trên: Thanh tìm kiếm + Dropdown Sắp xếp + Đặt lại */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {/* Ô Tìm kiếm */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full h-11 pl-10 pr-9 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition shadow-sm placeholder-slate-400"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange?.('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5"
              title="Xoá từ khoá"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Dropdown Sắp xếp */}
        {sortOptions.length > 0 && onSortChange && (
          <div className="flex items-center gap-2 shrink-0">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 hidden sm:flex items-center gap-1">
              <ArrowUpDown className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
              <span>Sắp xếp:</span>
            </label>
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="h-11 px-3.5 pr-8 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition cursor-pointer shadow-sm"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Nút đặt lại khi có bộ lọc active */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleResetAll}
            className="h-11 inline-flex items-center justify-center gap-1.5 px-3.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 transition cursor-pointer shrink-0 shadow-sm"
            title="Xoá tất cả bộ lọc và từ khoá"
          >
            <RotateCcw className="w-3.5 h-3.5 text-brand-600" />
            <span>Đặt lại</span>
          </button>
        )}
      </div>

      {/* 2. Hàng giữa: Vị trí chuyên môn & Mức độ */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 pt-4 border-t border-slate-200 dark:border-slate-800">
        {/* Vị trí chuyên môn */}
        <div className="md:col-span-6 space-y-2">
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
            Vị trí chuyên môn
          </label>
          <div className="relative">
            <select
              value={selectedCareers[0] || ''}
              onChange={(e) => {
                const val = e.target.value;
                onCareersChange(val ? [val] : []);
              }}
              className="w-full h-11 px-3.5 pr-10 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition cursor-pointer shadow-sm"
            >
              <option value="">-- Tất cả vị trí chuyên môn --</option>
              {availableCareers.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Mức độ thẻ */}
        {onLevelChange && (
          <div className="md:col-span-6 space-y-2 md:pl-8 lg:pl-14">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
              {levelLabel}
            </label>
            <div className="flex items-center flex-wrap gap-2 pt-0.5">
              {activeLevelOptions.map((opt) => {
                const isSelected = (level || '') === opt.value;
                return (
                  <label
                    key={opt.value}
                    className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium cursor-pointer transition-all duration-200 border ${
                      isSelected
                        ? 'bg-brand-50 dark:bg-brand-950/70 border-brand-500 text-brand-700 dark:text-brand-300 font-semibold shadow-sm'
                        : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <input
                      type="radio"
                      name="filter_flashcard_level"
                      value={opt.value}
                      checked={isSelected}
                      onChange={() => onLevelChange(opt.value)}
                      className="sr-only"
                    />
                    <span
                      className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                        isSelected
                          ? 'border-brand-600 bg-brand-600'
                          : 'border-slate-400 dark:border-slate-500'
                      }`}
                    >
                      {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </span>
                    <span>{opt.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 3. Hàng dưới: Kỹ năng công nghệ */}
      <div className="space-y-2 pt-2">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
            Kỹ năng công nghệ
          </label>
          {selectedTechs.length > 0 && (
            <button
              type="button"
              onClick={() => onTechsChange([])}
              className="text-xs text-brand-600 dark:text-brand-400 hover:underline font-medium cursor-pointer"
            >
              Bỏ chọn tất cả ({selectedTechs.length})
            </button>
          )}
        </div>

        {availableTechs.length === 0 ? (
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-dashed border-slate-200 dark:border-slate-700 text-xs text-slate-400">
            Hiện chưa có thẻ công nghệ nào trong cơ sở dữ liệu.
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            {availableTechs.map((tech) => {
              const isSelected = selectedTechs.some((t) => t.toLowerCase() === tech.toLowerCase());
              return (
                <button
                  key={tech}
                  type="button"
                  onClick={() => toggleTech(tech)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-brand-600 text-white border-brand-600 shadow-xs'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-brand-400 hover:bg-slate-50 dark:hover:bg-slate-700/60'
                  }`}
                >
                  {isSelected ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Plus className="w-3.5 h-3.5 text-slate-400" />
                  )}
                  <span>{tech}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
