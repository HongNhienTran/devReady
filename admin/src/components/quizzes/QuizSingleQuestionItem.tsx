import React from 'react';
import {
  Trash2,
  Edit3,
  ChevronDown,
  ChevronUp,
  Sparkles,
  CheckCircle2,
  HelpCircle,
  Code2,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { QuizOptionItem, QuizQuestionItem } from '@/types';
import { parseCodeSnippet } from '@/utils/codeSnippet';

interface QuizSingleQuestionItemProps {
  quiz: QuizQuestionItem;
  index: number;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export const QuizSingleQuestionItem: React.FC<QuizSingleQuestionItemProps> = ({
  quiz,
  index,
  isExpanded,
  onToggleExpand,
  onEdit,
  onDelete,
}) => {
  // Normalize options if string array or QuizOptionItem array
  const normalizedOptions: QuizOptionItem[] = React.useMemo(() => {
    if (!quiz.options || quiz.options.length === 0) return [];
    return quiz.options.map((opt, i) => {
      if (typeof opt === 'string') {
        return {
          content: opt,
          isCorrect: quiz.correctOptionIndex === i,
          orderIndex: i + 1,
        };
      }
      return opt as QuizOptionItem;
    });
  }, [quiz.options, quiz.correctOptionIndex]);

  const optionLabels = ['A', 'B', 'C', 'D', 'E', 'F'];

  const parsedSnippet = React.useMemo(() => {
    const raw = quiz.codeSnippet || quiz.codeExamples;
    return parseCodeSnippet(raw, quiz.technology);
  }, [quiz.codeSnippet, quiz.codeExamples, quiz.technology]);

  return (
    <Card className="p-5 bg-white border-slate-200 hover:border-blue-300 transition-all shadow-2xs space-y-4">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100">
            {quiz.technology || 'Chung'}
          </span>
          <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            {quiz.level || 'ALL'}
          </span>
          {quiz.targetPositions && (
            <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-50 text-slate-600 border border-slate-100 line-clamp-1 max-w-[160px]">
              {quiz.targetPositions.replace(/_/g, ' ')}
            </span>
          )}
          <span className="text-xs text-slate-400 font-medium">
            Câu #{index + 1}
          </span>
        </div>

        <div className="flex items-center gap-1 self-end sm:self-auto">
          <button
            type="button"
            onClick={onToggleExpand}
            className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-slate-50 transition cursor-pointer"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" /> Thu gọn
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" /> Xem 4 đáp án & giải thích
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
      <div className="space-y-2">
        <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
          {quiz.questionText}
        </h3>

        {/* Code Snippet if present */}
        {parsedSnippet.code && (
          <div className="rounded-2xl bg-slate-900 overflow-hidden border border-slate-800">
            <div className="flex items-center justify-between px-3 py-1 bg-slate-800/80 border-b border-slate-800">
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Code2 className="w-3 h-3 text-blue-400" />
                {parsedSnippet.lang}
              </span>
            </div>
            <pre className="p-3 text-xs font-mono text-emerald-300 overflow-x-auto leading-relaxed">
              <code>{parsedSnippet.code}</code>
            </pre>
          </div>
        )}
      </div>

      {/* Summary preview if not expanded */}
      {!isExpanded && quiz.answerSummary && (
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
          <strong className="text-slate-900">Tóm tắt: </strong>
          {quiz.answerSummary}
        </div>
      )}

      {/* Expanded 4 Options & Detailed Explanation */}
      {isExpanded && (
        <div className="space-y-4 pt-2 border-t border-slate-100 animate-fadeIn">
          {/* Options Grid */}
          {normalizedOptions.length > 0 && (
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-blue-600" /> Các phương án lựa chọn:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {normalizedOptions.map((opt, optIdx) => (
                  <div
                    key={optIdx}
                    className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs leading-relaxed transition-all ${
                      opt.isCorrect
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-bold ring-2 ring-emerald-500/20'
                        : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${
                        opt.isCorrect
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {optionLabels[optIdx] || optIdx + 1}
                    </span>
                    <div className="flex-1">
                      <span>{opt.content}</span>
                      {opt.isCorrect && (
                        <span className="ml-2 inline-flex items-center gap-0.5 text-[10px] font-black text-emerald-700 uppercase">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Đáp án đúng
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Explanation / Detailed Answer */}
          {(quiz.explanation || quiz.answerDetail) && (
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-blue-600 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Giải thích chi tiết / Phân tích đáp án:
              </p>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 leading-relaxed whitespace-pre-line">
                {quiz.explanation || quiz.answerDetail}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
};
