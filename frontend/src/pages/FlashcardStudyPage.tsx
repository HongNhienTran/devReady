import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, RotateCw } from 'lucide-react';
import { InlineCodeText } from '@/components/flashcard/InlineCodeText';
import { flashcardService, FlashcardId, FlashcardItemApiResponse } from '@/services/flashcardService';

type ReviewState = 'remembered' | 'forgotten';

export const FlashcardStudyPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isChallenge = window.location.pathname.includes('/flashcards/challenge/');

  const [title, setTitle] = useState('Bộ flashcard');
  const [cards, setCards] = useState<FlashcardItemApiResponse[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attemptId, setAttemptId] = useState<number | null>(null);
  const [challengeId, setChallengeId] = useState<FlashcardId | null>(null);
  const [isCompletedChallenge, setIsCompletedChallenge] = useState(false);
  const [statusMessage, setStatusMessage] = useState('Chưa đánh giá');
  const [statusTone, setStatusTone] = useState<'neutral' | 'danger' | 'success'>('neutral');
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [reviewMap, setReviewMap] = useState<Record<string, ReviewState>>({});
  const [viewedCardIds, setViewedCardIds] = useState<FlashcardId[]>([]);
  const [displayedDefCard, setDisplayedDefCard] = useState<FlashcardItemApiResponse | null>(null);

  const currentCard = cards[currentIndex] ?? null;
  const totalCards = cards.length;
  const studiedCount = totalCards === 0 ? 0 : Math.min(currentIndex + 1, totalCards);
  const progress = totalCards === 0 ? 0 : ((studiedCount / totalCards) * 100);
  const progressText = totalCards === 0 ? '0 / 0' : `${studiedCount} / ${totalCards}`;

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

        let nextCards: FlashcardItemApiResponse[];
        let viewedIds: string[];
        let lastFlashcard: string | null | undefined;
        if (isChallenge) {
          const response = await flashcardService.getOrCreateTodayChallenge();
          nextCards = response.items.map((item) => ({
            id: item.flashcardId,
            term: item.term,
            definition: item.definition,
            difficult: item.isDifficult,
            sortOrder: item.sortOrder,
          }));
          setChallengeId(response.id);
          setIsCompletedChallenge(response.status === 'COMPLETED');
          if (response.status === 'PENDING') {
            const started = await flashcardService.startChallenge(response.id);
            setTitle(started.title || 'Thử thách hôm nay');
          } else {
            setTitle(response.title || 'Thử thách hôm nay');
          }
          setAttemptId(response.attemptId ?? null);
          viewedIds = response.items.filter((item) => !item.isDifficult).map((item) => item.flashcardId);
          lastFlashcard = null;
        } else {
          const response = await flashcardService.startStudySession(id);
          nextCards = response.cards;
          setTitle(response.title || 'Bộ flashcard');
          setAttemptId(response.attemptId ?? null);
          viewedIds = Array.isArray(response.viewedFlashcardIds) ? response.viewedFlashcardIds : [];
          lastFlashcard = response.lastFlashcard;
        }
        setCards(nextCards);
        const restoredReviewMap = nextCards.reduce<Record<string, ReviewState>>((map, card) => {
          if (viewedIds.includes(card.id)) {
            map[card.id] = card.difficult ? 'forgotten' : 'remembered';
          }
          return map;
        }, {});
        const restoredIndex = lastFlashcard
          ? nextCards.findIndex((card) => card.id === lastFlashcard)
          : -1;
        setCurrentIndex(restoredIndex >= 0 ? restoredIndex : 0);
        setIsFlipped(false);
        setStatusMessage('Chưa đánh giá');
        setStatusTone('neutral');
        setViewedCardIds(viewedIds);
        setReviewMap(restoredReviewMap);
      } catch (err: any) {
        console.error('Failed to load flashcard session:', err);
        setError(err?.message || 'Không thể tải bộ flashcard.');
        setCards([]);
      } finally {
        setLoading(false);
      }
    };

    loadStudySession();
  }, [id, isChallenge]);

  const getReviewState = (cardId: FlashcardId | undefined): ReviewState | undefined => {
    if (!cardId) return undefined;
    return reviewMap[cardId];
  };

  const syncStatusFromReviewState = (reviewState?: ReviewState) => {
    if (!reviewState) {
      setStatusMessage('Chưa đánh giá');
      setStatusTone('neutral');
      return;
    }

    setStatusMessage(reviewState === 'remembered' ? 'Đã ghi nhận: Đã nhớ' : 'Đã ghi nhận: Chưa nhớ');
    setStatusTone(reviewState === 'remembered' ? 'success' : 'danger');
  };

  useEffect(() => {
    if (!currentCard) {
      setStatusMessage('Chưa đánh giá');
      setStatusTone('neutral');
      return;
    }

    if (isCompletedChallenge) {
      setStatusMessage('Challenge đã hoàn thành');
      setStatusTone('success');
      return;
    }

    syncStatusFromReviewState(getReviewState(currentCard.id));
  }, [currentCard, reviewMap, isCompletedChallenge]);

  useEffect(() => {
    if (currentCard && isFlipped) {
      setDisplayedDefCard(currentCard);
    }
  }, [currentCard, isFlipped]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (showFinishModal || loading || isTransitioning) return;

      if (event.code === 'Space') {
        event.preventDefault();
        setIsFlipped((prev) => !prev);
        return;
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();

        if (currentIndex === 0) return;

        void goPrev();
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        void goNext();
        return;
      }

      if (event.key === '1') {
        if (isCompletedChallenge) return;
        event.preventDefault();
        void handleRecall(true, 'next');
        return;
      }

      if (event.key === '2') {
        if (isCompletedChallenge) return;
        event.preventDefault();
        void handleRecall(false, 'next');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cards, currentIndex, isFlipped, attemptId, isCompletedChallenge, isTransitioning, showFinishModal, loading]);

  const persistCardRating = async (cardId: FlashcardId, isDifficult: boolean, shouldUpdateLocalState: boolean) => {
    if (!attemptId) return;

    if (isChallenge) {
      const challenge = challengeId ? await flashcardService.getOrCreateTodayChallenge() : null;
      const item = challenge?.items.find((candidate) => candidate.flashcardId === cardId);
      if (item) await flashcardService.reviewChallengeItem(item.id, isDifficult);
    } else {
      await flashcardService.rateCard(attemptId, cardId, isDifficult);
    }

    if (shouldUpdateLocalState) {
      const reviewState: ReviewState = isDifficult ? 'forgotten' : 'remembered';
      setReviewMap((prev) => ({
        ...prev,
        [cardId]: reviewState,
      }));
    }
  };

  const goPrev = () => {
    if (cards.length === 0 || currentIndex === 0 || isTransitioning) return;

    if (!isCompletedChallenge && currentCard && attemptId && !reviewMap[currentCard.id]) {
      void persistCardRating(currentCard.id, false, false);
    }

    setIsTransitioning(true);
    setIsFlipped(false);
    setCurrentIndex((prev) => Math.max(0, prev - 1));
    setTimeout(() => setIsTransitioning(false), 250);
  };

  const goNext = () => {
    if (cards.length === 0 || isTransitioning) return;

    if (currentCard) {
      setViewedCardIds((previous) => (previous.includes(currentCard.id) ? previous : [...previous, currentCard.id]));
    }

    if (!isCompletedChallenge && currentCard && attemptId && !reviewMap[currentCard.id]) {
      void persistCardRating(currentCard.id, false, false);
    }

    if (currentIndex >= cards.length - 1) {
      setShowFinishModal(true);
      return;
    }

    setIsTransitioning(true);
    setIsFlipped(false);
    setCurrentIndex((prev) => prev + 1);
    setTimeout(() => setIsTransitioning(false), 250);
  };

  const handleRecall = (isDifficult: boolean, direction: 'next' | 'prev' = 'next') => {
    if (isCompletedChallenge || isTransitioning) return;

    if (!currentCard || !attemptId) {
      setStatusMessage('Vui lòng mở lại bộ flashcard.');
      setStatusTone('neutral');
      return;
    }

    try {
      setIsTransitioning(true);
      setTimeout(() => setIsTransitioning(false), 250);

      const cardId = currentCard.id;
      setViewedCardIds((previous) => (previous.includes(cardId) ? previous : [...previous, cardId]));
      const reviewState: ReviewState = isDifficult ? 'forgotten' : 'remembered';
      const dbIsDifficult = reviewState === 'forgotten';

      // Lưu đánh giá ngầm trong background (Optimistic UI - không await network)
      void persistCardRating(cardId, dbIsDifficult, true);

      if (direction === 'next' && currentIndex >= cards.length - 1) {
        syncStatusFromReviewState(reviewState);
        setIsFlipped(false);
        setShowFinishModal(true);
        return;
      }

      if (direction === 'prev' && currentIndex > 0) {
        setStatusMessage('');
        setStatusTone('neutral');
        setIsFlipped(false);
        setCurrentIndex((prev) => Math.max(0, prev - 1));
        return;
      }

      syncStatusFromReviewState(reviewState);

      // Chuyển thẻ và lật về mặt trước NGAY LẬP TỨC (zero delay)
      // Nhờ displayedDefCard, mặt sau trong lúc lật vẫn hiển thị đáp án thẻ hiện tại, không lộ thẻ sau
      setIsFlipped(false);
      if (direction === 'next') {
        setCurrentIndex((prev) => (prev < cards.length - 1 ? prev + 1 : prev));
      }
    } catch (err: any) {
      console.error('Failed to rate card:', err);
      setError(err?.message || 'Không thể lưu kết quả học của thẻ này.');
      setIsTransitioning(false);
    }
  };

  const handleFinishStudy = async () => {
    if (isFinishing) {
      return;
    }

    if (!attemptId) {
      navigate('/flashcards');
      return;
    }

    setShowFinishModal(false);
    setIsFinishing(true);

    try {
      const idsToFinish = currentCard && !viewedCardIds.includes(currentCard.id)
        ? [...viewedCardIds, currentCard.id]
        : viewedCardIds;
      if (isChallenge && challengeId) {
        await flashcardService.completeChallenge(challengeId);
      } else {
        await flashcardService.finishStudySession(attemptId, idsToFinish);
      }
      navigate('/flashcards');
    } catch (err: any) {
      setIsFinishing(false);
      console.error('Failed to finish study session:', err);
      setError(err?.message || 'Không thể kết thúc phiên học.');
    }
  };

  const handleExitStudy = async () => {
    if (!isChallenge && attemptId && currentCard) {
      try {
        await flashcardService.saveStudyProgress(attemptId, currentCard.id);
      } catch (err: any) {
        console.error('Failed to save study progress:', err);
      }
    }

    navigate(-1);
  };

  const statusClassName = useMemo(() => {
    if (statusTone === 'danger') return 'text-xs font-semibold text-rose-400';
    if (statusTone === 'success') return 'text-xs font-semibold text-emerald-500';
    return 'text-xs text-slate-400';
  }, [statusTone]);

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
    <div className="min-h-screen overflow-hidden bg-gradient-to-b from-blue-50 via-slate-50 to-white text-slate-900 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900 dark:text-white">
      <div className="flex min-h-screen flex-col">
        <header className="border-b border-slate-200 bg-white/90 dark:border-slate-800 dark:bg-slate-950/90">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-1 sm:px-6">
            <button
                type="button"
                onClick={() => void handleExitStudy()}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                ← Quay lại
             </button>
            
            <div>
              <h1 className="text-xl font-black">Phòng học Flashcard</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">{title}</p>
            </div>
            <div className="flex items-center gap-3">
              

              {!isCompletedChallenge && (
                <button
                  type="button"
                  onClick={() => setShowFinishModal(true)}
                  disabled={isFinishing || !currentCard}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-500"
                >
                  Kết thúc học
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="flex min-h-[calc(100vh-72px)] w-full items-center justify-center overflow-hidden px-3 py-6 sm:px-8">
          <div className="w-full max-w-3xl">
            <div className="text-right">
                
                <div className="font-bold">{progressText}</div>
              </div>

            <div className="mb-5 h-2 w-full overflow-hidden rounded-full bg-blue-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            {currentCard ? (
              <>
                {showFinishModal && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
                      <div className="mb-4 text-center">
                        <p className="text-lg font-black text-slate-900 dark:text-white">Kết thúc phiên học?</p>
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                          Bạn đã học {progressText} thẻ. Bạn có muốn kết thúc bộ flashcard này không?
                        </p>
                      </div>

                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => setShowFinishModal(false)}
                          className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          Xem lại
                        </button>

                        <button
                          type="button"
                          onClick={handleFinishStudy}
                          disabled={isFinishing}
                          className="flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
                        >
                          Kết thúc
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div
                  className="perspective-[1000px] relative h-[320px] w-full cursor-pointer select-none sm:h-[360px]"
                  onClick={() => {
                    if (!isTransitioning) setIsFlipped((prev) => !prev);
                  }}
                >
                  <div
                    className={`relative h-full w-full duration-300 [transform-style:preserve-3d] transition-transform ${
                      isFlipped ? '[transform:rotateY(180deg)]' : ''
                    }`}
                  >
                    <div className="absolute inset-0 flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border border-blue-100 bg-white p-4 shadow-[0_18px_45px_rgba(59,130,246,0.14)] [backface-visibility:hidden] dark:border-blue-900/60 dark:bg-slate-900 sm:rounded-3xl sm:p-6">
                      <div className="flex items-center justify-between gap-3">
                        <span className="rounded-lg bg-blue-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                          Thuật ngữ
                        </span>
                        <span className="max-w-[55%] truncate text-xs font-semibold text-slate-400">{title || 'Flashcard'}</span>
                      </div>

                      <div className="my-auto flex flex-1 items-center justify-center overflow-y-auto px-2 text-center">
                        <h3 className={`w-full text-center ${currentCard.term.includes('```') ? 'text-xs sm:text-sm font-semibold leading-snug' : 'text-xl sm:text-3xl font-bold leading-relaxed'} text-slate-900 dark:text-white`}>
                          <InlineCodeText text={currentCard.term} />
                        </h3>
                      </div>

                      <div className="h-4 invisible" aria-hidden="true" />
                    </div>

                    <div className="absolute inset-0 flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border border-blue-200 bg-white p-4 shadow-[0_18px_45px_rgba(59,130,246,0.14)] [backface-visibility:hidden] [transform:rotateY(180deg)] dark:border-blue-900/60 dark:bg-slate-900 sm:rounded-3xl sm:p-6">
                      <div className="flex items-center justify-between gap-3">
                        <span className="rounded-lg bg-emerald-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                          Định nghĩa
                        </span>
                        <span className="max-w-[55%] truncate text-xs font-semibold text-slate-400">{title || 'Flashcard'}</span>
                      </div>

                      <div className="my-auto flex flex-1 items-center justify-center overflow-y-auto px-2 py-2 text-center">
                        <div className={`w-full text-center ${currentCard.definition.includes('```') ? 'text-xs sm:text-sm' : 'text-base sm:text-xl'} font-medium leading-relaxed text-slate-800 dark:text-slate-200`}>
                          <InlineCodeText text={(isFlipped ? currentCard : (displayedDefCard ?? currentCard))?.definition || ''} />
                        </div>
                      </div>

                      <div className="mt-auto flex items-center justify-center gap-3 border-t border-slate-100 pt-3 dark:border-slate-800" onClick={(event) => event.stopPropagation()}>
                        {!isCompletedChallenge && (
                          <>
                            <button
                              type="button"
                              disabled={isTransitioning}
                              onClick={() => void handleRecall(true)}
                              className="flex-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-3 text-sm font-bold text-rose-400 transition-all hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Chưa nhớ
                              <span className="mt-1 block text-[10px] font-normal opacity-70">Phím 1 </span>
                            </button>

                            <button
                              type="button"
                              disabled={isTransitioning}
                              onClick={() => void handleRecall(false)}
                              className="flex-1 rounded-xl bg-emerald-500 px-3 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Đã nhớ
                              <span className="mt-1 block text-[10px] font-normal opacity-80">Phím 2</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={goPrev}
                    disabled={currentIndex === 0 || isTransitioning}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white/80 px-3 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Trước</span>
                  </button>

                  <button
                    type="button"
                    disabled={isTransitioning}
                    onClick={() => {
                      if (!isTransitioning) setIsFlipped((prev) => !prev);
                    }}
                    className="inline-flex h-10 min-w-[150px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 px-4 text-xs font-bold text-white shadow-lg shadow-blue-500/25 transition hover:from-blue-600 hover:to-indigo-600 disabled:opacity-50"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                    <span>{isFlipped ? 'Xem thuật ngữ' : 'Xem đáp án'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={goNext}
                    disabled={isTransitioning}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white/80 px-3 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <span>Tiếp theo</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-3 min-h-5 text-center">
                  <span className={statusClassName}>{statusMessage}</span>
                </div>

               
                {!isCompletedChallenge && (
                  <div className="mt-4 text-center text-xs text-slate-400">
                    Space: Lật thẻ &nbsp; | &nbsp; 1: Chưa nhớ &nbsp; | &nbsp; 2: Đã nhớ
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-300">
                Bộ flashcard này chưa có thẻ nào để học.
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
