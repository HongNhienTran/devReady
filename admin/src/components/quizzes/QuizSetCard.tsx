import React from 'react';
import { Clock, HelpCircle, CheckCircle2, Trash2, Calendar } from 'lucide-react';
import { QuizSetItem } from '@/types';

interface QuizSetCardProps {
  quizSet: QuizSetItem;
  onNavigateDetail: (id: string) => void;
  onDelete: (quizSet: QuizSetItem) => void;
}

const formatPosition = (pos?: string) => {
  if (!pos) return 'Tất cả vị trí';
  return pos
    .replace('_DEVELOPER', ' Dev')
    .replace('_ENGINEER', ' Eng')
    .replace('_', ' ');
};

export const QuizSetCard: React.FC<QuizSetCardProps> = ({
  quizSet,
  onNavigateDetail,
  onDelete,
}) => {
  const questionsCount =
    quizSet.totalQuestions ||
    quizSet.total ||
    quizSet.questionsCount ||
    quizSet.questions?.length ||
    0;

  return (
    <div
      onClick={() => onNavigateDetail(quizSet.id)}
      className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:border-blue-300 hover:shadow-md cursor-pointer"
    >
      {/* Top Row: Tags */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700 border border-blue-100">
              {quizSet.topic || 'Chung'}
            </span>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
              {formatPosition(quizSet.targetPosition)}
            </span>
            {quizSet.level && (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 border border-slate-200">
                {quizSet.level}
              </span>
            )}
          </div>
        </div>

        {/* Title */}
        <h3
          className="text-base font-bold text-slate-900 line-clamp-2 group-hover:text-blue-600 transition leading-snug"
          title={quizSet.title}
        >
          {quizSet.title}
        </h3>

        {/* Meta Stats Chips */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
            <HelpCircle className="h-3.5 w-3.5 text-blue-600" />
            {questionsCount} câu hỏi
          </span>

          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-200/80">
            <Clock className="h-3 w-3 text-slate-400" />
            {quizSet.durationMinutes} phút
          </span>

          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
            Điểm đạt: {quizSet.passingScore || 70}%
          </span>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
        <span className="inline-flex items-center gap-1 text-xs text-slate-400">
          <Calendar className="h-3.5 w-3.5 text-slate-400" />
          {quizSet.createdAt ? new Date(quizSet.createdAt).toLocaleDateString('vi-VN') : 'Mới tạo'}
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(quizSet);
          }}
          className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 transition cursor-pointer"
          title="Xóa bộ đề thi này"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
