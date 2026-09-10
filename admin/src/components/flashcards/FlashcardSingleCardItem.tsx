import React from 'react';
import { Edit3, Trash2 } from 'lucide-react';
import { FlashcardItem } from '@/types';
import { InlineCodeText } from '@/components/flashcards/InlineCodeText';

interface FlashcardSingleCardItemProps {
  card: FlashcardItem;
  onEdit: (card: FlashcardItem) => void;
  onDelete: (id: string) => void;
}

export const FlashcardSingleCardItem: React.FC<FlashcardSingleCardItemProps> = ({
  card,
  onEdit,
  onDelete,
}) => {
  const displayTerm = card.term || card.frontQuestion || '';
  const displayDef = card.definition || card.backAnswer || '';
  const displayTech = card.tech || card.technology || 'IT';

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:border-blue-300 hover:shadow-md">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
            {displayTech}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onEdit(card)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
              title="Chỉnh sửa thẻ"
            >
              <Edit3 className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => onDelete(card.id)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
              title="Xóa thẻ"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <h4 className="text-sm font-black text-slate-900"><InlineCodeText text={displayTerm} /></h4>
        <p className="mt-1.5 text-xs text-slate-600 line-clamp-3 leading-relaxed">
          <InlineCodeText text={displayDef} />
        </p>
      </div>
    </div>
  );
};
