import React from 'react';
import { Layers, CheckCircle2, AlertTriangle, Trash2, Users } from 'lucide-react';
import { FlashcardSetItem } from '@/types';

interface FlashcardSetCardProps {
  set: FlashcardSetItem;
  onNavigateDetail: (id: string) => void;
  onDelete: (set: FlashcardSetItem) => void;
}

export const FlashcardSetCard: React.FC<FlashcardSetCardProps> = ({
  set,
  onNavigateDetail,
  onDelete,
}) => {
  const totalCards = set.total || set.cardsCount || 0;
  const attemptCount = set.attemptCount ?? 0;
  const canDelete = attemptCount === 0;

  return (
    <div className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:border-blue-300 hover:shadow-md cursor-pointer" 
           onClick={() => onNavigateDetail(set.id)}>
      {/* Top Row: Tags */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3 ">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700 border border-blue-100">
              {set.topic || 'General'}
            </span>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
              {set.targetPosition || 'All Levels'}
            </span>
          </div>
        </div>

        {/* Set Title */}
        <h3
          onClick={() => onNavigateDetail(set.id)}
          className="text-base font-bold text-slate-900 line-clamp-2 hover:text-blue-600 cursor-pointer transition leading-snug"
          title={set.title}
        >
          {set.title}
        </h3>

        {/* Card Count & Requirement */}
        <div className="mt-3 flex items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
            <Layers className="h-3.5 w-3.5 text-blue-600" />
            {totalCards} thẻ
          </span>

          

          {totalCards >= 5 ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
              <CheckCircle2 className="h-3 w-3" /> Đạt chuẩn (≥ 5 thẻ)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
              <AlertTriangle className="h-3 w-3" /> Cần bổ sung thêm thẻ
            </span>
          )}
        </div>
        
      </div>

      {/* Bottom Action Footer */}
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
        <span className="inline-flex items-center gap-1 text-xs font-bold   px-2.5 py-1 rounded-lg">
            <Users className="h-3.5 w-3.5 text-indigo-600" />
            {set.attemptCount ?? 0} lượt tham gia
          </span>
        <button
          onClick={(event) => {
            event.stopPropagation();
            if (canDelete) onDelete(set);
          }}
          disabled={!canDelete}
          className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 transition cursor-pointer disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent"
          title={canDelete ? 'Xóa bộ thẻ này' : 'Không thể xóa vì bộ thẻ đã có lượt tham gia'}
        >
          <Trash2 className="h-4 w-4" />
        </button>

       
      </div>
    </div>
  );
};
