import React, { useState } from 'react';
import { RotateCw } from 'lucide-react';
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
}) => {
  const [previewIndex, setPreviewIndex] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  const currentPreviewCard = cards[previewIndex];

  return (
    <div className="flex flex-col items-center justify-center py-4">
      <div className="w-full max-w-xl">
        <div className="mb-3 flex items-center justify-between text-xs">
          <span className="font-semibold text-blue-600">
            Giao diện học viên (Click để lật)
          </span>
          <span className="font-mono text-slate-500">
            {cards.length > 0 ? `${previewIndex + 1} / ${cards.length}` : '0 / 0'}
          </span>
        </div>

        {/* Progress bar */}
        <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full bg-blue-600 transition-all duration-300"
            style={{
              width: `${cards.length === 0 ? 0 : ((previewIndex + 1) / cards.length) * 100}%`,
            }}
          />
        </div>

        {currentPreviewCard ? (
          <div
            className="perspective-[1000px] h-[280px] w-full cursor-pointer select-none"
            onClick={() => setIsCardFlipped(!isCardFlipped)}
          >
            <div
              className={`relative h-full w-full duration-500 [transform-style:preserve-3d] transition-transform ${
                isCardFlipped ? '[transform:rotateY(180deg)]' : ''
              }`}
            >
              {/* Front: White Card */}
              <div className="absolute inset-0 flex h-full w-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm [backface-visibility:hidden]">
                <div className="flex items-center justify-between">
                  <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                    Thuật ngữ
                  </span>
                  <span className="text-[11px] text-slate-400">
                    #{previewIndex + 1}
                  </span>
                </div>

                <div className="my-auto text-center px-4">
                  <h3 className="text-xl font-normal text-slate-900 leading-snug">
                    <InlineCodeText text={currentPreviewCard.term || '(Chưa có thuật ngữ)'} />
                  </h3>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-100 pt-2">
                  <span>Mặt trước</span>
                  <span className="flex items-center gap-1 font-semibold text-blue-600">
                    <RotateCw className="h-3 w-3" /> Lật xem đáp án
                  </span>
                </div>
              </div>

              {/* Back: White / Soft */}
              <div className="absolute inset-0 flex h-full w-full flex-col justify-between rounded-2xl border border-blue-200 bg-white p-6 shadow-sm [transform:rotateY(180deg)] [backface-visibility:hidden]">
                <div className="flex items-center justify-between">
                  <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    Định nghĩa
                  </span>
                  <span className="text-[11px] text-slate-400">
                    #{previewIndex + 1}
                  </span>
                </div>

                <div className="my-auto max-h-[160px] overflow-y-auto px-2 text-center">
                  <p className="text-sm font-medium text-slate-800 leading-7">
                    <InlineCodeText text={currentPreviewCard.definition || '(Chưa có định nghĩa)'} />
                  </p>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-100 pt-2">
                  <span>Mặt sau</span>
                  <span className="flex items-center gap-1 font-semibold text-blue-600">
                    <RotateCw className="h-3 w-3" /> Lật lại
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white text-xs text-slate-400">
            Chưa có thẻ nào trong bộ.
          </div>
        )}

        {/* Navigation controls */}
        <div className="mt-4 flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            disabled={previewIndex === 0}
            onClick={() => {
              setPreviewIndex((p) => Math.max(0, p - 1));
              setIsCardFlipped(false);
            }}
            className="text-xs h-8"
          >
            ← Trước
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsCardFlipped(!isCardFlipped)}
            className="flex items-center gap-1 text-xs border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 h-8"
          >
            <RotateCw className="h-3.5 w-3.5" />
            <span>{isCardFlipped ? 'Xem thuật ngữ' : 'Xem đáp án'}</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            disabled={previewIndex >= cards.length - 1}
            onClick={() => {
              setPreviewIndex((p) => Math.min(cards.length - 1, p + 1));
              setIsCardFlipped(false);
            }}
            className="text-xs h-8"
          >
            Kế tiếp →
          </Button>
        </div>
      </div>
    </div>
  );
};
