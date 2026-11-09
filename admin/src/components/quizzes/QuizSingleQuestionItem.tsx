import React from 'react';
import { Trash2, Eye } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { QuizQuestionItem } from '@/types';
import { formatLevelToVietnamese } from '@/utils/levelUtils';
import { formatPositionToVietnamese } from '@/utils/positionUtils';

interface QuizSingleQuestionItemProps {
  quiz: QuizQuestionItem;
  index?: number;
  onView: () => void;
  onEdit?: () => void;
  onDelete: () => void;
}

export const QuizSingleQuestionItem: React.FC<QuizSingleQuestionItemProps> = ({
  quiz,
  onView,
  onDelete,
}) => {
  return (
    <Card className="p-3 sm:p-2 bg-white border-2 border-blue-200 hover:border-blue-400 transition-all shadow-2xs space-y-2" >
      {/* Question Prompt */}
      <div
        onClick={onView}
        className="cursor-pointer group pt-0.5"
      >
        <h3 className="px-3 text-sm sm:text-base font-bold text-slate-900 leading-relaxed group-hover:text-blue-600 transition-colors">
          {quiz.questionText}
        </h3>
      </div>
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100">
            {quiz.technology || ''}
          </span>
          <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            {formatLevelToVietnamese(quiz.level)}
          </span>
          {quiz.targetPositions && (
            <span
              className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-50 text-slate-600 border border-slate-100 line-clamp-1 max-w-[180px]"
              title={formatPositionToVietnamese(quiz.targetPositions)}
            >
              {formatPositionToVietnamese(quiz.targetPositions)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 self-end sm:self-auto">
          <button
            type="button"
            onClick={onView}
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700 transition cursor-pointer"
            title="Xem chi tiết câu hỏi"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onDelete}
            className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
            title="Xóa câu hỏi khỏi DB"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>


    </Card>
  );
};
