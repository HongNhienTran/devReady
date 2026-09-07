import React from 'react';
import { Trash2, Edit3, ChevronDown, ChevronUp, Sparkles, Code } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { QuizQuestionItem } from '@/types';

interface QuizQuestionCardProps {
  quiz: QuizQuestionItem;
  index: number;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export const QuizQuestionCard: React.FC<QuizQuestionCardProps> = ({
  quiz,
  index,
  isExpanded,
  onToggleExpand,
  onEdit,
  onDelete,
}) => {
  return (
    <Card className="space-y-3.5 bg-white border-slate-200 hover:border-blue-300 transition-all shadow-2xs">
      {/* Question Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100">
            {quiz.technology || 'Chung'}
          </span>
          <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            {quiz.level || 'ALL'}
          </span>
          <span className="text-xs text-slate-400">
            Câu #{index + 1}
          </span>
        </div>

        <div className="flex items-center gap-1 self-end sm:self-auto">
          <button
            type="button"
            onClick={onToggleExpand}
            className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-slate-50 transition cursor-pointer"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" /> Thu gọn
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" /> Xem đáp án
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onEdit}
            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-50 transition cursor-pointer"
            title="Chỉnh sửa câu hỏi"
          >
            <Edit3 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onDelete}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
            title="Xóa câu hỏi khỏi DB"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Question Prompt */}
      <div>
        <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
          {quiz.questionText}
        </h3>
      </div>

      {/* Answer Summary preview */}
      {quiz.answerSummary && (
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
          <strong className="text-slate-900">Tóm tắt: </strong>
          {quiz.answerSummary}
        </div>
      )}

      {/* Expanded Detailed Answer & Code */}
      {isExpanded && (
        <div className="space-y-3 pt-1 animate-fadeIn">
          {quiz.answerDetail && (
            <div className="space-y-1">
              <p className="text-xs font-bold text-blue-600 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Giải thích chi tiết:
              </p>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 leading-relaxed whitespace-pre-line">
                {quiz.answerDetail}
              </div>
            </div>
          )}

          {quiz.codeExamples && (
            <div className="space-y-1">
              <p className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                <Code className="w-3.5 h-3.5" /> Ví dụ code:
              </p>
              <pre className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-emerald-300 overflow-x-auto">
                <code>{quiz.codeExamples}</code>
              </pre>
            </div>
          )}
        </div>
      )}
    </Card>
  );
};
