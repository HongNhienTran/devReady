import React, { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import clsx from 'clsx';

interface QuestionBankPaginationProps {
  currentPage: number; // 0-based
  totalPages: number;
  totalElements: number;
  pageSize: number;
  currentCount: number;
  isLoading?: boolean;
  onPageChange: (page: number) => void;
}

type PageToken = number | 'ellipsis-left' | 'ellipsis-right';

/**
 * Tạo dãy nút số trang kèm dấu "..." gọn gàng (VD: 1  2  3  ...  50)
 */
function buildPageTokens(currentPageOneBased: number, totalPages: number): PageToken[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }

  if (currentPageOneBased <= 3) {
    return [1, 2, 3, 'ellipsis-right', totalPages];
  }

  if (currentPageOneBased === 4) {
    return [1, 2, 3, 4, 5, 'ellipsis-right', totalPages];
  }

  if (currentPageOneBased >= totalPages - 2) {
    return [1, 'ellipsis-left', totalPages - 2, totalPages - 1, totalPages];
  }

  if (currentPageOneBased === totalPages - 3) {
    return [
      1,
      'ellipsis-left',
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }

  return [
    1,
    'ellipsis-left',
    currentPageOneBased - 1,
    currentPageOneBased,
    currentPageOneBased + 1,
    'ellipsis-right',
    totalPages,
  ];
}

export const QuestionBankPagination: React.FC<QuestionBankPaginationProps> = ({
  currentPage,
  totalPages,
  totalElements,
  pageSize,
  currentCount,
  isLoading = false,
  onPageChange,
}) => {
  const safeTotalPages = Math.max(1, totalPages);
  const currentOneBased = currentPage + 1;

  const startItem = totalElements === 0 ? 0 : currentPage * pageSize + 1;
  const endItem =
    totalElements === 0
      ? 0
      : Math.min(totalElements, currentPage * pageSize + currentCount);

  const tokens = useMemo(
    () => buildPageTokens(currentOneBased, safeTotalPages),
    [currentOneBased, safeTotalPages]
  );

  if (totalElements === 0) return null;

  return (
    <nav
      aria-label="Phân trang danh sách câu hỏi"
      className="bg-[#FFFFFF] rounded-[20px] border border-[#E2ECF5] shadow-[0_4px_20px_rgba(15,42,74,0.04)] px-6 py-4"
    >
      {/* Top Meta Row */}
      <div className="flex items-center justify-between gap-4 text-[14px] text-[#55697E] pb-3.5 border-b border-[#EDF2F7]">
        <span>
          Hiển thị {startItem.toLocaleString('vi-VN')}–{endItem.toLocaleString('vi-VN')} trong{' '}
          {totalElements.toLocaleString('vi-VN')} câu hỏi
        </span>

        <span className="shrink-0 font-medium text-[#55697E]">
          {pageSize} / trang
        </span>
      </div>

      {/* Bottom Page Selector Pills */}
      <div className="pt-4 flex items-center justify-center gap-2 flex-wrap">
        {/* Previous Page */}
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={isLoading || currentPage <= 0}
          aria-label="Trang trước"
          className="h-9 px-4 rounded-full border border-[#DCE5F0] bg-[#FFFFFF] text-[#55697E] hover:border-[#96BADA] hover:text-[#152B43] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center transition cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" strokeWidth={2} />
        </button>

        {/* Page Number Pills */}
        {tokens.map((token) => {
          if (token === 'ellipsis-left' || token === 'ellipsis-right') {
            return (
              <span
                key={token}
                aria-hidden="true"
                className="px-1.5 text-[14px] font-medium text-[#55697E] select-none"
              >
                ...
              </span>
            );
          }

          const pageIdx = token - 1;
          const isActive = pageIdx === currentPage;

          return (
            <button
              key={token}
              type="button"
              disabled={isLoading}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => {
                if (!isActive) onPageChange(pageIdx);
              }}
              className={clsx(
                'min-w-[38px] h-9 px-3.5 rounded-full text-[14px] inline-flex items-center justify-center transition cursor-pointer disabled:cursor-not-allowed',
                isActive
                  ? 'bg-[#111827] text-[#FFFFFF] font-semibold border border-[#111827] shadow-xs'
                  : 'bg-[#FFFFFF] text-[#334155] font-medium border border-[#DCE5F0] hover:border-[#84AED1] hover:bg-[#F5F9FD]'
              )}
            >
              {token.toLocaleString('vi-VN')}
            </button>
          );
        })}

        {/* Next Page */}
        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={isLoading || currentPage >= safeTotalPages - 1}
          aria-label="Trang sau"
          className="h-9 px-4 rounded-full border border-[#DCE5F0] bg-[#FFFFFF] text-[#55697E] hover:border-[#96BADA] hover:text-[#152B43] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center transition cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" strokeWidth={2} />
        </button>
      </div>
    </nav>
  );
};
