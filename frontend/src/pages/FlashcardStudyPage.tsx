import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, RotateCw } from 'lucide-react';
import { InlineCodeText } from '@/components/flashcard/InlineCodeText';
import { flashcardService, FlashcardId, FlashcardItemApiResponse } from '@/services/flashcardService';

type ReviewState = 'remembered' | 'forgotten';

const TRANSITION_MS = 250;
const ACTION_ERROR_DISPLAY_MS = 4000;

const toSafeText = (value: unknown): string => {
  if (typeof value === 'string') return value;
  if (value === null || value === undefined) return '';
  return String(value);
};

const normalizeCards = (rawCards: unknown): FlashcardItemApiResponse[] => {
  if (!Array.isArray(rawCards)) return [];

  return rawCards
    .filter((card): card is FlashcardItemApiResponse => Boolean(card) && card.id !== null && card.id !== undefined)
    .map((card) => ({
      ...card,
      term: toSafeText(card.term),
      definition: toSafeText(card.definition),
      difficult: Boolean(card.difficult),
    }));
};

const isEditableTarget = (target: EventTarget | null) => {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
};

export const FlashcardStudyPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [title, setTitle] = useState('Bộ flashcard');
  const [cards, setCards] = useState<FlashcardItemApiResponse[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [attemptId, setAttemptId] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState('Chưa đánh giá');
  const [statusTone, setStatusTone] = useState<'neutral' | 'danger' | 'success'>('neutral');
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [reviewMap, setReviewMap] = useState<Record<string, ReviewState>>({});
  const [viewedCardIds, setViewedCardIds] = useState<FlashcardId[]>([]);
  const [displayedDefCard, setDisplayedDefCard] = useState<FlashcardItemApiResponse | null>(null);

  // Cờ đánh dấu người dùng chủ động thoát (Kết thúc / Quay lại) để chặn thao tác trùng lặp
  const isIntentionalExit = useRef<boolean>(false);
  // Chống double-submit khi kết thúc phiên học
  const isFinishingRef = useRef<boolean>(false);
  const isMountedRef = useRef<boolean>(true);
  const timeoutIdsRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  // Các request đánh giá thẻ đang chạy — phải hoàn tất trước khi gọi finishStudySession
  const pendingRatingsRef = useRef<Set<Promise<boolean>>>(new Set());
  const reviewMapRef = useRef<Record<string, ReviewState>>({});

  useEffect(() => {
    reviewMapRef.current = reviewMap;
  }, [reviewMap]);

  const scheduleTimeout = useCallback((callback: () => void, delay: number) => {
    const timeoutId = setTimeout(() => {
      timeoutIdsRef.current.delete(timeoutId);
      if (isMountedRef.current) callback();
    }, delay);
    timeoutIdsRef.current.add(timeoutId);
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    const timeoutIds = timeoutIdsRef.current;
    return () => {
      isMountedRef.current = false;
      timeoutIds.forEach((timeoutId) => clearTimeout(timeoutId));
      timeoutIds.clear();
    };
  }, []);

  const startTransition = useCallback(() => {
    setIsTransitioning(true);
    scheduleTimeout(() => setIsTransitioning(false), TRANSITION_MS);
  }, [scheduleTimeout]);

  const showActionError = useCallback((message: string) => {
    setActionError(message);
    scheduleTimeout(() => {
      setActionError((current) => (current === message ? null : current));
    }, ACTION_ERROR_DISPLAY_MS);
  }, [scheduleTimeout]);

  const currentCard = cards[currentIndex] ?? null;
  const totalCards = cards.length;

  // Tiến độ = số thẻ thực sự đã xem hoặc đã đánh giá (không phụ thuộc vị trí thẻ hiện tại)
  const studiedCount = useMemo(() => {
    if (totalCards === 0) return 0;
    const viewedSet = new Set(viewedCardIds);
    return cards.reduce((count, card) => (viewedSet.has(card.id) || reviewMap[card.id] ? count + 1 : count), 0);
  }, [cards, totalCards, viewedCardIds, reviewMap]);
  const progress = totalCards === 0 ? 0 : (studiedCount / totalCards) * 100;
  const progressText = totalCards === 0 ? '0 / 0' : `${studiedCount} / ${totalCards}`;

  useEffect(() => {
    let cancelled = false;

    const loadStudySession = async () => {
      if (!id) {
        setError('Thiếu ID bộ flashcard.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        setActionError(null);
        isIntentionalExit.current = false;
        isFinishingRef.current = false;
        pendingRatingsRef.current.clear();

        const response = await flashcardService.startStudySession(id);
        if (cancelled) return;

        const nextCards = normalizeCards(response?.cards);
        const viewedIds = Array.isArray(response?.viewedFlashcardIds) ? response.viewedFlashcardIds : [];
        const lastFlashcard = response?.lastFlashcard ?? null;

        const restoredReviewMap = nextCards.reduce<Record<string, ReviewState>>((map, card) => {
          if (viewedIds.includes(card.id)) {
            map[card.id] = card.difficult ? 'forgotten' : 'remembered';
          }
          return map;
        }, {});
        const restoredIndex = lastFlashcard
          ? nextCards.findIndex((card) => card.id === lastFlashcard)
          : -1;

        setTitle(response?.title || 'Bộ flashcard');
        setAttemptId(response?.attemptId ?? null);
        setCards(nextCards);
        setCurrentIndex(restoredIndex >= 0 ? restoredIndex : 0);
        setIsFlipped(false);
        setDisplayedDefCard(null);
        setShowFinishModal(false);
        setIsFinishing(false);
        setStatusMessage('Chưa đánh giá');
        setStatusTone('neutral');
        setViewedCardIds(viewedIds);
        reviewMapRef.current = restoredReviewMap;
        setReviewMap(restoredReviewMap);
      } catch (err: any) {
        if (cancelled) return;
        console.error('Failed to load flashcard session:', err);
        setError(err?.message || 'Không thể tải bộ flashcard.');
        setCards([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadStudySession();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const syncStatusFromReviewState = useCallback((reviewState?: ReviewState) => {
    if (!reviewState) {
      setStatusMessage('Chưa đánh giá');
      setStatusTone('neutral');
      return;
    }

    setStatusMessage(reviewState === 'remembered' ? 'Đã ghi nhận: Đã nhớ' : 'Đã ghi nhận: Chưa nhớ');
    setStatusTone(reviewState === 'remembered' ? 'success' : 'danger');
  }, []);

  useEffect(() => {
    if (!currentCard) {
      setStatusMessage('Chưa đánh giá');
      setStatusTone('neutral');
      return;
    }

    syncStatusFromReviewState(reviewMap[currentCard.id]);
  }, [currentCard, reviewMap, syncStatusFromReviewState]);

  useEffect(() => {
    if (currentCard && isFlipped) {
      setDisplayedDefCard(currentCard);
    }
  }, [currentCard, isFlipped]);

  const markViewed = useCallback((cardId: FlashcardId) => {
    setViewedCardIds((previous) => (previous.includes(cardId) ? previous : [...previous, cardId]));
  }, []);

  /**
   * Lưu đánh giá thẻ: cập nhật lạc quan, rollback + báo lỗi nếu API thất bại.
   * Trả về true nếu lưu thành công. Promise được theo dõi để finishStudySession chờ hoàn tất.
   */
  const persistCardRating = useCallback((cardId: FlashcardId, isDifficult: boolean): Promise<boolean> => {
    if (!attemptId) return Promise.resolve(false);

    const hadPrevious = Object.prototype.hasOwnProperty.call(reviewMapRef.current, cardId);
    const previousState = reviewMapRef.current[cardId];
    const nextState: ReviewState = isDifficult ? 'forgotten' : 'remembered';

    reviewMapRef.current = { ...reviewMapRef.current, [cardId]: nextState };
    setReviewMap((prev) => ({ ...prev, [cardId]: nextState }));

    const request = (async () => {
      try {
        await flashcardService.rateCard(attemptId, cardId, isDifficult);
        return true;
      } catch (err: any) {
        console.error('Failed to rate card:', err);
        // Chỉ rollback nếu chưa có đánh giá mới hơn cho thẻ này
        if (reviewMapRef.current[cardId] === nextState) {
          const rolledBack = { ...reviewMapRef.current };
          if (hadPrevious && previousState) {
            rolledBack[cardId] = previousState;
          } else {
            delete rolledBack[cardId];
          }
          reviewMapRef.current = rolledBack;
          if (isMountedRef.current) setReviewMap(rolledBack);
        }
        if (isMountedRef.current) {
          showActionError(err?.message || 'Không thể lưu kết quả học của thẻ này. Vui lòng thử lại.');
        }
        return false;
      }
    })();

    pendingRatingsRef.current.add(request);
    void request.finally(() => {
      pendingRatingsRef.current.delete(request);
    });

    return request;
  }, [attemptId, showActionError]);

  const waitForPendingRatings = useCallback(async () => {
    const pending = Array.from(pendingRatingsRef.current);
    if (pending.length > 0) {
      await Promise.allSettled(pending);
    }
  }, []);

  const goPrev = useCallback(() => {
    if (cards.length === 0 || currentIndex === 0 || isTransitioning) return;

    startTransition();
    setIsFlipped(false);
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, [cards.length, currentIndex, isTransitioning, startTransition]);

  const goNext = useCallback(() => {
    if (cards.length === 0 || isTransitioning) return;

    if (currentCard) {
      markViewed(currentCard.id);
    }

    if (currentIndex >= cards.length - 1) {
      setShowFinishModal(true);
      return;
    }

    startTransition();
    setIsFlipped(false);
    setCurrentIndex((prev) => Math.min(cards.length - 1, prev + 1));
  }, [cards.length, currentCard, currentIndex, isTransitioning, markViewed, startTransition]);

  const handleRecall = useCallback(async (isDifficult: boolean) => {
    if (isTransitioning || isFinishingRef.current) return;

    if (!currentCard || !attemptId) {
      setStatusMessage('Vui lòng mở lại bộ flashcard.');
      setStatusTone('neutral');
      return;
    }

    const cardId = currentCard.id;
    const isLastCard = currentIndex >= cards.length - 1;

    startTransition();
    markViewed(cardId);

    // Optimistic UI: cập nhật ngay, request được theo dõi trong pendingRatingsRef
    const ratingRequest = persistCardRating(cardId, isDifficult);

    setIsFlipped(false);
    if (isLastCard) {
      setShowFinishModal(true);
    } else {
      // Nhờ displayedDefCard, mặt sau trong lúc lật vẫn hiển thị đáp án thẻ hiện tại, không lộ thẻ sau
      setCurrentIndex((prev) => (prev < cards.length - 1 ? prev + 1 : prev));
    }

    await ratingRequest;
  }, [attemptId, cards.length, currentCard, currentIndex, isTransitioning, markViewed, persistCardRating, startTransition]);

  const handleFinishStudy = useCallback(async () => {
    if (isFinishingRef.current) return;
    isFinishingRef.current = true;
    isIntentionalExit.current = true;

    if (!attemptId) {
      navigate('/flashcards');
      return;
    }

    setShowFinishModal(false);
    setIsFinishing(true);

    try {
      // Đảm bảo mọi đánh giá thẻ (đặc biệt thẻ cuối) đã lưu xong trước khi kết thúc phiên
      await waitForPendingRatings();

      const idsToFinish = currentCard && !viewedCardIds.includes(currentCard.id)
        ? [...viewedCardIds, currentCard.id]
        : viewedCardIds;
      await flashcardService.finishStudySession(attemptId, idsToFinish);
      if (isMountedRef.current) navigate('/flashcards');
    } catch (err: any) {
      console.error('Failed to finish study session:', err);
      isFinishingRef.current = false;
      isIntentionalExit.current = false;
      if (isMountedRef.current) {
        setIsFinishing(false);
        showActionError(err?.message || 'Không thể kết thúc phiên học. Vui lòng thử lại.');
      }
    }
  }, [attemptId, currentCard, navigate, showActionError, viewedCardIds, waitForPendingRatings]);

  const navigateBack = useCallback(() => {
    const historyIndex = (window.history.state as { idx?: number } | null)?.idx;
    if (typeof historyIndex === 'number' && historyIndex > 0) {
      navigate(-1);
    } else {
      navigate('/flashcards');
    }
  }, [navigate]);

  const handleExitStudy = useCallback(async () => {
    if (isIntentionalExit.current) return;
    isIntentionalExit.current = true;

    try {
      await waitForPendingRatings();
      if (attemptId && currentCard) {
        await flashcardService.saveStudyProgress(attemptId, currentCard.id);
      }
    } catch (err: any) {
      console.error('Failed to save study progress:', err);
    }

    if (isMountedRef.current) navigateBack();
  }, [attemptId, currentCard, navigateBack, waitForPendingRatings]);

  // Luôn trỏ tới handler mới nhất để listener keydown không bị stale closure
  const keyDownHandlerRef = useRef<(event: KeyboardEvent) => void>(() => undefined);
  keyDownHandlerRef.current = (event: KeyboardEvent) => {
    if (showFinishModal || loading || isTransitioning || isFinishing || isIntentionalExit.current) return;
    if (isEditableTarget(event.target)) return;
    if (cards.length === 0 || !currentCard) return;

    const handledKeys = event.code === 'Space'
      || event.key === 'ArrowLeft'
      || event.key === 'ArrowRight'
      || event.key === '1'
      || event.key === '2';
    if (!handledKeys) return;

    event.preventDefault();
    // Chặn lặp phím khi người dùng giữ phím
    if (event.repeat) return;

    if (event.code === 'Space') {
      setIsFlipped((prev) => !prev);
      return;
    }

    if (event.key === 'ArrowLeft') {
      goPrev();
      return;
    }

    if (event.key === 'ArrowRight') {
      goNext();
      return;
    }

    if (event.key === '1') {
      void handleRecall(true);
      return;
    }

    if (event.key === '2') {
      void handleRecall(false);
    }
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => keyDownHandlerRef.current(event);
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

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
              

              <button
                type="button"
                onClick={() => setShowFinishModal(true)}
                disabled={isFinishing || !currentCard}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-500 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isFinishing ? 'Đang kết thúc...' : 'Kết thúc học'}
              </button>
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
                          onClick={() => void handleFinishStudy()}
                          disabled={isFinishing}
                          className="flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isFinishing ? 'Đang lưu...' : 'Kết thúc'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div
                  className="perspective-[1000px] relative h-[320px] w-full cursor-pointer select-none sm:h-[360px]"
                  onClick={() => {
                    if (!isTransitioning && !isFinishing) setIsFlipped((prev) => !prev);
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
                        <h3 className={`w-full text-center ${(currentCard.term ?? '').includes('```') ? 'text-xs sm:text-sm font-semibold leading-snug' : 'text-xl sm:text-3xl font-bold leading-relaxed'} text-slate-900 dark:text-white`}>
                          <InlineCodeText text={currentCard.term ?? ''} />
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
                        <div className={`w-full text-center ${(currentCard.definition ?? '').includes('```') ? 'text-xs sm:text-sm' : 'text-base sm:text-xl'} font-medium leading-relaxed text-slate-800 dark:text-slate-200`}>
                          <InlineCodeText text={(isFlipped ? currentCard : (displayedDefCard ?? currentCard))?.definition || ''} />
                        </div>
                      </div>

                      <div className="mt-auto flex items-center justify-center gap-3 border-t border-slate-100 pt-3 dark:border-slate-800" onClick={(event) => event.stopPropagation()}>
                        <button
                          type="button"
                          disabled={isTransitioning || isFinishing}
                          onClick={() => void handleRecall(true)}
                          className="flex-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-3 text-sm font-bold text-rose-400 transition-all hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Chưa nhớ
                          <span className="mt-1 block text-[10px] font-normal opacity-70">Phím 1 </span>
                        </button>

                        <button
                          type="button"
                          disabled={isTransitioning || isFinishing}
                          onClick={() => void handleRecall(false)}
                          className="flex-1 rounded-xl bg-emerald-500 px-3 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Đã nhớ
                          <span className="mt-1 block text-[10px] font-normal opacity-80">Phím 2</span>
                        </button>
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
                    disabled={isTransitioning || isFinishing}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white/80 px-3 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <span>Tiếp theo</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-3 min-h-5 text-center">
                  <span className={statusClassName}>{statusMessage}</span>
                </div>

                {actionError && (
                  <div
                    role="alert"
                    className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-center text-xs font-semibold text-rose-600 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                  >
                    {actionError}
                  </div>
                )}

               
                <div className="mt-4 text-center text-xs text-slate-400">
                  Space: Lật thẻ &nbsp; | &nbsp; 1: Chưa nhớ &nbsp; | &nbsp; 2: Đã nhớ
                </div>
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
