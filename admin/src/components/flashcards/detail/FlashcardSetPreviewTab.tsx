import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { InlineCodeText } from '@/components/flashcards/InlineCodeText';

interface PreviewCard {
  id?: string;
  term: string;
  definition: string;
}

interface FlashcardSetPreviewTabProps {
  cards: PreviewCard[];
  topic: string;
}

export const FlashcardSetPreviewTab: React.FC<FlashcardSetPreviewTabProps> = ({
  cards,
  topic,
}) => {
  const [previewIndex, setPreviewIndex] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  const currentPreviewCard = cards[previewIndex];

  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center bg-gradient-to-b from-blue-50 via-slate-50 to-white px-3 py-3 sm:px-8">
      <div className="w-full max-w-3xl">
        <div className="mb-3 flex items-center justify-between text-xs">
          <span className="flex items-center gap-2 font-bold text-blue-600">
            <BookOpen className="h-4 w-4" />
            Giao diện học viên 
          </span>
          <span className="shrink-0 font-mono font-semibold text-slate-500">
            {cards.length > 0 ? `${previewIndex + 1} / ${cards.length}` : '0 / 0'}
          </span>
        </div>

        {/* Progress bar */}
        <div className="mb-5 h-2 w-full overflow-hidden rounded-full bg-blue-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-300"
            style={{
              width: `${cards.length === 0 ? 0 : ((previewIndex + 1) / cards.length) * 100}%`,
            }}
          />
        </div>

        {currentPreviewCard ? (
          <div
            className="perspective-[1000px] relative h-[320px] w-full cursor-pointer select-none sm:h-[360px]"
            onClick={() => setIsCardFlipped(!isCardFlipped)}
          >
            <div
              className={`relative h-full w-full duration-500 [transform-style:preserve-3d] transition-transform ${
                isCardFlipped ? '[transform:rotateY(180deg)]' : ''
              }`}
            >
              {/* Front: White Card */}
              <div className="absolute inset-0 flex h-full w-full flex-col justify-between rounded-2xl border border-blue-100 bg-white p-4 shadow-[0_18px_45px_rgba(59,130,246,0.14)] sm:rounded-3xl sm:p-6 [backface-visibility:hidden]">
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-blue-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-blue-700">
                    Thuật ngữ
                  </span>
                  <span className="text-xs font-semibold text-slate-400">{topic || 'Flashcard'}</span>
                </div>

                <div className="my-auto flex flex-1 items-center justify-center overflow-y-auto px-2 text-center">
                  <h3 className={`w-full text-center ${currentPreviewCard.term?.includes('```') ? 'text-xs sm:text-sm font-semibold leading-snug' : 'text-xl sm:text-3xl font-bold leading-relaxed'} text-slate-900`}>
                    <InlineCodeText text={currentPreviewCard.term || '(Chưa có thuật ngữ)'} />
                  </h3>
                </div>

                <div className="h-6 invisible" aria-hidden="true" />
              </div>

              {/* Back: White / Soft */}
              <div className="absolute inset-0 flex h-full w-full flex-col justify-between rounded-2xl border border-blue-200 bg-white p-4 shadow-[0_18px_45px_rgba(59,130,246,0.14)] sm:rounded-3xl sm:p-6 [transform:rotateY(180deg)] [backface-visibility:hidden]">
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-emerald-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                    Định nghĩa
                  </span>
                  <span className="text-xs font-semibold text-slate-400">{topic || 'Flashcard'}</span>
                </div>

                <div className="my-auto flex flex-1 items-center justify-center overflow-y-auto px-2 py-2 text-center">
                  <div className={`w-full text-center ${currentPreviewCard.definition?.includes('```') ? 'text-xs sm:text-sm' : 'text-base sm:text-xl'} font-medium leading-relaxed text-slate-800`}>
                    <InlineCodeText text={currentPreviewCard.definition || '(Chưa có định nghĩa)'} />
                  </div>
                </div>

                <div className="h-6 invisible" aria-hidden="true" />
              </div>
            </div>
          </div>
        ) : (
          <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white text-xs text-slate-400">
            Chưa có thẻ nào trong bộ.
          </div>
        )}

        {/* Navigation controls */}
        <div className="mt-5 flex items-center justify-between gap-3">
          <Button
            variant="outline"
            size="sm"
            disabled={previewIndex === 0}
            onClick={() => {
              setPreviewIndex((p) => Math.max(0, p - 1));
              setIsCardFlipped(false);
            }}
            leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
            className="h-9 bg-white/80 text-xs shadow-sm"
          >
            Trước
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsCardFlipped(!isCardFlipped)}
            className="h-10 min-w-[150px] border-0 bg-gradient-to-r from-blue-500 to-indigo-500 text-xs text-white shadow-lg shadow-blue-500/25 hover:from-blue-600 hover:to-indigo-600"
          >
            <div className="flex flex-row flex-nowrap items-center justify-center gap-2" >
              <RotateCw className="h-3.5 w-3.5" />
              <span>{isCardFlipped ? 'Xem thuật ngữ' : 'Xem đáp án'}</span>
            </div>
            
          </Button>

          <Button
            variant="outline"
            size="sm"
            disabled={previewIndex >= cards.length - 1}
            onClick={() => {
              setPreviewIndex((p) => Math.min(cards.length - 1, p + 1));
              setIsCardFlipped(false);
            }}
            rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
            className="h-9 bg-white/80 text-xs shadow-sm"
          >
            Kế tiếp
          </Button>
        </div>
      </div>
    </div>
  );
};
