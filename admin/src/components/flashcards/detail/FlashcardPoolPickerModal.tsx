import React, { useState, useMemo } from 'react';
import { Search, CheckSquare, Square } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { FlashcardItem } from '@/types';
import { InlineCodeText } from '@/components/flashcards/InlineCodeText';

interface FlashcardPoolPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  poolCards: FlashcardItem[];
  isLoadingPool: boolean;
  onConfirm: (selectedCardIds: string[]) => void;
}

export const FlashcardPoolPickerModal: React.FC<FlashcardPoolPickerModalProps> = ({
  isOpen,
  onClose,
  title,
  poolCards,
  isLoadingPool,
  onConfirm,
}) => {
  const [pickerSearch, setPickerSearch] = useState('');
  const [selectedPoolCardIds, setSelectedPoolCardIds] = useState<Set<string>>(new Set());

  const toggleSelectPoolCard = (id: string) => {
    setSelectedPoolCardIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const filteredPoolCards = useMemo(() => {
    if (!pickerSearch.trim()) return poolCards;
    const q = pickerSearch.toLowerCase();
    return poolCards.filter((c) => {
      const term = (c.term || c.frontQuestion || '').toLowerCase();
      const def = (c.definition || c.backAnswer || '').toLowerCase();
      return term.includes(q) || def.includes(q);
    });
  }, [poolCards, pickerSearch]);

  const handleConfirm = () => {
    onConfirm(Array.from(selectedPoolCardIds));
    setSelectedPoolCardIds(new Set());
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Chọn Thẻ Từ Kho Thẻ Lẻ"
      maxWidth="3xl"
    >
      <div className="space-y-3">
        <p className="text-xs text-slate-500">
          Chọn các thẻ có sẵn trong hệ thống để đưa vào bộ thẻ <strong>"{title}"</strong>.
        </p>

        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <Input
            value={pickerSearch}
            onChange={(e) => setPickerSearch(e.target.value)}
            placeholder="Tìm kiếm theo thuật ngữ hoặc định nghĩa..."
            className="pl-8 bg-white text-xs"
          />
        </div>

        <div className="max-h-[300px] overflow-y-auto space-y-1.5 rounded-xl border border-slate-200 p-2">
          {isLoadingPool ? (
            <div className="flex h-32 items-center justify-center text-xs text-slate-500">
              Đang tải danh sách thẻ...
            </div>
          ) : filteredPoolCards.length === 0 ? (
            <div className="flex h-32 items-center justify-center text-xs text-slate-400">
              Không tìm thấy thẻ nào phù hợp.
            </div>
          ) : (
            filteredPoolCards.map((c) => {
              const isSelected = selectedPoolCardIds.has(c.id);
              const displayTerm = c.term || c.frontQuestion || '';
              const displayDef = c.definition || c.backAnswer || '';
              return (
                <div
                  key={c.id}
                  onClick={() => toggleSelectPoolCard(c.id)}
                  className={`flex items-start gap-2.5 rounded-lg border p-2.5 transition cursor-pointer ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50/60 shadow-2xs'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="mt-0.5 text-blue-600">
                    {isSelected ? (
                      <CheckSquare className="h-4 w-4 text-blue-600" />
                    ) : (
                      <Square className="h-4 w-4 text-slate-300" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-900"><InlineCodeText text={displayTerm} /></p>
                    <p className="mt-0.5 text-[11px] text-slate-600 line-clamp-2"><InlineCodeText text={displayDef} /></p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-200">
          <span className="text-xs font-semibold text-slate-600">
            Đã chọn: <strong className="text-blue-600">{selectedPoolCardIds.size} thẻ</strong>
          </span>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Hủy
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleConfirm}
              disabled={selectedPoolCardIds.size === 0}
            >
              Thêm {selectedPoolCardIds.size} Thẻ Vào Bộ
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
