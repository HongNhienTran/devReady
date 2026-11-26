import React, { useState, useEffect } from 'react';
import { RotateCw, ChevronLeft, ChevronRight, Pencil } from 'lucide-react';
import clsx from 'clsx';
import { Modal } from '@/components/ui/Modal';
import { InlineCodeText } from './InlineCodeText';
import { FlashcardDisplayCard } from './flashcardDashboardTypes';

interface FlashcardQuickPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  cards: FlashcardDisplayCard[];
  initialIndex: number;
  onEditCard: (card: FlashcardDisplayCard) => void;
}

export const FlashcardQuickPreviewModal: React.FC<FlashcardQuickPreviewModalProps> = ({
  isOpen,
  onClose,
  cards,
  initialIndex,
  onEditCard,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(Math.min(Math.max(0, initialIndex), Math.max(0, cards.length - 1)));
      setIsFlipped(false);
    }
  }, [isOpen, initialIndex, cards.length]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag !== 'BUTTON' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
          e.preventDefault();
          setIsFlipped((prev) => !prev);
        }
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentIndex((prev) => prev - 1);
        setIsFlipped(false);
      } else if (e.key === 'ArrowRight' && currentIndex < cards.length - 1) {
        setCurrentIndex((prev) => prev + 1);
        setIsFlipped(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex, cards.length]);

  const currentCard = cards[currentIndex];
  if (!currentCard) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Xem trước thẻ Flashcard"
      maxWidth="2xl"
    >
      <div className="space-y-3.5">
        {/* Top Meta Bar */}
        <div className="flex items-center justify-between gap-2 flex-wrap text-[11.5px]">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#2563EB] font-bold">
              {currentCard.topicName}
            </span>
            {currentCard.setTitle && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#F1F5F9] text-[#475569] font-semibold">
                {currentCard.setTitle}
              </span>
            )}
          </div>

          <span className="font-semibold text-[#64748B]">
            Thẻ {currentIndex + 1} / {cards.length}
          </span>
        </div>

        {/* Interactive Flip Surface */}
        <div
          role="button"
          tabIndex={0}
          aria-label={isFlipped ? 'Đang xem đáp án, nhấn để xem câu hỏi' : 'Đang xem câu hỏi, nhấn để xem đáp án'}
          onClick={() => setIsFlipped((prev) => !prev)}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault();
              setIsFlipped((prev) => !prev);
            }
          }}
          className={clsx(
            'min-h-[230px] sm:min-h-[260px] w-full rounded-2xl border p-5 sm:p-6 flex flex-col justify-between cursor-pointer select-none transition-colors duration-200 motion-reduce:transition-none focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40',
            isFlipped
              ? 'bg-[#F8FAFC] border-[#93C5FD]'
              : 'bg-white border-[#E2E8F0] hover:border-[#93C5FD]'
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={clsx(
                'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold',
                isFlipped
                  ? 'bg-[#DBEAFE] text-[#1D4ED8]'
                  : 'bg-[#EEF4FF] text-[#2563EB]'
              )}
            >
              {isFlipped ? 'Mặt sau • Đáp án / Định nghĩa' : 'Mặt trước • Câu hỏi / Thuật ngữ'}
            </span>

            <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#64748B]">
              <RotateCw className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Nhấn để lật</span>
            </span>
          </div>

          <div className="my-auto py-4 max-h-[250px] overflow-y-auto flex items-center justify-center">
            <div
              className={clsx(
                'w-full',
                (isFlipped ? currentCard.definition : currentCard.term)?.includes('```')
                  ? 'text-left text-xs font-medium'
                  : isFlipped
                    ? 'text-center text-[14px] sm:text-[15px] font-medium text-[#0F172A] leading-relaxed'
                    : 'text-center text-[15px] sm:text-[17px] font-bold text-[#0F172A] leading-relaxed'
              )}
            >
              <InlineCodeText
                text={
                  isFlipped
                    ? currentCard.definition || '(Chưa có nội dung mặt sau)'
                    : currentCard.term || '(Chưa có nội dung mặt trước)'
                }
              />
            </div>
          </div>

          <div className="text-center text-[11.5px] text-[#94A3B8]">
            {isFlipped ? 'Đang hiển thị đáp án mặt sau' : 'Nhấn vào thẻ hoặc phím Space để xem đáp án'}
          </div>
        </div>

        {/* Footer Controls */}
        <div className="pt-1 flex items-center justify-between gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => {
              onClose();
              onEditCard(currentCard);
            }}
            className="h-9 px-3 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs font-semibold text-[#334155] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Chỉnh sửa thẻ</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentIndex <= 0}
              onClick={() => {
                setCurrentIndex((prev) => Math.max(0, prev - 1));
                setIsFlipped(false);
              }}
              className="h-9 px-3 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs font-semibold text-[#0F172A] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Trước</span>
            </button>

            <button
              type="button"
              onClick={() => setIsFlipped((prev) => !prev)}
              className="h-9 px-3.5 rounded-xl bg-[#EEF4FF] hover:bg-[#DBEAFE] text-xs font-bold text-[#1D4ED8] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>{isFlipped ? 'Xem câu hỏi' : 'Xem đáp án'}</span>
            </button>

            <button
              type="button"
              disabled={currentIndex >= cards.length - 1}
              onClick={() => {
                setCurrentIndex((prev) => Math.min(cards.length - 1, prev + 1));
                setIsFlipped(false);
              }}
              className="h-9 px-3 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs font-semibold text-[#0F172A] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>Tiếp</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
