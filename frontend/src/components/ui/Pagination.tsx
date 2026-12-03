import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

type PageItem = number | 'ellipsis-start' | 'ellipsis-end';

/**
 * Rút gọn danh sách trang: luôn hiện trang đầu, trang cuối và các trang lân cận trang hiện tại.
 * Ví dụ (trang 6/12, siblings = 1): 1 … 5 6 7 … 12
 */
const buildPageItems = (currentPage: number, totalPages: number, siblings: number): PageItem[] => {
  const totalSlots = siblings * 2 + 5;
  if (totalPages <= totalSlots) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const start = Math.max(2, currentPage - siblings);
  const end = Math.min(totalPages - 1, currentPage + siblings);
  const items: PageItem[] = [1];

  if (start > 2) items.push('ellipsis-start');
  for (let page = start; page <= end; page += 1) items.push(page);
  if (end < totalPages - 1) items.push('ellipsis-end');
  items.push(totalPages);

  return items;
};

const baseButton =
  'inline-flex h-11 min-w-[44px] items-center justify-center rounded-xl px-2 text-sm font-bold transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-40';

export const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange, className = '' }) => {
  if (totalPages <= 1) return null;

  // Mobile: chỉ 1 trang lân cận để vừa 320px; từ sm trở lên hiển thị rộng hơn
  const compactItems = buildPageItems(currentPage, totalPages, 0);
  const fullItems = buildPageItems(currentPage, totalPages, 1);

  const renderItems = (items: PageItem[]) =>
    items.map((item) =>
      typeof item === 'number' ? (
        <button
          key={item}
          type="button"
          onClick={() => onPageChange(item)}
          aria-label={`Trang ${item}`}
          aria-current={currentPage === item ? 'page' : undefined}
          className={`${baseButton} ${
            currentPage === item
              ? 'bg-brand-600 text-white'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
          }`}
        >
          {item}
        </button>
      ) : (
        <span key={item} aria-hidden="true" className="inline-flex h-11 min-w-[16px] sm:min-w-[24px] items-center justify-center text-sm text-slate-400">
          …
        </span>
      ),
    );

  return (
    <nav aria-label="Phân trang" className={`flex max-w-full flex-wrap items-center justify-center gap-1 sm:gap-2 ${className}`}>
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        aria-label="Trang trước"
        className={`${baseButton} border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800`}
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>

      <div className="flex items-center gap-1 sm:hidden">{renderItems(compactItems)}</div>
      <div className="hidden items-center gap-2 sm:flex">{renderItems(fullItems)}</div>

      <button
        type="button"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        aria-label="Trang sau"
        className={`${baseButton} border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800`}
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
};
