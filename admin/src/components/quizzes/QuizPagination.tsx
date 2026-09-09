import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface QuizPaginationProps {
  currentPage: number;
  totalPages: number;
  totalElements: number;
  isLoading: boolean;
  onPageChange: (page: number) => void;
}

export const QuizPagination: React.FC<QuizPaginationProps> = ({
  currentPage,
  totalPages,
  totalElements,
  isLoading,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  return (
    <Card className="p-3.5 bg-white border-slate-200 flex items-center justify-between text-xs text-slate-500 shadow-xs">
      <span>
        Trang <strong className="text-slate-900">{currentPage + 1}</strong> trên <strong className="text-slate-900">{totalPages}</strong> trang ({totalElements} câu hỏi)
      </span>

      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={currentPage === 0 || isLoading}
          onClick={() => onPageChange(Math.max(0, currentPage - 1))}
          leftIcon={<ChevronLeft className="w-3.5 h-3.5" />}
          className="h-8 text-xs border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
        >
          Trước
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={currentPage >= totalPages - 1 || isLoading}
          onClick={() => onPageChange(currentPage + 1)}
          rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
          className="h-8 text-xs border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
        >
          Tiếp theo
        </Button>
      </div>
    </Card>
  );
};
