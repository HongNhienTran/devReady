import React from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { FlashcardItem } from '@/types';

interface FlashcardSingleCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  card: Partial<FlashcardItem> | null;
  onCardChange: (card: Partial<FlashcardItem> | null) => void;
}

export const FlashcardSingleCardModal: React.FC<FlashcardSingleCardModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  card,
  onCardChange,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={card?.id ? 'Chỉnh Sửa Thẻ Flashcard' : 'Thêm Thẻ Flashcard Mới'}
      maxWidth="lg"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            Thuật ngữ / Câu hỏi mặt trước <span className="text-rose-500">*</span>
          </label>
          <Input
            value={card?.term || card?.frontQuestion || ''}
            onChange={(e) =>
              onCardChange({
                ...card,
                term: e.target.value,
                frontQuestion: e.target.value,
              })
            }
            placeholder="VD: Dependency Injection là gì?"
            className="bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            Định nghĩa / Câu trả lời mặt sau <span className="text-rose-500">*</span>
          </label>
          <textarea
            rows={3}
            value={card?.definition || card?.backAnswer || ''}
            onChange={(e) =>
              onCardChange({
                ...card,
                definition: e.target.value,
                backAnswer: e.target.value,
              })
            }
            placeholder="Nhập giải thích chi tiết..."
            className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            Công nghệ / Nhãn
          </label>
          <Input
            value={card?.tech || card?.technology || ''}
            onChange={(e) =>
              onCardChange({
                ...card,
                tech: e.target.value,
                technology: e.target.value,
              })
            }
            placeholder="VD: Java, React, SQL..."
            className="bg-white"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
          <Button type="button" variant="outline" onClick={onClose} className="cursor-pointer">
            Hủy
          </Button>
          <Button type="submit" variant="primary" className="cursor-pointer">
            {card?.id ? 'Cập nhật thẻ' : 'Lưu thẻ'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
