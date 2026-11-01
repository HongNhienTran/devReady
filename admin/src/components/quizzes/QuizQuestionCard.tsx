import React from 'react';
import { Trash2, Edit3, ChevronDown, ChevronUp, Sparkles, Code } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { QuizQuestionItem } from '@/types';
import { parseCodeSnippet } from '@/utils/codeSnippetUtils';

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
          <span className="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-slate-100 text-slate-700">
            {quiz.level || 'level'}
          </span>
          {quiz.targetPositions && (
            <span className="px-2 py-0.5 rounded-lg text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200/60">
              {quiz.targetPositions}
            </span>
          )}
          {quiz.externalId && (
            <span className="text-[10px] text-slate-400 font-mono">
              {quiz.externalId}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 self-end sm:self-auto">
          <button
            onClick={onEdit}
            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
            title="Chỉnh sửa câu hỏi"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            onClick={onDelete}
            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
            title="Xóa câu hỏi"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            onClick={onToggleExpand}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition ml-1"
          >
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Question Content */}
      <div className="flex items-start gap-3">
        <span className="flex items-center justify-center w-6 h-6 rounded-lg bg-blue-100/70 text-blue-700 font-bold text-xs shrink-0 mt-0.5">
          {index + 1}
        </span>
        <div className="space-y-1.5 flex-1">
          <h4 className="text-sm font-bold text-slate-900 leading-snug">
            {quiz.questionText}
          </h4>
          {quiz.answerSummary && (
            <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
              <span className="font-semibold text-slate-700">Tóm tắt: </span>
              {quiz.answerSummary}
            </p>
          )}
        </div>
      </div>

      {/* Expanded Details */}
      {isExpanded && (
        <div className="pt-3 border-t border-slate-100 space-y-3">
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

          {(() => {
            const snippet = parseCodeSnippet(quiz.codeSnippet, quiz.technology);
            if (!snippet.code) return null;
            return (
              <div className="space-y-1">
                <p className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                  <Code className="w-3.5 h-3.5" /> Đoạn code minh họa ({snippet.lang.toUpperCase()}):
                </p>
                <pre className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-emerald-300 overflow-x-auto">
                  <code>{snippet.code}</code>
                </pre>
              </div>
            );
          })()}
        </div>
      )}
    </Card>
  );
};
