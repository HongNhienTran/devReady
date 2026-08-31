import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { flashcardService, FlashcardItemApiResponse } from '@/services/flashcardService';

export const FlashcardStudyPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [title, setTitle] = useState('Bộ flashcard');
  const [cards, setCards] = useState<FlashcardItemApiResponse[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [starredMap, setStarredMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const loadStudySession = async () => {
      if (!id) {
        setError('Thiếu ID bộ flashcard.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const response = await flashcardService.startStudySession(id);
        setTitle(response.title || 'Bộ flashcard');
        setCards(Array.isArray(response.cards) ? response.cards : []);
        setAttemptId(response.attemptId ?? null);
        setCurrentIndex(0);
        setIsFlipped(false);
      } catch (err: any) {
        console.error('Failed to load flashcard session:', err);
        setError(err?.message || 'Không thể tải bộ flashcard.');
        setCards([]);
      } finally {
        setLoading(false);
      }
    };

    loadStudySession();
  }, [id]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        if (currentIndex > 0) {
          event.preventDefault();
          setCurrentIndex((prev) => Math.max(0, prev - 1));
          setIsFlipped(false);
        }
        return;
      }

      if (event.key === 'ArrowRight') {
        if (currentIndex < cards.length - 1) {
          event.preventDefault();
          setCurrentIndex((prev) => Math.min(cards.length - 1, prev + 1));
          setIsFlipped(false);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cards.length, currentIndex]);

  const currentCard = cards[currentIndex] ?? null;

  const progress = cards.length === 0 ? 0 : ((currentIndex + 1) / cards.length) * 100;
  const progressText = cards.length === 0 ? '0 / 0' : `${currentIndex + 1} / ${cards.length}`;

  const goPrev = () => {
    if (cards.length === 0 || currentIndex === 0) return;
    setCurrentIndex((prev) => prev - 1);
    setIsFlipped(false);
  };

  const goNext = () => {
    if (cards.length === 0 || currentIndex >= cards.length - 1) return;
    setCurrentIndex((prev) => prev + 1);
    setIsFlipped(false);
  };

  const handleRecall = async (isDifficult: boolean) => {
    if (!currentCard || !attemptId) return;

    try {
      await flashcardService.rateCard(attemptId, currentCard.id, isDifficult);

      setStarredMap((prev) => ({
        ...prev,
        [currentCard.id]: isDifficult,
      }));

      if (currentIndex < cards.length - 1) {
        setCurrentIndex((prev) => prev + 1);
      }
      setIsFlipped(false);
    } catch (err: any) {
      console.error('Failed to rate card:', err);
      setError(err?.message || 'Không thể lưu kết quả học của thẻ này.');
    }
  };

  const handleFinishStudy = async () => {
    if (!attemptId) {
      navigate('/flashcards');
      return;
    }

    const confirmed = window.confirm('Bạn chắc chắn muốn kết thúc học phần này?');
    if (!confirmed) return;

    try {
      await flashcardService.finishStudySession(attemptId);
      navigate('/flashcards');
    } catch (err: any) {
      console.error('Failed to finish study session:', err);
      setError(err?.message || 'Không thể kết thúc phiên học.');
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          Đang tải bộ flashcard...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-700 shadow-sm dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          <p className="text-lg font-semibold">Không thể mở bộ flashcard</p>
          <p className="mt-2 text-sm">{error}</p>
          <button
            type="button"
            onClick={() => navigate('/flashcards')}
            className="mt-5 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500"
          >
            Quay lại danh sách
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/flashcards')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại
        </button>

        <div className="text-sm font-medium text-slate-600 dark:text-slate-300">
          {title}
        </div>
      </div>

      <div className="rounded-[28px] border border-slate-200 bg-slate-200/60 p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900/70 sm:p-6">
        <div className="mb-3 overflow-hidden rounded-full bg-[#f3d0d0]">
          <div
            className="h-3 rounded-full bg-[#f7a4a4] transition-all duration-300"
            style={{ width: `${cards.length === 0 ? 0 : progress}%` }}
          />
        </div>

        <div className="mb-5 text-center text-sm font-medium text-slate-700 dark:text-slate-300">
          Tiến độ: {progressText}
        </div>

        {currentCard ? (
          <>
            <div className="relative mx-auto flex w-full max-w-5xl items-center justify-center gap-4">
              <button
                type="button"
                onClick={goPrev}
                disabled={currentIndex === 0}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white text-2xl font-bold text-slate-700 shadow-sm transition disabled:cursor-not-allowed disabled:opacity-30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                aria-label="Flashcard trước"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>

              <div className="relative w-full max-w-4xl">
                <button
                  type="button"
                  onClick={() => setIsFlipped((prev) => !prev)}
                  className="group relative block h-[320px] w-full cursor-pointer perspective-[1200px]"
                  aria-label="Lật thẻ flashcard"
                >
                  <div
                    className={`relative h-full w-full rounded-[28px] border-2 border-[#1d9bf0] bg-[#dfe4ea] shadow-[0_0_0_3px_rgba(29,155,240,0.12)] transition-transform duration-500 [transform-style:preserve-3d] ${
                      isFlipped ? '[transform:rotateY(180deg)]' : ''
                    }`}
                  >
                    <div className="absolute inset-0 flex items-center justify-center rounded-[28px] bg-[#dfe4ea] px-8 text-center [backface-visibility:hidden]">
                      <div className="w-full">
                        <p className="mb-4 text-2xl font-bold text-slate-900">{currentCard.term}</p>
                      </div>
                    </div>

                    <div className="absolute inset-0 flex items-center justify-center rounded-[28px] bg-[#dfe4ea] px-8 text-center [backface-visibility:hidden] [transform:rotateY(180deg)]">
                      <div className="w-full">
                        <p className="mb-4 text-2xl font-bold text-slate-900">{currentCard.definition}</p>
                      </div>
                    </div>
                  </div>
                </button>

                <div
                  className={`absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border transition ${
                    starredMap[currentCard.id]
                      ? 'border-yellow-400 bg-yellow-100 text-yellow-500 shadow-sm'
                      : 'border-slate-300 bg-white text-slate-400 hover:border-yellow-300 hover:text-yellow-500'
                  } ${
                    isFlipped ? '[transform:rotateY(180deg)]' : ''
                  }`}
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <button
                    type="button"
                    onClick={() => handleRecall(!Boolean(starredMap[currentCard.id]))}
                    aria-label={starredMap[currentCard.id] ? 'Thẻ đang được đánh dấu chưa thuộc' : 'Đánh dấu thẻ chưa thuộc'}
                    className="flex h-full w-full items-center justify-center"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className={`h-5 w-5 ${starredMap[currentCard.id] ? 'fill-current' : 'fill-none stroke-current stroke-[1.8]'}`}
                      aria-hidden="true"
                    >
                      <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                    </svg>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={goNext}
                disabled={currentIndex >= cards.length - 1}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white text-2xl font-bold text-slate-700 shadow-sm transition disabled:cursor-not-allowed disabled:opacity-30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                aria-label="Flashcard sau"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </div>

            <div className="mt-5 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setIsFlipped((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <RotateCcw className="h-4 w-4" />
                Lật thẻ
              </button>

              <button
                type="button"
                onClick={handleFinishStudy}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-500"
              >
                Học xong
              </button>
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-300">
            Bộ flashcard này chưa có thẻ nào để học.
          </div>
        )}
      </div>
    </div>
  );
};
