import React, { useId } from 'react';
import { Search, ArrowUpDown, X, RotateCcw, Plus, Check, Filter } from 'lucide-react';
import { POSITION_SELECT_OPTIONS } from '@/utils/positionUtils';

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
  /** Có truyền: chỉ tìm khi bấm nút Tìm hoặc nhấn Enter (không tìm theo từng ký tự gõ) */
  onSearchSubmit?: () => void;
  /** Từ khóa đang áp dụng; khác với ô nhập thì hiện nút kính lúp, giống nhau thì hiện nút x */
  appliedSearchQuery?: string;
  /** Xoá ô tìm kiếm và áp dụng ngay (mặc định gọi onSearchChange('')) */
  onSearchClear?: () => void;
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
  onSearchSubmit,
  appliedSearchQuery = '',
  onSearchClear,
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
  careerOptions: _careerOptions,
  onReset,
}) => {
  const activeLevelOptions = levelOptions || DEFAULT_LEVEL_OPTIONS;
  const idPrefix = useId();
  const searchInputId = `${idPrefix}-search`;
  const sortSelectId = `${idPrefix}-sort`;
  const careerSelectId = `${idPrefix}-career`;
  const levelLabelId = `${idPrefix}-level`;
  const techLabelId = `${idPrefix}-tech`;

  // Chỉ hiển thị các kỹ năng công nghệ (topic) thực sự tồn tại trong Database của phân hệ hiện tại
  // Giữ nguyên tên topic gốc trong DB (ví dụ HTML&CSS, React, JavaScript) để khi lọc khớp 100% với dữ liệu
  const availableTechs = React.useMemo(() => {
    const rawList = techOptions && techOptions.length > 0 ? techOptions.filter(Boolean) : [];

    const seen = new Set<string>();
    const list: string[] = [];

    for (const raw of rawList) {
      const clean = raw?.trim();
      if (!clean) continue;
      const key = clean.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(clean);
      }
    }

    return list.sort((a, b) => a.localeCompare(b, 'vi'));
  }, [techOptions]);

  // Danh sách Vị trí chuyên môn hiển thị chuẩn theo 8 giá trị Enum Position của hệ thống
  const availableCareers = React.useMemo(() => {
    return POSITION_SELECT_OPTIONS;
  }, []);

  const searchDirty = Boolean(onSearchSubmit) && searchQuery.trim() !== appliedSearchQuery.trim();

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
    // Nếu trang cha cung cấp onReset thì để trang cha reset toàn bộ state (kể cả về trang 1) trong một lần,
    // tránh gọi trùng lặp các setter dẫn tới nhiều lần fetch.
    if (onReset) {
      onReset();
      return;
    }
    onSearchChange?.('');
    onTechsChange([]);
    onCareersChange([]);
    onLevelChange?.('');
    if (onSortChange && sortOptions.length > 0) {
      onSortChange(sortOptions[0].value);
    }
  };

  if (layout === 'vertical') {
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
        {/* Header Bộ lọc */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-brand-600 dark:text-brand-400" aria-hidden="true" />
            <h3 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider">
              Bộ Lọc Tìm Kiếm
            </h3>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetAll}
              className="-my-2 inline-flex min-h-[44px] items-center gap-1 px-1 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Đặt lại</span>
            </button>
          )}
        </div>

        {/* 1. Ô Tìm kiếm */}
        <div className="space-y-1.5">
          <label htmlFor={searchInputId} className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Từ khoá tìm kiếm
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              id={searchInputId}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && onSearchSubmit) {
                  e.preventDefault();
                  onSearchSubmit();
                }
              }}
              placeholder={searchPlaceholder}
              className="w-full h-11 pl-9 pr-11 [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-cancel-button]:hidden rounded-xl bg-slate-50 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-xs font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition shadow-sm placeholder-slate-400"
            />
            {searchDirty ? (
            <button
              type="button"
              onClick={onSearchSubmit}
              className="absolute right-0 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center text-brand-600 hover:text-brand-700 dark:text-brand-400"
              title="Tìm kiếm"
              aria-label="Tìm kiếm"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : searchQuery && (
              <button
                type="button"
                onClick={() => (onSearchClear ? onSearchClear() : onSearchChange?.(''))}
                className="absolute right-0 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                title="Xoá từ khoá"
                aria-label="Xoá từ khoá"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* 2. Dropdown Sắp xếp */}
        {sortOptions.length > 0 && onSortChange && (
          <div className="space-y-1.5">
            <label htmlFor={sortSelectId} className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Sắp xếp theo
            </label>
            <div className="relative">
              <select
                id={sortSelectId}
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value)}
                className="w-full h-11 px-3 pr-8 rounded-xl bg-slate-50 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-xs font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition cursor-pointer shadow-sm"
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
          <label htmlFor={careerSelectId} className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Vị trí chuyên môn
          </label>
          <select
            id={careerSelectId}
            value={selectedCareers[0] || ''}
            onChange={(e) => {
              const val = e.target.value;
              onCareersChange(val ? [val] : []);
            }}
            className="w-full h-11 px-3 pr-8 rounded-xl bg-slate-50 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-xs font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition cursor-pointer shadow-sm"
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
            <span id={levelLabelId} className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {levelLabel}
            </span>
            <div role="group" aria-labelledby={levelLabelId} className="flex flex-wrap gap-1.5">
              {activeLevelOptions.map((opt) => {
                const isSelected = (level || '') === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onLevelChange(opt.value)}
                    aria-pressed={isSelected}
                    className={`min-h-[44px] lg:min-h-[32px] px-3 py-1.5 rounded-xl text-xs font-medium transition border cursor-pointer ${
                      isSelected
                        ? 'bg-brand-50 dark:bg-brand-950/70 border-brand-500 text-brand-700 dark:text-brand-300 font-bold shadow-sm'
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
            <span id={techLabelId} className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Kỹ năng công nghệ
            </span>
            {selectedTechs.length > 0 && (
              <button
                type="button"
                onClick={() => onTechsChange([])}
                className="-my-2 inline-flex min-h-[44px] items-center px-1 text-[11px] text-brand-600 dark:text-brand-400 hover:underline font-medium cursor-pointer"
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
            <div role="group" aria-labelledby={techLabelId} className="flex flex-wrap items-center gap-1.5 lg:max-h-48 lg:overflow-y-auto lg:pr-1">
              {availableTechs.map((tech) => {
                const isSelected = selectedTechs.some((t) => t.toLowerCase() === tech.toLowerCase());
                return (
                  <button
                    key={tech}
                    type="button"
                    onClick={() => toggleTech(tech)}
                    aria-pressed={isSelected}
                    className={`inline-flex min-h-[44px] lg:min-h-[28px] items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer border ${
                      isSelected
                        ? 'bg-brand-600 text-white border-brand-600 font-semibold shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-brand-400'
                    }`}
                  >
                    {isSelected ? (
                      <Check className="w-3 h-3" aria-hidden="true" />
                    ) : (
                      <Plus className="w-3 h-3 text-slate-400" aria-hidden="true" />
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
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            id={searchInputId}
            type="search"
            aria-label="Từ khoá tìm kiếm"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && onSearchSubmit) {
                  e.preventDefault();
                  onSearchSubmit();
                }
              }}
            placeholder={searchPlaceholder}
            className="w-full h-11 pl-10 pr-11 [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-cancel-button]:hidden rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition shadow-sm placeholder-slate-400"
          />
          {searchDirty ? (
            <button
              type="button"
              onClick={onSearchSubmit}
              className="absolute right-0 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center text-brand-600 hover:text-brand-700 dark:text-brand-400"
              title="Tìm kiếm"
              aria-label="Tìm kiếm"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : searchQuery && (
            <button
              type="button"
              onClick={() => (onSearchClear ? onSearchClear() : onSearchChange?.(''))}
              className="absolute right-0 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              title="Xoá từ khoá"
              aria-label="Xoá từ khoá"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Dropdown Sắp xếp */}
        {sortOptions.length > 0 && onSortChange && (
          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor={sortSelectId} className="text-xs font-semibold text-slate-500 dark:text-slate-400 hidden sm:flex items-center gap-1">
              <ArrowUpDown className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" aria-hidden="true" />
              <span>Sắp xếp:</span>
            </label>
            <select
              id={sortSelectId}
              aria-label="Sắp xếp theo"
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
            <RotateCcw className="w-3.5 h-3.5 text-brand-600" aria-hidden="true" />
            <span>Đặt lại</span>
          </button>
        )}
      </div>

      {/* 2. Hàng giữa: Vị trí chuyên môn & Mức độ */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 pt-4 border-t border-slate-200 dark:border-slate-800">
        {/* Vị trí chuyên môn */}
        <div className="md:col-span-6 space-y-2">
          <label htmlFor={careerSelectId} className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
            Vị trí chuyên môn
          </label>
          <div className="relative">
            <select
              id={careerSelectId}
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
            <span id={levelLabelId} className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
              {levelLabel}
            </span>
            <div role="radiogroup" aria-labelledby={levelLabelId} className="flex items-center flex-wrap gap-2 pt-0.5">
              {activeLevelOptions.map((opt) => {
                const isSelected = (level || '') === opt.value;
                return (
                  <label
                    key={opt.value}
                    className={`inline-flex min-h-[44px] items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium cursor-pointer transition-all duration-200 border has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500 ${
                      isSelected
                        ? 'bg-brand-50 dark:bg-brand-950/70 border-brand-500 text-brand-700 dark:text-brand-300 font-semibold shadow-sm'
                        : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`${idPrefix}-level-radio`}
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
          <span id={techLabelId} className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
            Kỹ năng công nghệ
          </span>
          {selectedTechs.length > 0 && (
            <button
              type="button"
              onClick={() => onTechsChange([])}
              className="-my-2 inline-flex min-h-[44px] items-center px-1 text-xs text-brand-600 dark:text-brand-400 hover:underline font-medium cursor-pointer"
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
          <div role="group" aria-labelledby={techLabelId} className="flex flex-wrap items-center gap-2 pt-0.5">
            {availableTechs.map((tech) => {
              const isSelected = selectedTechs.some((t) => t.toLowerCase() === tech.toLowerCase());
              return (
                <button
                  key={tech}
                  type="button"
                  onClick={() => toggleTech(tech)}
                  aria-pressed={isSelected}
                  className={`inline-flex min-h-[44px] lg:min-h-[32px] items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-brand-400 hover:bg-slate-50 dark:hover:bg-slate-700/60'
                  }`}
                >
                  {isSelected ? (
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Plus className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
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
