import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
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
  const [reviewMap, setReviewMap] = useState<Record<string, ReviewState>>({});
  const [viewedCardIds, setViewedCardIds] = useState<FlashcardId[]>([]);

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
    const onKeyDown = (event: KeyboardEvent) => {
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
  }, [cards, currentIndex, isFlipped, attemptId, isCompletedChallenge]);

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

  const goPrev = async () => {
    if (cards.length === 0 || currentIndex === 0) return;

    if (!isCompletedChallenge && currentCard && attemptId && !reviewMap[currentCard.id]) {
      await persistCardRating(currentCard.id, false, false);
    }

    setCurrentIndex((prev) => prev - 1);
    setIsFlipped(false);
  };

  const goNext = async () => {
    if (cards.length === 0) return;

    if (currentCard) {
      setViewedCardIds((previous) => previous.includes(currentCard.id) ? previous : [...previous, currentCard.id]);
    }

    if (!isCompletedChallenge && currentCard && attemptId && !reviewMap[currentCard.id]) {
      await persistCardRating(currentCard.id, false, false);
    }

    if (currentIndex >= cards.length - 1) {
      setShowFinishModal(true);
      return;
    }

    setCurrentIndex((prev) => prev + 1);
    setIsFlipped(false);
  };

  const handleRecall = async (isDifficult: boolean, direction: 'next' | 'prev' = 'next') => {
    if (isCompletedChallenge) return;

    if (!currentCard || !attemptId) {
      setStatusMessage('Vui lòng mở lại bộ flashcard.');
      setStatusTone('neutral');
      return;
    }

    try {
      setViewedCardIds((previous) => previous.includes(currentCard.id) ? previous : [...previous, currentCard.id]);
      const reviewState: ReviewState = isDifficult ? 'forgotten' : 'remembered';
      const dbIsDifficult = reviewState === 'forgotten';

      await persistCardRating(currentCard.id, dbIsDifficult, true);

      if (direction === 'next' && currentIndex >= cards.length - 1) {
        syncStatusFromReviewState(reviewState);
        setShowFinishModal(true);
        return;
      }

      if (direction === 'prev' && currentIndex > 0) {
        setStatusMessage('');
        setStatusTone('neutral');

        setTimeout(() => {
          setCurrentIndex((prev) => prev - 1);
          setIsFlipped(false);
        }, 300);
        return;
      }

      syncStatusFromReviewState(reviewState);

      setTimeout(() => {
        if (direction === 'next' && currentIndex < cards.length - 1) {
          setCurrentIndex((prev) => prev + 1);
        }

        setIsFlipped(false);
      }, 300);
    } catch (err: any) {
      console.error('Failed to rate card:', err);
      setError(err?.message || 'Không thể lưu kết quả học của thẻ này.');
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
    <div className="min-h-screen overflow-hidden bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-white">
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
              
              <div className="text-right">
                <div className="text-[10px] uppercase tracking-[0.15em] text-slate-400">Đã học</div>
                <div className="font-bold">{progressText}</div>
              </div>

              {!isCompletedChallenge && (
                <button
                  type="button"
                  onClick={handleFinishStudy}
                  disabled={isFinishing}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-500"
                >
                  Kết thúc học
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="flex h-[80vh] w-full items-center justify-center overflow-hidden  py-2 sm:py-1">
          <div className="w-full max-w-2xl">
            <div className="mb-3 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">Click vào thẻ để lật</p>
            </div>

            <div className="mb-3 overflow-hidden rounded-full bg-[#f3d0d0]">
              <div
                className="h-2.5 rounded-full bg-[#f7a4a4] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            {currentCard ? (
              <>
                {showFinishModal && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
                      <div className="mb-4 text-center">
                        <p className="text-lg font-black text-slate-900 dark:text-white">Bạn đã học xong</p>
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                          Bạn đã hoàn thành {progressText} thẻ. Bạn có muốn kết thúc bộ flashcard này không?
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
                  className="perspective-[1000px] h-[40vh] min-h-[320px] max-h-[500px] w-full cursor-pointer select-none"
                  onClick={() => setIsFlipped((prev) => !prev)}
                >
                  <div
                    className={`relative h-full w-full duration-500 [transform-style:preserve-3d] transition-transform ${
                      isFlipped ? '[transform:rotateY(180deg)]' : ''
                    }`}
                  >
                    <div className="absolute inset-0 flex h-full w-full flex-col justify-between overflow-hidden rounded-[28px] border-2 border-slate-200 bg-white p-6 shadow-2xl [backface-visibility:hidden] dark:border-slate-800 dark:bg-slate-900 sm:p-8">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-600 dark:text-brand-400">
                          Thuật ngữ IT
                        </span>
                        <span className="text-xs font-medium text-slate-400">
                          Thẻ {Math.min(currentIndex + 1, totalCards)} / {totalCards}
                        </span>
                      </div>

                      <h3 className="my-auto px-2 text-center text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">
                        <InlineCodeText text={currentCard.term} />
                      </h3>

                      <p className="text-center text-xs text-slate-400">
                        Nhấn Phím Cách (Space) hoặc Click để lật thẻ
                      </p>
                    </div>

                    <div className="absolute inset-0 flex h-full w-full flex-col justify-between overflow-hidden rounded-[28px] border-2 border-brand-500 bg-slate-900 p-6 text-white shadow-2xl [backface-visibility:hidden] [transform:rotateY(180deg)] sm:p-8">
                      <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-400">
                        Giải nghĩa
                      </span>

                      <p className="my-4 text-base leading-relaxed text-slate-200 sm:text-lg">
                        <InlineCodeText text={currentCard.definition} />
                      </p>

                      <div className="mt-auto flex items-center justify-center gap-3 border-t border-slate-800 pt-4" onClick={(event) => event.stopPropagation()}>
                        {!isCompletedChallenge && (
                          <>
                            <button
                              type="button"
                              onClick={() => void handleRecall(true)}
                              className="flex-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-3 text-sm font-bold text-rose-400 transition-all hover:bg-rose-500/20"
                            >
                              Chưa nhớ
                              <span className="mt-1 block text-[10px] font-normal opacity-70">Phím 1 </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => void handleRecall(false)}
                              className="flex-1 rounded-xl bg-emerald-500 px-3 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-600"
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

                <div className="mt-4 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={goPrev}
                    disabled={currentIndex === 0}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                  >
                    ← Thẻ trước
                  </button>

                  <span className={statusClassName}>{statusMessage}</span>

                  <button
                    type="button"
                    onClick={goNext}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                  >
                    Thẻ tiếp →
                  </button>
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
