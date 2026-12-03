import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, RotateCw } from 'lucide-react';
import { InlineCodeText } from '@/components/flashcard/InlineCodeText';
import { flashcardService, FlashcardId, FlashcardItemApiResponse } from '@/services/flashcardService';
import { useDismissOnEscape } from '@/hooks/useDismissOnEscape';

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

  useDismissOnEscape(showFinishModal && !isFinishing, () => setShowFinishModal(false));

  const toggleFlip = () => {
    if (!isTransitioning && !isFinishing) setIsFlipped((prev) => !prev);
  };

  // Enter / Space trên vùng thẻ: tự xử lý và chặn lan lên listener toàn cục để không lật 2 lần
  const handleCardSurfaceKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    event.stopPropagation();
    if (event.repeat) return;
    toggleFlip();
  };

  // Chỉ hiện gợi ý phím tắt trên thiết bị có chuột/bàn phím (ẩn trên màn hình cảm ứng)
  const keyboardHintClass = 'hidden [@media(hover:hover)_and_(pointer:fine)]:block';

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[100dvh] max-w-4xl items-center justify-center px-4 py-12">
        <div
          role="status"
          className="w-full rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 sm:p-10"
        >
          Đang tải bộ flashcard...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto flex min-h-[100dvh] max-w-4xl items-center justify-center px-4 py-12">
        <div
          role="alert"
          className="w-full rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-700 shadow-sm dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300 sm:p-8"
        >
          <p className="text-lg font-semibold">Không thể mở bộ flashcard</p>
          <p className="mt-2 text-sm">{error}</p>
          <button
            type="button"
            onClick={() => navigate('/flashcards')}
            className="mt-5 min-h-[44px] rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500"
          >
            Quay lại danh sách
          </button>
        </div>
      </div>
    );
  }

  const definitionText = (isFlipped ? currentCard : (displayedDefCard ?? currentCard))?.definition ?? '';

  return (
    <div className="flex min-h-[100dvh] flex-col bg-gradient-to-b from-blue-50 via-slate-50 to-white pb-[calc(16px+env(safe-area-inset-bottom))] text-slate-900 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900 dark:text-white">
      <header className="border-b border-slate-200 bg-white/90 dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-1.5 sm:gap-3 sm:px-6">
          <button
            type="button"
            onClick={() => void handleExitStudy()}
            aria-label="Quay lại"
            className="inline-flex h-11 min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 sm:px-4"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Quay lại</span>
          </button>

          <div className="min-w-0 flex-1 text-center">
            <h1 className="truncate text-base font-black sm:text-xl">Phòng học Flashcard</h1>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400 sm:text-sm">{title}</p>
          </div>

          <button
            type="button"
            onClick={() => setShowFinishModal(true)}
            disabled={isFinishing || !currentCard}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-xl bg-emerald-600 px-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-500 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 sm:px-4"
          >
            {isFinishing ? 'Đang lưu...' : (
              <>
                <span className="sm:hidden">Kết thúc</span>
                <span className="hidden sm:inline">Kết thúc học</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Không dùng <main> vì MainLayout đã bọc trang trong <main> */}
      <div className="flex w-full flex-1 items-start justify-center px-4 py-4 sm:items-center sm:px-8 sm:py-6">
        <div className="w-full max-w-3xl">
          <div className="mb-2 text-right text-sm font-bold tabular-nums" aria-hidden="true">{progressText}</div>

          <div
            className="mb-4 h-2 w-full overflow-hidden rounded-full bg-blue-100 dark:bg-slate-800 sm:mb-5"
            role="progressbar"
            aria-label={`Tiến độ học: ${progressText} thẻ`}
            aria-valuemin={0}
            aria-valuemax={totalCards}
            aria-valuenow={studiedCount}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          {currentCard ? (
            <>
              {showFinishModal && (
                <div
                  className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
                  onClick={() => { if (!isFinishing) setShowFinishModal(false); }}
                >
                  <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="flashcard-finish-title"
                    aria-describedby="flashcard-finish-desc"
                    onClick={(event) => event.stopPropagation()}
                    className="max-h-[90dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-900 sm:p-6"
                  >
                    <div className="mb-4 text-center">
                      <h2 id="flashcard-finish-title" className="text-lg font-black text-slate-900 dark:text-white">Kết thúc phiên học?</h2>
                      <p id="flashcard-finish-desc" className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                        Bạn đã học {progressText} thẻ. Bạn có muốn kết thúc bộ flashcard này không?
                      </p>
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setShowFinishModal(false)}
                        className="min-h-[44px] flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                      >
                        Xem lại
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleFinishStudy()}
                        disabled={isFinishing}
                        className="min-h-[44px] flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isFinishing ? 'Đang lưu...' : 'Kết thúc'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="relative h-[clamp(260px,55dvh,360px)] w-full select-none [perspective:1000px]">
                <div
                  className={`relative h-full w-full transition-transform duration-300 motion-reduce:transition-none [transform-style:preserve-3d] ${
                    isFlipped ? '[transform:rotateY(180deg)]' : ''
                  }`}
                >
                  {/* Mặt trước: Thuật ngữ */}
                  <div
                    aria-hidden={isFlipped}
                    className="absolute inset-0 flex h-full w-full flex-col overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-[0_18px_45px_rgba(59,130,246,0.14)] [backface-visibility:hidden] dark:border-blue-900/60 dark:bg-slate-900 sm:rounded-3xl"
                  >
                    <div
                      role="button"
                      tabIndex={isFlipped ? -1 : 0}
                      aria-label="Lật thẻ để xem định nghĩa"
                      onClick={toggleFlip}
                      onKeyDown={handleCardSurfaceKeyDown}
                      className="flex min-h-0 flex-1 cursor-pointer flex-col p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 sm:p-6"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="shrink-0 rounded-lg bg-blue-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                          Thuật ngữ
                        </span>
                        <span className="min-w-0 truncate text-xs font-semibold text-slate-400">{title || 'Flashcard'}</span>
                      </div>

                      {/* Vùng cuộn: không dùng items-center để nội dung dài không bị cắt mất phần đầu */}
                      <div className="mt-3 flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-1 sm:px-2">
                        <h3 className={`my-auto w-full break-words text-center ${(currentCard.term ?? '').includes('```') ? 'text-xs sm:text-sm font-semibold leading-snug' : 'text-xl sm:text-3xl font-bold leading-relaxed'} text-slate-900 dark:text-white`}>
                          <InlineCodeText text={currentCard.term ?? ''} />
                        </h3>
                      </div>
                    </div>
                  </div>

                  {/* Mặt sau: Định nghĩa + đánh giá */}
                  <div
                    aria-hidden={!isFlipped}
                    className="absolute inset-0 flex h-full w-full flex-col overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-[0_18px_45px_rgba(59,130,246,0.14)] [backface-visibility:hidden] [transform:rotateY(180deg)] dark:border-blue-900/60 dark:bg-slate-900 sm:rounded-3xl"
                  >
                    <div
                      role="button"
                      tabIndex={isFlipped ? 0 : -1}
                      aria-label="Lật thẻ để xem thuật ngữ"
                      onClick={toggleFlip}
                      onKeyDown={handleCardSurfaceKeyDown}
                      className="flex min-h-0 flex-1 cursor-pointer flex-col px-4 pt-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 sm:px-6 sm:pt-6"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="shrink-0 rounded-lg bg-emerald-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                          Định nghĩa
                        </span>
                        <span className="min-w-0 truncate text-xs font-semibold text-slate-400">{title || 'Flashcard'}</span>
                      </div>

                      <div className="mt-3 flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-1 py-1 sm:px-2">
                        <div className={`my-auto w-full break-words text-center ${definitionText.includes('```') ? 'text-xs sm:text-sm' : 'text-base sm:text-xl'} font-medium leading-relaxed text-slate-800 dark:text-slate-200`}>
                          <InlineCodeText text={definitionText} />
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-center gap-3 border-t border-slate-100 px-4 pb-4 pt-3 dark:border-slate-800 sm:px-6 sm:pb-6">
                      <button
                        type="button"
                        tabIndex={isFlipped ? 0 : -1}
                        disabled={isTransitioning || isFinishing}
                        onClick={() => void handleRecall(true)}
                        className="min-h-[44px] flex-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-sm font-bold text-rose-500 transition-all hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:text-rose-400"
                      >
                        Chưa nhớ
                        <span className={`mt-1 text-[10px] font-normal opacity-70 ${keyboardHintClass}`}>Phím 1</span>
                      </button>

                      <button
                        type="button"
                        tabIndex={isFlipped ? 0 : -1}
                        disabled={isTransitioning || isFinishing}
                        onClick={() => void handleRecall(false)}
                        className="min-h-[44px] flex-1 rounded-xl bg-emerald-600 px-3 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Đã nhớ
                        <span className={`mt-1 text-[10px] font-normal opacity-80 ${keyboardHintClass}`}>Phím 2</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 sm:mt-5 sm:gap-3">
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={currentIndex === 0 || isTransitioning}
                  aria-label="Thẻ trước"
                  className="inline-flex h-11 min-w-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white/80 px-3 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="hidden min-[360px]:inline">Trước</span>
                </button>

                <button
                  type="button"
                  disabled={isTransitioning}
                  onClick={toggleFlip}
                  className="inline-flex h-11 min-w-0 items-center justify-center gap-2 justify-self-center rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 px-4 text-xs font-bold text-white shadow-lg shadow-blue-500/25 transition hover:from-blue-600 hover:to-indigo-600 disabled:opacity-50 sm:min-w-[150px]"
                >
                  <RotateCw className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{isFlipped ? 'Xem thuật ngữ' : 'Xem đáp án'}</span>
                </button>

                <button
                  type="button"
                  onClick={goNext}
                  disabled={isTransitioning || isFinishing}
                  aria-label="Thẻ tiếp theo"
                  className="inline-flex h-11 min-w-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white/80 px-3 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <span className="hidden min-[360px]:inline">Tiếp theo</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-3 min-h-5 text-center" aria-live="polite">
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

              <div className={`mt-4 text-center text-xs text-slate-400 ${keyboardHintClass}`}>
                Space: Lật thẻ &nbsp; | &nbsp; 1: Chưa nhớ &nbsp; | &nbsp; 2: Đã nhớ
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-300 sm:p-8">
              Bộ flashcard này chưa có thẻ nào để học.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
