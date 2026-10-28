import React, { useState, useMemo } from 'react';
import { Search, CheckSquare, Square, Eye, ArrowLeft, Trash2, Library } from 'lucide-react';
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
  const [isPreviewMode, setIsPreviewMode] = useState(false);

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

  const selectedCards = useMemo(() => {
    return poolCards.filter((c) => selectedPoolCardIds.has(c.id));
  }, [poolCards, selectedPoolCardIds]);

  const isNoCardsSelected = selectedPoolCardIds.size === 0;

  const handleCloseModal = () => {
    setIsPreviewMode(false);
    onClose();
  };

  const handleConfirm = () => {
    onConfirm(Array.from(selectedPoolCardIds));
    setSelectedPoolCardIds(new Set());
    setIsPreviewMode(false);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleCloseModal}
      title={isPreviewMode ? 'Xem trước các thẻ đã chọn' : 'Chọn từ kho thẻ lẻ'}
      maxWidth="3xl"
      className="h-[640px] max-h-[90vh] flex flex-col"
    >
      <div className="flex-1 min-h-0 flex flex-col space-y-3">
        {/* Phần mô tả / thông tin chế độ */}
        {!isPreviewMode ? (
          <div className="flex items-center justify-between shrink-0">
            <p className="text-xs text-slate-500">
              Chọn các thẻ có sẵn để thêm vào bộ thẻ <strong>"{title}"</strong>.
            </p>
            <span className="text-[11px] font-semibold text-slate-400">
              Kho thẻ: <strong className="text-slate-700">{poolCards.length} thẻ</strong>
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-between rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900/60 px-3.5 py-2 shrink-0">
            <p className="text-xs text-blue-900 dark:text-blue-200">
              Đang xem trước <strong>{selectedPoolCardIds.size} thẻ</strong> đã chọn để thêm vào bộ thẻ <strong>"{title}"</strong>.
            </p>
          </div>
        )}

        {/* Ô tìm kiếm: chỉ hiển thị khi ở chế độ danh sách kho thẻ */}
        {!isPreviewMode && (
          <div className="relative shrink-0">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <Input
              value={pickerSearch}
              onChange={(e) => setPickerSearch(e.target.value)}
              placeholder="Tìm thẻ theo thuật ngữ hoặc định nghĩa..."
              className="pl-8 bg-white text-xs"
            />
          </div>
        )}

        {/* Khung danh sách thẻ: Luôn chiếm toàn bộ chiều cao còn lại, có thanh cuộn độc lập */}
        <div className="flex-1 min-h-0 overflow-y-auto space-y-2 rounded-2xl border border-slate-200 dark:border-slate-800 p-2.5 bg-slate-50/40 dark:bg-slate-900/30">
          {isLoadingPool ? (
            <div className="flex h-full items-center justify-center text-xs text-slate-500">
              Đang tải danh sách thẻ...
            </div>
          ) : !isPreviewMode ? (
            /* Chế độ 1: Danh sách toàn bộ kho thẻ */
            filteredPoolCards.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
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
                    className={`flex items-start gap-2.5 rounded-xl border p-3 transition cursor-pointer ${isSelected
                      ? 'border-blue-500 bg-blue-50/70 shadow-2xs dark:bg-blue-950/30'
                      : 'border-slate-200 bg-white hover:border-slate-300 dark:bg-slate-800 dark:border-slate-700'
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
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        <InlineCodeText text={displayTerm} />
                      </p>
                      <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                        <InlineCodeText text={displayDef} />
                      </p>
                    </div>
                  </div>
                );
              })
            )
          ) : (
            /* Chế độ 2: Danh sách xem trước các thẻ đã chọn */
            selectedCards.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-10">
                <Library className="h-10 w-10 text-slate-300 mb-2" />
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Chưa có thẻ nào được chọn
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Hãy quay lại kho thẻ để chọn các thẻ bạn muốn thêm vào bộ.
                </p>
              </div>
            ) : (
              selectedCards.map((c, idx) => {
                const displayTerm = c.term || c.frontQuestion || '';
                const displayDef = c.definition || c.backAnswer || '';
                return (
                  <div
                    key={c.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-blue-400 dark:bg-slate-800 p-3 shadow-sm hover:border-blue-800 hover:bg-sky-100 transition"
                  >
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-900 dark:text-white">
                          <InlineCodeText text={displayTerm} />
                        </p>
                        <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                          <InlineCodeText text={displayDef} />
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSelectPoolCard(c.id)}
                      className="shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                      title="Bỏ chọn thẻ này"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })
            )
          )}
        </div>

        {/* Thanh chân trang (Footer): Cố định ở dưới cùng */}
        <div className="shrink-0 flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">

          {/* Nút Xem trước / Quay lại kho thẻ (kế bên trái nút Thêm thẻ, đã loại bỏ nút Hủy) */}
          {isPreviewMode ? (
            <Button
              type="button"
              variant={isNoCardsSelected ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setIsPreviewMode(false)}
              leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
              className={`text-xs font-bold ${isNoCardsSelected
                ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-500/20'
                : ''
                }`}
            >
              Quay lại kho thẻ
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsPreviewMode(true)}
              disabled={isNoCardsSelected}
              leftIcon={<Eye className="h-3.5 w-3.5" />}
              className="text-xs font-bold"
            >
              Xem trước ({selectedPoolCardIds.size})
            </Button>
          )}

          {/* Nút hành động chính: Thêm thẻ vào bộ */}
          <Button
            type="button"
            variant={isNoCardsSelected ? 'secondary' : 'primary'}
            size="sm"
            onClick={handleConfirm}
            disabled={isNoCardsSelected}
            className={`text-xs font-bold ${isNoCardsSelected
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700 cursor-not-allowed opacity-90'
              : ''
              }`}
          >
            Thêm {selectedPoolCardIds.size > 0 ? `${selectedPoolCardIds.size} ` : ''} thẻ
          </Button>
        </div>
      </div>
    </Modal>
  );
};
