import React from 'react';
import { MoveUp, MoveDown, Trash2, Plus } from 'lucide-react';
import { FlashcardCardItem } from '@/types';

interface FlashcardSetEditorTabProps {
  cards: FlashcardCardItem[];
  onUpdateCard: (index: number, field: 'term' | 'definition', value: string) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onDeleteCard: (index: number) => void;
  onAddBlankCard: () => void;
}

export const FlashcardSetEditorTab: React.FC<FlashcardSetEditorTabProps> = ({
  cards,
  onUpdateCard,
  onMoveUp,
  onMoveDown,
  onDeleteCard,
  onAddBlankCard,
}) => {
  return (
    <div className="max-w-5xl mx-auto space-y-2.5">
      {cards.map((card, idx) => (
        <div
          key={idx}
          className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs hover:border-blue-300 transition"
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded bg-slate-100 text-[11px] font-bold text-slate-600 font-mono">
                #{idx + 1}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Thẻ flashcard
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onMoveUp(idx)}
                disabled={idx === 0}
                title="Di chuyển lên"
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-20 cursor-pointer"
              >
                <MoveUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onMoveDown(idx)}
                disabled={idx === cards.length - 1}
                title="Di chuyển xuống"
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-20 cursor-pointer"
              >
                <MoveDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDeleteCard(idx)}
                title="Xóa thẻ"
                className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
            {/* Front: Term */}
            <div className="md:col-span-4">
              <input
                type="text"
                value={card.term}
                onChange={(e) => onUpdateCard(idx, 'term', e.target.value)}
                placeholder="Thuật ngữ / Câu hỏi..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
            </div>

            {/* Back: Definition */}
            <div className="md:col-span-8">
              <textarea
                rows={2}
                value={card.definition}
                onChange={(e) => onUpdateCard(idx, 'definition', e.target.value)}
                placeholder="Định nghĩa / Giải thích chi tiết..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none resize-y"
              />
            </div>
          </div>
        </div>
      ))}

      {/* Dashed Add Card Slot */}
      <button
        type="button"
        onClick={onAddBlankCard}
        className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-white py-3 text-xs font-semibold text-slate-600 hover:border-blue-400 hover:text-blue-600 transition cursor-pointer"
      >
        <Plus className="h-4 w-4" />
        <span>Thêm thẻ mới (#{cards.length + 1})</span>
      </button>
    </div>
  );
};
