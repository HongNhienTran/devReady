import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import clsx from 'clsx';
import { Button } from '@/components/ui/Button';

interface AdminPaginationProps {
  currentPage: number; // 0-based
  totalPages: number;
  totalElements: number;
  itemLabel?: string;
  isLoading?: boolean;
  onPageChange: (page: number) => void;
  className?: string;
}

export const AdminPagination: React.FC<AdminPaginationProps> = ({
  currentPage,
  totalPages,
  totalElements,
  itemLabel = 'mục',
  isLoading = false,
  onPageChange,
  className,
}) => {
  if (totalElements <= 0) return null;

  const safeTotalPages = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(0, currentPage), safeTotalPages - 1);

  return (
    <div
      className={clsx(
        'p-3.5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-slate-500',
        className
      )}
    >
      <span>
        Trang <strong className="text-slate-900">{safePage + 1}</strong> trên tổng số{' '}
        <strong className="text-slate-900">{safeTotalPages}</strong> trang (
        {totalElements.toLocaleString('vi-VN')} {itemLabel})
      </span>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={safePage === 0 || isLoading}
          onClick={() => onPageChange(Math.max(0, safePage - 1))}
          leftIcon={<ChevronLeft className="w-3.5 h-3.5" />}
          className="h-8 text-xs border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
        >
          Trước
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={safePage >= safeTotalPages - 1 || isLoading}
          onClick={() => onPageChange(Math.min(safeTotalPages - 1, safePage + 1))}
          rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
          className="h-8 text-xs border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
        >
          Tiếp theo
        </Button>
      </div>
    </div>
  );
};
