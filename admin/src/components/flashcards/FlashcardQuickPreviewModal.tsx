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
      title="Xem trước Flashcard"
      maxWidth="2xl"
    >
      <div className="space-y-3.5">
        {/* Top Meta Bar */}
        <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
          <div className="flex items-center gap-2 flex-wrap text-slate-600">
            <span className="font-semibold text-slate-900">
              {currentCard.topicName}
            </span>
            {currentCard.setTitle && (
              <span>
                Chủ đề: <strong className="font-medium text-slate-700">{currentCard.setTitle}</strong>
              </span>
            )}
          </div>

          <span className="font-semibold text-slate-500 tabular-nums">
            {currentIndex + 1} / {cards.length}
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
            'min-h-[230px] sm:min-h-[250px] w-full rounded-xl border p-5 sm:p-6 flex flex-col justify-between cursor-pointer select-none transition-[background-color,border-color] duration-150 ease-out motion-reduce:transition-none focus:outline-none focus:ring-2 focus:ring-blue-600/30',
            isFlipped
              ? 'bg-slate-50 border-blue-300'
              : 'bg-white border-slate-300 hover:border-blue-300'
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={clsx(
                'inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold',
                isFlipped
                  ? 'bg-blue-100/80 text-blue-700'
                  : 'bg-slate-100 text-slate-700'
              )}
            >
              {isFlipped ? 'Mặt sau: Đáp án' : 'Mặt trước: Câu hỏi'}
            </span>

            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
              <RotateCw className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Lật thẻ (Space)</span>
            </span>
          </div>

          <div className="my-auto py-4 max-h-[250px] overflow-y-auto flex items-center justify-center">
            <div
              className={clsx(
                'w-full text-pretty',
                (isFlipped ? currentCard.definition : currentCard.term)?.includes('```')
                  ? 'text-left text-xs font-medium'
                  : isFlipped
                    ? 'text-center text-[14px] sm:text-[15px] font-medium text-slate-800 leading-relaxed'
                    : 'text-center text-[15px] sm:text-[16.5px] font-bold text-slate-900 leading-relaxed'
              )}
            >
              <InlineCodeText
                text={
                  isFlipped
                    ? currentCard.definition || '(Trống mặt sau)'
                    : currentCard.term || '(Trống mặt trước)'
                }
              />
            </div>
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
            className="h-9 pl-3 pr-3.5 rounded-lg border border-slate-200/90 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 transition-[background-color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5 text-slate-500" strokeWidth={1.75} />
            <span>Chỉnh sửa</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentIndex <= 0}
              onClick={() => {
                setCurrentIndex((prev) => Math.max(0, prev - 1));
                setIsFlipped(false);
              }}
              className="h-9 pl-2.5 pr-3 rounded-lg border border-slate-200/90 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 transition-[background-color,transform] duration-150 ease-out active:not-disabled:scale-[0.96] cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Trước</span>
            </button>

            <button
              type="button"
              onClick={() => setIsFlipped((prev) => !prev)}
              className="h-9 pl-3 pr-3.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-[background-color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" strokeWidth={2} />
              <span>{isFlipped ? 'Xem câu hỏi' : 'Xem đáp án'}</span>
            </button>

            <button
              type="button"
              disabled={currentIndex >= cards.length - 1}
              onClick={() => {
                setCurrentIndex((prev) => Math.min(cards.length - 1, prev + 1));
                setIsFlipped(false);
              }}
              className="h-9 pl-3 pr-2.5 rounded-lg border border-slate-200/90 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 transition-[background-color,transform] duration-150 ease-out active:not-disabled:scale-[0.96] cursor-pointer"
            >
              <span>Tiếp</span>
              <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
