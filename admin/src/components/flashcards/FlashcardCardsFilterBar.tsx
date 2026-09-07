import React from 'react';
import { Search, RefreshCw, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export type CardSortOption = 'NEWEST' | 'OLDEST' | 'TERM_AZ' | 'TERM_ZA';

interface FlashcardCardsFilterBarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  selectedTech: string;
  onTechChange: (val: string) => void;
  selectedPosition: string;
  onPositionChange: (val: string) => void;
  sortBy: CardSortOption;
  onSortChange: (val: CardSortOption) => void;
  onRefresh: () => void;
  onAddNewCard: () => void;
}

export const FlashcardCardsFilterBar: React.FC<FlashcardCardsFilterBarProps> = ({
  searchQuery,
  onSearchChange,
  selectedTech,
  onTechChange,
  selectedPosition,
  onPositionChange,
  sortBy,
  onSortChange,
  onRefresh,
  onAddNewCard,
}) => {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
      {/* Search */}
      <div className="relative flex-1">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Tìm thẻ theo thuật ngữ, định nghĩa, công nghệ..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 transition"
        />
      </div>

      {/* Filter Dropdowns */}
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={selectedTech}
          onChange={(e) => onTechChange(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none"
        >
          <option value="ALL">Tất cả chủ đề</option>
          <option value="Java">Java</option>
          <option value="Spring Boot">Spring Boot</option>
          <option value="React">React</option>
          <option value="TypeScript">TypeScript</option>
          <option value="DevOps">DevOps</option>
          <option value="Database">Database</option>
          <option value="System Design">System Design</option>
        </select>

        <select
          value={selectedPosition}
          onChange={(e) => onPositionChange(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none"
        >
          <option value="ALL">Tất cả vị trí</option>
          <option value="BACKEND_DEVELOPER">Backend</option>
          <option value="FRONTEND_DEVELOPER">Frontend</option>
          <option value="FULLSTACK_DEVELOPER">Fullstack</option>
          <option value="DEVOPS_ENGINEER">DevOps</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as CardSortOption)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none"
        >
          <option value="NEWEST">Mới nhất</option>
          <option value="OLDEST">Cũ nhất</option>
          <option value="TERM_AZ">Thuật ngữ A-Z</option>
          <option value="TERM_ZA">Thuật ngữ Z-A</option>
        </select>

        <button
          onClick={onRefresh}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition cursor-pointer"
          title="Tải lại"
        >
          <RefreshCw className="h-4 w-4" />
        </button>

        <Button
          variant="primary"
          size="sm"
          onClick={onAddNewCard}
          className="flex items-center gap-1.5 text-xs h-9 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Thêm thẻ mới</span>
        </Button>
      </div>
    </div>
  );
};
