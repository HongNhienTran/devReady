import React, { useEffect, useRef } from 'react';
import { MoveUp, MoveDown, Trash2, Plus } from 'lucide-react';
import { FlashcardCardItem } from '@/types';

// Component phụ giúp Textarea tự động giãn chiều cao
interface AutoResizeTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  value: string;
}

const AutoResizeTextarea: React.FC<AutoResizeTextareaProps> = ({ value, className, ...props }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      // Đặt lại height về auto trước để tính toán lại chiều cao khi xóa bớt text
      textareaRef.current.style.height = 'auto';
      // Cập nhật height bằng chính scrollHeight của phần tử
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [value]);

  return (
    <textarea
      ref={textareaRef}
      value={value}
      // Thêm resize-none để chặn kéo góc và overflow-hidden để ẩn thanh cuộn
      className={`${className} resize-none overflow-hidden`}
      {...props}
    />
  );
};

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

          <div className="flex flex-col gap-2.5 md:flex-row">
            {/* Front: Term */}
            <div className="md:w-fit md:min-w-[30%] lg:min-w-[35%]">
              <AutoResizeTextarea
                rows={1}
                value={card.term}
                onChange={(e) => onUpdateCard(idx, 'term', e.target.value)}
                placeholder="Thuật ngữ / Câu hỏi..."
                // Lược bỏ resize-y ở className vì đã được xử lý bên trong AutoResizeTextarea
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-900 placeholder:text-slate-400 focus:border-[#2B6377] focus:outline-none"
              />
            </div>

            {/* Back: Definition */}
            <div className="flex-1">
              <AutoResizeTextarea
                rows={1} // Đổi row về 1 để gọn gàng khi chưa có chữ, nó sẽ tự giãn ra khi nhập
                value={card.definition}
                onChange={(e) => onUpdateCard(idx, 'definition', e.target.value)}
                placeholder="Định nghĩa / Giải thích chi tiết..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#2B6377] focus:outline-none"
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