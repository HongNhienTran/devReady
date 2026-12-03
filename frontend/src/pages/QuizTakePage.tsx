import React, { useCallback, useEffect, useState, useRef, useMemo } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import {
  quizService,
  QuizAttemptResponse,
  QuizQuestionItem,
  QuizResultResponse,
} from '@/services/quizService';
import {
  Clock,
  Send,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Lightbulb,
  ChevronDown,
  ArrowLeft,
  LogOut,
  RefreshCw,
} from 'lucide-react';
import { parseCodeSnippetDisplay } from '@/utils/codeSnippet';
import { useDismissOnEscape } from '@/hooks/useDismissOnEscape';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

const scrollBehavior = (): ScrollBehavior => (prefersReducedMotion() ? 'auto' : 'smooth');

export const QuizTakePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const mode = (searchParams.get('mode') || 'EXAM').toUpperCase() as 'PRACTICE' | 'EXAM';

  const [attempt, setAttempt] = useState<QuizAttemptResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // State bài làm
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({}); // questionId -> optionId

  // State chế độ Luyện tập: questionId -> { isCorrect, selectedOptionId, correctOptionId }
  const [practiceFeedback, setPracticeFeedback] = useState<Record<number, { isCorrect: boolean; selectedOptionId: number }>>({});
  // Giải thích chi tiết luôn thu gọn; chỉ mở khi người dùng bấm (lưu theo questionId đang mở)
  const [openExplanationId, setOpenExplanationId] = useState<number | null>(null);

  // Countdown timer cho chế độ Exam (giây)
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [timeSpent, setTimeSpent] = useState<number>(0);

  // Modals
  const [showSubmitModal, setShowSubmitModal] = useState<boolean>(false);
  const [showExitModal, setShowExitModal] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const isIntentionalExit = useRef<boolean>(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const questionCardRef = useRef<HTMLDivElement | null>(null);
  const mobileStripRef = useRef<HTMLDivElement | null>(null);

  useDismissOnEscape(showSubmitModal && !isSubmitting, () => setShowSubmitModal(false));
  useDismissOnEscape(showExitModal && !showSubmitModal, () => setShowExitModal(false));

  // Chặn nút Back của trình duyệt để tránh rời phòng làm bài ngoài ý muốn
  useEffect(() => {
    window.history.pushState(null, '', window.location.href);

    const handlePopState = () => {
      if (!isIntentionalExit.current) {
        window.history.pushState(null, '', window.location.href);
        setShowExitModal(true);
      }
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  // 1. Khởi tạo lượt làm bài từ backend
  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    setLoadError(null);

    quizService.startAttempt(id, mode)
      .then((res) => {
        setAttempt(res);
        setCurrentIndex(res.currentQuestionIndex || 0);

        // Khởi tạo thời gian làm bài (nếu EXAM)
        const durationSec = (res.durationMinutes || 15) * 60;
        setTimeLeft(durationSec);

        // Nạp các câu đã làm trước đó nếu có (SavedAnswers)
        if (res.savedAnswers && res.savedAnswers.length > 0) {
          const answersMap: Record<number, number> = {};
          const feedbackMap: Record<number, { isCorrect: boolean; selectedOptionId: number }> = {};
          res.savedAnswers.forEach((ans) => {
            if (ans.selectedOptionId) {
              answersMap[ans.questionId] = ans.selectedOptionId;
              if (mode === 'PRACTICE') {
                const q = res.questions?.find((question) => question.id === ans.questionId);
                const opt = q?.options?.find((o) => o.id === ans.selectedOptionId);
                const isCorrect = ans.isCorrect ?? opt?.isCorrect ?? false;
                feedbackMap[ans.questionId] = {
                  isCorrect,
                  selectedOptionId: ans.selectedOptionId,
                };
              }
            }
          });
          setSelectedAnswers(answersMap);
          if (mode === 'PRACTICE') {
            setPracticeFeedback(feedbackMap);
          }
        }
      })
      .catch((err) => {
        console.error('>>> Lỗi khi khởi tạo bài Quiz:', err);
        setLoadError('Không thể tải bài trắc nghiệm. Vui lòng thử lại sau.');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [id, mode]);

  // 2. Countdown Timer cho chế độ EXAM
  useEffect(() => {
    if (mode !== 'EXAM' || !attempt || isSubmitting) return;

    timerRef.current = setInterval(() => {
      setTimeSpent((prev) => prev + 1);
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [mode, attempt, isSubmitting]);

  // Đếm thời gian cho chế độ PRACTICE
  useEffect(() => {
    if (mode !== 'PRACTICE' || !attempt || isSubmitting) return;
    const practiceTimer = setInterval(() => {
      setTimeSpent((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(practiceTimer);
  }, [mode, attempt, isSubmitting]);

  const questions: QuizQuestionItem[] = useMemo(() => attempt?.questions || [], [attempt]);
  const currentQuestion: QuizQuestionItem | undefined = questions[currentIndex];
  const totalQuestions = questions.length;

  // EXAM: cập nhật câu hiện tại theo vị trí cuộn để palette / thanh câu hỏi mobile luôn đồng bộ
  useEffect(() => {
    if (mode !== 'EXAM' || questions.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (!visible) return;
        const index = Number((visible.target as HTMLElement).dataset.questionIndex);
        if (Number.isInteger(index)) setCurrentIndex(index);
      },
      { rootMargin: '-35% 0px -55% 0px' },
    );

    questions.forEach((_, index) => {
      const el = document.getElementById(`exam-question-${index + 1}`);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [mode, questions]);

  // Giữ ô câu hiện tại trong tầm nhìn của thanh câu hỏi cuộn ngang trên mobile
  useEffect(() => {
    const strip = mobileStripRef.current;
    if (!strip) return;
    const chip = strip.querySelector<HTMLElement>(`[data-strip-index="${currentIndex}"]`);
    if (!chip) return;
    const targetLeft = chip.offsetLeft - strip.clientWidth / 2 + chip.clientWidth / 2;
    strip.scrollTo({ left: Math.max(0, targetLeft), behavior: scrollBehavior() });
  }, [currentIndex]);

  const getHeaderOffset = useCallback(() => (headerRef.current?.offsetHeight ?? 72) + 12, []);

  // 3. Xử lý chọn đáp án
  const handleSelectOption = async (questionId: number, optionId: number) => {
    // Với chế độ PRACTICE: Nếu câu này đã trả lời rồi -> Khóa, không cho chọn lại!
    if (mode === 'PRACTICE' && practiceFeedback[questionId]) {
      return;
    }

    // Cập nhật state local
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionId }));

    // Gửi lưu về server
    try {
      const saveRes = await quizService.saveAnswer(attempt!.id, {
        questionId,
        selectedOptionId: optionId,
        currentQuestionIndex: currentIndex,
      });

      // Với chế độ PRACTICE: Nhận ngay phản hồi Đúng/Sai từ server và khóa câu này
      if (mode === 'PRACTICE') {
        const option = currentQuestion?.options.find((o) => o.id === optionId);
        const isCorrect = saveRes.isCorrect ?? option?.isCorrect ?? false;
        setPracticeFeedback((prev) => ({
          ...prev,
          [questionId]: {
            isCorrect,
            selectedOptionId: optionId,
          },
        }));
      }
    } catch (err) {
      console.warn('>>> Lỗi lưu đáp án:', err);
    }
  };

  // 4. Nộp bài
  const handleSubmit = async () => {
    if (!attempt || isSubmitting) return;
    setIsSubmitting(true);
    setShowSubmitModal(false);

    try {
      const result: QuizResultResponse = await quizService.submitAttempt(attempt.id, {
        timeSpentSeconds: timeSpent,
      });
      // Chuyển sang trang kết quả
      isIntentionalExit.current = true;
      navigate(`/quizzes/attempts/${attempt.id}/result`, { state: { result } });
    } catch (err) {
      console.error('>>> Lỗi khi nộp bài:', err);
      setIsSubmitting(false);
      alert('Có lỗi xảy ra khi nộp bài. Vui lòng thử lại!');
    }
  };

  const handleAutoSubmit = () => {
    alert('⏰ Đã hết thời gian làm bài! Hệ thống đang tự động nộp bài của bạn.');
    handleSubmit();
  };

  // Định dạng thời gian MM:SS
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Thống kê số lượng câu
  const answeredCount = Object.keys(selectedAnswers).length;
  const progressPercent = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  if (isLoading) {
    return (
      <div className="min-h-[80dvh] px-4 flex flex-col items-center justify-center space-y-4 text-center" role="status">
        <RefreshCw className="w-10 h-10 text-brand-600 motion-safe:animate-spin" aria-hidden="true" />
        <p className="text-base font-semibold text-slate-700 dark:text-slate-300">
          Đang khởi tạo phòng làm bài {mode === 'EXAM' ? 'Thi' : 'luyện tập'}...
        </p>
      </div>
    );
  }

  if (loadError || !attempt || !currentQuestion) {
    return (
      <div className="max-w-xl mx-4 sm:mx-auto my-16 p-6 sm:p-8 text-center rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl space-y-4">
        <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Không thể tải đề thi</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">{loadError || 'Đề thi không tồn tại hoặc đã bị gỡ.'}</p>
        <button
          type="button"
          onClick={() => { isIntentionalExit.current = true; navigate('/quizzes'); }}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-sm hover:bg-brand-700 transition"
        >
          Quay lại danh sách Quiz
        </button>
      </div>
    );
  }

  const isCurrentAnsweredInPractice = Boolean(practiceFeedback[currentQuestion.id]);
  const currentFeedback = practiceFeedback[currentQuestion.id];
  const isExplanationOpen = openExplanationId === currentQuestion.id;

  // Scroll đến câu hỏi cụ thể trong chế độ EXAM hoặc chuyển câu trong PRACTICE
  const handleJumpToQuestion = (index: number) => {
    if (index < 0 || index >= totalQuestions) return;
    setCurrentIndex(index);

    const el = mode === 'EXAM'
      ? document.getElementById(`exam-question-${index + 1}`)
      : questionCardRef.current;
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
      // PRACTICE: chỉ cuộn lên khi đầu câu hỏi đã trôi khỏi màn hình
      if (mode === 'EXAM' || y < window.scrollY) {
        window.scrollTo({ top: Math.max(0, y), behavior: scrollBehavior() });
      }
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#f4f7fc] dark:bg-slate-950 pb-[calc(64px+env(safe-area-inset-bottom))]">
      {/* 1. Sticky Top Navigation Header */}
      <header ref={headerRef} className="sticky top-0 z-40 bg-white dark:bg-slate-900 shadow-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-h-14 sm:min-h-16 py-1.5 sm:py-0 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Exit & Quiz Info */}
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setShowExitModal(true)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
              aria-label="Thoát phòng thi"
              title="Thoát phòng thi"
            >
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            {/* Tên bộ đề */}
            <h1 className="min-w-0 flex-1 truncate text-sm sm:text-lg lg:text-xl font-extrabold text-slate-900 dark:text-white">
              {attempt.quizTitle}
            </h1>
            {/* Nhãn chế độ (chỉ hiện với Thi thử) */}
            {mode === 'EXAM' && (
              <span className="hidden min-[360px]:inline-flex px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider whitespace-nowrap shrink-0 bg-blue-100 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300">
                Thi thử
              </span>
            )}

          </div>

          {/* Right: Timer (if EXAM) & Submit Action */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {mode === 'EXAM' && (
              <div
                role="timer"
                aria-label={`Thời gian còn lại ${formatTime(timeLeft)}`}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-xl font-mono font-black text-xs sm:text-sm border tabular-nums whitespace-nowrap transition ${timeLeft <= 60
                ? 'bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-950/50 dark:border-rose-800 dark:text-rose-400 motion-safe:animate-pulse'
                : timeLeft <= 300
                  ? 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/50 dark:border-amber-800 dark:text-amber-400'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                }`}>
                <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
                <span aria-hidden="true">{formatTime(timeLeft)}</span>
              </div>
            )}

            {/* PRACTICE: nút kết thúc đặt ở góc trên phải, tách xa nút "Câu tiếp theo" để tránh bấm nhầm */}
            {mode === 'PRACTICE' && (
              <button
                type="button"
                onClick={() => setShowSubmitModal(true)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-brand-600 px-3 sm:px-5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-brand-700 transition cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
              >
                <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
                <span>Hoàn thành</span>
              </button>
            )}

          </div>
        </div>

        {/* EXAM trên mobile/tablet: thanh câu hỏi cuộn ngang để nhảy nhanh tới câu bất kỳ */}
        {mode === 'EXAM' && (
          <nav aria-label="Chuyển nhanh tới câu hỏi" className="lg:hidden border-t border-slate-100 dark:border-slate-800">
            <div
              ref={mobileStripRef}
              className="flex gap-1.5 overflow-x-auto overscroll-x-contain px-3 py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {questions.map((q, idx) => {
                const isAnswered = selectedAnswers[q.id] !== undefined;
                const isCurrent = idx === currentIndex;
                return (
                  <button
                    key={q.id}
                    type="button"
                    data-strip-index={idx}
                    onClick={() => handleJumpToQuestion(idx)}
                    aria-label={`Câu ${idx + 1}${isAnswered ? ', đã làm' : ', chưa làm'}`}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`h-11 min-w-[44px] shrink-0 rounded-xl text-xs font-extrabold transition ${
                      isCurrent
                        ? 'bg-brand-600 text-white ring-2 ring-brand-600 ring-offset-1 ring-offset-white dark:ring-offset-slate-900'
                        : isAnswered
                          ? 'bg-emerald-700 text-white'
                          : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </nav>
        )}

        {/* Linear Progress Bar */}
        <div
          className="w-full h-1 bg-brand-100/70 dark:bg-slate-800"
          role="progressbar"
          aria-label="Tiến độ làm bài"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPercent}
        >
          <div
            className="h-full bg-brand-600 transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      {/* 2. Main Content Grid */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3 sm:pt-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">

          {/* CỘT TRÁI (8/12): KHU VỰC CÂU HỎI */}
          <div className="lg:col-span-8 min-w-0 space-y-4">

            {mode === 'EXAM' ? (
              /* ================== CHẾ ĐỘ THI (CUỘN XEM TOÀN BỘ CÂU HỎI) ================== */
              <div className="space-y-4">
                {questions.map((question, qIdx) => {
                  const qNumber = qIdx + 1;
                  const isAnswered = selectedAnswers[question.id] !== undefined;

                  return (
                    <div
                      key={question.id}
                      id={`exam-question-${qNumber}`}
                      data-question-index={qIdx}
                      className="bg-white dark:bg-slate-900 rounded-3xl border p-4 sm:p-6 shadow-sm space-y-4 scroll-mt-36 lg:scroll-mt-24 border-slate-200/90 dark:border-slate-800"
                    >
                      {/* Header từng câu */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 flex-wrap items-center gap-2">
                          <span aria-hidden="true" className={`w-8 h-8 shrink-0 rounded-xl font-black text-sm flex items-center justify-center ${isAnswered
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                            }`}>
                            {qNumber}
                          </span>
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            Câu {qNumber} / {totalQuestions}
                          </span>
                          {isAnswered && (
                            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200/60 dark:border-emerald-800/40">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Đã chọn</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Nội dung câu hỏi (Stem) */}
                      <div className="space-y-4">
                        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug sm:leading-relaxed whitespace-pre-line">
                          {question.content}
                        </h2>

                        {/* Code Snippet nếu có */}
                        {(() => {
                          const parsed = parseCodeSnippetDisplay(question.codeSnippet);
                          if (!parsed?.code) return null;
                          return (
                            <div className="rounded-2xl bg-slate-950 text-slate-100 overflow-hidden border border-slate-800">
                              {parsed.lang && (
                                <div className="flex items-center px-3.5 py-1.5 bg-slate-900 border-b border-slate-800 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                                  {parsed.lang}
                                </div>
                              )}
                              <pre className="max-h-[35dvh] overflow-auto overscroll-contain p-3 sm:p-4 font-mono text-xs sm:text-sm leading-relaxed">
                                <code>{parsed.code}</code>
                              </pre>
                            </div>
                          );
                        })()}
                      </div>

                      {/* Danh sách 4 lựa chọn (Options) */}
                      <div className="space-y-2">
                        {question.options.map((option, optIdx) => {
                          const letter = String.fromCharCode(65 + optIdx); // A, B, C, D
                          const isSelected = selectedAnswers[question.id] === option.id;

                          return (
                            <button
                              key={option.id}
                              type="button"
                              onClick={() => handleSelectOption(question.id, option.id)}
                              aria-pressed={isSelected}
                              className={`w-full min-h-[44px] text-left px-3 py-2.5 sm:px-4 sm:py-3 rounded-2xl border transition-all flex items-center justify-between gap-3 group cursor-pointer motion-safe:active:scale-[0.99] ${isSelected
                                ? 'border-brand-600 bg-brand-50/80 dark:bg-brand-950/50 text-brand-900 dark:text-brand-100 font-bold ring-2 ring-brand-500/20 shadow-sm'
                                : 'border-slate-200 dark:border-slate-800 hover:border-brand-400 hover:bg-brand-50/30 dark:hover:bg-brand-950/20 text-slate-800 dark:text-slate-200'
                                }`}
                            >
                              <div className="flex items-center gap-3 min-w-0 flex-1">
                                <span className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold shrink-0 transition ${isSelected
                                  ? 'bg-brand-600 text-white shadow-sm'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 group-hover:bg-brand-100 dark:group-hover:bg-brand-950 group-hover:text-brand-600'
                                  }`}>
                                  {letter}
                                </span>
                                <span className="min-w-0 break-words text-sm sm:text-base leading-snug">
                                  {option.content}
                                </span>
                              </div>
                              {isSelected && (
                                <CheckCircle2 className="w-5 h-5 text-brand-600 dark:text-brand-400 shrink-0" aria-hidden="true" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {/* Footer cuối bài thi: Nút nộp bài */}
                <div className="p-4 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      Đã hoàn thành {answeredCount} / {totalQuestions} câu hỏi
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {totalQuestions - answeredCount > 0
                        ? `Còn ${totalQuestions - answeredCount} câu chưa trả lời. Bạn có thể cuộn lên xem lại trước khi nộp.`
                        : 'Bạn đã hoàn tất lựa chọn đáp án cho tất cả câu hỏi!'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSubmitModal(true)}
                    className="w-full sm:w-auto min-h-[44px] px-6 py-3 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-sm shadow-sm transition motion-safe:active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>Nộp bài thi</span>
                  </button>
                </div>
              </div>
            ) : (
              /* ================== CHẾ ĐỘ LUYỆN TẬP (HIỂN THỊ TỪNG CÂU) ================== */
              <div
                ref={questionCardRef}
                className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-4 sm:p-6 shadow-[0_4px_24px_-8px_rgba(15,23,42,0.12)] space-y-4 scroll-mt-24"
              >
                <span className="inline-flex px-3.5 py-1.5 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 font-extrabold text-xs sm:text-sm">
                  Câu {currentIndex + 1} / {totalQuestions}
                </span>

                {/* Nội dung câu hỏi (Stem) */}
                <div className="space-y-3">
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug sm:leading-relaxed whitespace-pre-line">
                    {currentQuestion.content}
                  </h2>

                  {/* Code Snippet nếu có */}
                  {(() => {
                    const parsed = parseCodeSnippetDisplay(currentQuestion.codeSnippet);
                    if (!parsed?.code) return null;
                    return (
                      <div className="rounded-2xl bg-slate-950 text-slate-100 overflow-hidden border border-slate-800">
                        {parsed.lang && (
                          <div className="flex items-center px-3.5 py-1.5 bg-slate-900 border-b border-slate-800 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                            {parsed.lang}
                          </div>
                        )}
                        <pre className="max-h-[35dvh] overflow-auto overscroll-contain p-3 sm:p-4 font-mono text-xs sm:text-sm leading-relaxed">
                          <code>{parsed.code}</code>
                        </pre>
                      </div>
                    );
                  })()}
                </div>

                {/* Danh sách lựa chọn: sau khi trả lời, đáp án đúng tô nền xanh, đáp án chọn sai tô nền đỏ */}
                <div className="space-y-2" role="group" aria-label="Các lựa chọn">
                  {currentQuestion.options.map((option, optIdx) => {
                    const letter = String.fromCharCode(65 + optIdx); // A, B, C, D
                    const isSelected = selectedAnswers[currentQuestion.id] === option.id;

                    if (isCurrentAnsweredInPractice) {
                      const isRight = Boolean(option.isCorrect);
                      const isWrongPick = isSelected && !isRight;
                      const tone = isRight
                        ? 'border-emerald-400 bg-emerald-50 text-slate-900 dark:border-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-50 font-semibold'
                        : isWrongPick
                          ? 'border-rose-400 bg-rose-50 text-slate-900 dark:border-rose-600 dark:bg-rose-950/50 dark:text-rose-50 font-semibold'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300';
                      const letterTone = isRight
                        ? 'bg-emerald-700 text-white'
                        : isWrongPick
                          ? 'bg-rose-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400';
                      const srLabel = isRight ? ' (đáp án đúng)' : isWrongPick ? ' (bạn chọn, sai)' : '';

                      return (
                        <div
                          key={option.id}
                          className={`w-full px-3 py-2.5 sm:px-4 sm:py-3 rounded-2xl border flex items-center gap-3 ${tone}`}
                        >
                          <span aria-hidden="true" className={`w-7 h-7 rounded-full font-bold text-sm flex items-center justify-center shrink-0 ${letterTone}`}>
                            {letter}
                          </span>
                          <span className="min-w-0 flex-1 break-words text-sm sm:text-base leading-snug">
                            <span className="sr-only">{letter}. </span>
                            {option.content}
                            <span className="sr-only">{srLabel}</span>
                          </span>
                          {isRight && (
                            <CheckCircle2 className="w-6 h-6 shrink-0 fill-emerald-600 text-white" aria-hidden="true" />
                          )}
                          {isWrongPick && (
                            <XCircle className="w-6 h-6 shrink-0 fill-rose-600 text-white" aria-hidden="true" />
                          )}
                        </div>
                      );
                    }

                    // Trạng thái chưa trả lời
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => handleSelectOption(currentQuestion.id, option.id)}
                        className="w-full min-h-[44px] text-left px-3 py-2.5 sm:px-4 sm:py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-brand-400 hover:bg-brand-50/50 dark:hover:bg-brand-950/20 text-slate-800 dark:text-slate-200 transition-all flex items-center gap-3 group cursor-pointer motion-safe:active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                      >
                        <span className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 group-hover:bg-brand-600 group-hover:text-white text-slate-600 dark:text-slate-300 font-bold text-sm flex items-center justify-center shrink-0 transition">
                          {letter}
                        </span>
                        <span className="min-w-0 break-words text-sm sm:text-base leading-snug flex-1">
                          {option.content}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Giải thích chi tiết: thu gọn mặc định, người dùng bấm để mở */}
                {isCurrentAnsweredInPractice && (() => {
                  const correctOption = currentQuestion.options.find((o) => o.isCorrect);
                  const isUserCorrect = currentFeedback?.isCorrect ?? (selectedAnswers[currentQuestion.id] === correctOption?.id);
                  const explanationText = currentQuestion.explanation || correctOption?.explanation || currentQuestion.shortAnswer;
                  const panelId = `quiz-explanation-${currentQuestion.id}`;

                  return (
                    <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/50">
                      <button
                        type="button"
                        onClick={() => setOpenExplanationId(isExplanationOpen ? null : currentQuestion.id)}
                        aria-expanded={isExplanationOpen}
                        aria-controls={panelId}
                        className="flex w-full min-h-[48px] items-center justify-between gap-3 px-4 py-2.5 text-left text-sm sm:text-base font-bold text-slate-900 dark:text-amber-50 rounded-2xl hover:bg-amber-100/60 dark:hover:bg-amber-900/30 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                      >
                        <span className="flex items-center gap-2.5">
                          <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-400 text-white">
                            <Lightbulb className="w-4 h-4" />
                          </span>
                          <span>Giải thích chi tiết</span>
                          <span className="sr-only">{isUserCorrect ? ' – bạn trả lời đúng' : ' – bạn trả lời sai'}</span>
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 transition-transform ${isExplanationOpen ? 'rotate-180' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                      {isExplanationOpen && (
                        <div id={panelId} className="max-h-[40dvh] overflow-y-auto overscroll-contain border-t border-amber-200/70 dark:border-amber-900/50 px-4 py-3">
                          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                            {explanationText || 'Xem lại kiến thức trọng tâm của chủ đề này để củng cố kỹ năng chuyên môn.'}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })()}

              </div>
            )}
          </div>

          {/* CỘT PHẢI (4/12): QUESTION PALETTE / MA TRẬN CÂU HỎI */}
          <aside aria-label="Danh sách câu hỏi" className="lg:col-span-4 lg:sticky lg:top-24 self-start">
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-4 sm:p-5 shadow-[0_4px_24px_-8px_rgba(15,23,42,0.12)] space-y-4">

              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-3">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Danh sách câu hỏi</span>
                </h3>
              </div>

              {/* Bảng chú giải trạng thái */}
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-emerald-600 shrink-0" aria-hidden="true" />
                  <span>Đã làm ({answeredCount})</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-slate-200 dark:bg-slate-700 shrink-0" aria-hidden="true" />
                  <span>Chưa làm ({totalQuestions - answeredCount})</span>
                </div>
                <div className="flex items-center gap-1.5 col-span-2">
                  <span className="w-3.5 h-3.5 rounded-full border-2 border-brand-600 dark:border-brand-400 shrink-0" aria-hidden="true" />
                  <span>Câu hiện tại</span>
                </div>
              </div>

              {/* Lưới câu hỏi (Question Grid) */}
              <div className="grid grid-cols-[repeat(auto-fill,minmax(44px,1fr))] gap-2.5 p-1.5 lg:max-h-[45vh] lg:overflow-y-auto">
                {questions.map((q, idx) => {
                  const isAnswered = selectedAnswers[q.id] !== undefined;
                  const isCurrent = idx === currentIndex;

                  // Nền thể hiện đã làm / chưa làm; ring xanh thể hiện câu hiện tại.
                  // Câu hiện tại: nền xanh dương đặc + viền đôi; đã làm: xanh lá; chưa làm: xám nhạt.
                  const cellStyle = isCurrent
                    ? 'bg-brand-600 text-white shadow-sm ring-2 ring-brand-600 ring-offset-2 ring-offset-white dark:ring-offset-slate-900'
                    : isAnswered
                      ? 'bg-emerald-700 text-white shadow-sm hover:bg-emerald-800'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700';

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => handleJumpToQuestion(idx)}
                      aria-label={`Câu ${idx + 1}${isAnswered ? ', đã làm' : ', chưa làm'}`}
                      aria-current={isCurrent ? 'step' : undefined}
                      className={`h-11 min-w-[44px] rounded-xl font-extrabold text-sm transition flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${cellStyle}`}
                    >
                      <span aria-hidden="true">{idx + 1}</span>
                    </button>
                  );
                })}
              </div>

              {/* Nút nộp bài (EXAM). PRACTICE dùng nút "Hoàn thành" ở góc trên phải */}
              {mode === 'EXAM' && (
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(true)}
                  className="w-full min-h-[44px] py-3 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-sm shadow-sm transition motion-safe:active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Nộp bài thi</span>
                </button>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* MODAL 1: XÁC NHẬN NỘP BÀI */}
      {showSubmitModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          onClick={() => { if (!isSubmitting) setShowSubmitModal(false); }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="quiz-submit-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-2xl space-y-5"
          >
            <div aria-hidden="true" className="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center mx-auto">
              <Send className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 id="quiz-submit-title" className="text-lg font-extrabold text-slate-900 dark:text-white">
                Xác nhận nộp {mode === 'EXAM' ? 'bài thi' : 'bài luyện tập'}?
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hãy kiểm tra lại số lượng câu hỏi trước khi chốt kết quả chấm điểm.
              </p>
            </div>

            {/* Thống kê trước khi nộp */}
            <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-xs">
              <div>
                <span className="text-slate-500">Đã trả lời:</span>
                <p className="font-extrabold text-emerald-600 dark:text-emerald-400 text-sm mt-0.5">
                  {answeredCount} / {totalQuestions} câu
                </p>
              </div>
              <div>
                <span className="text-slate-500">Chưa trả lời:</span>
                <p className="font-extrabold text-rose-500 text-sm mt-0.5">
                  {totalQuestions - answeredCount} câu
                </p>
              </div>
            </div>

            {totalQuestions - answeredCount > 0 && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                <span>Bạn vẫn còn {totalQuestions - answeredCount} câu chưa chọn đáp án!</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="min-h-[44px] py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Làm tiếp
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmit}
                className="min-h-[44px] py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-sm transition motion-safe:active:scale-95 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? 'Đang chấm điểm...' : 'Xác nhận nộp'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: XÁC NHẬN THOÁT */}
      {showExitModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          onClick={() => setShowExitModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="quiz-exit-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-2xl space-y-5"
          >
            <div aria-hidden="true" className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
              <LogOut className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 id="quiz-exit-title" className="text-lg font-extrabold text-slate-900 dark:text-white">
                Rời khỏi bài làm?
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Các câu trả lời bạn đã chọn sẽ được lưu tạm thời trên hệ thống. Bạn có thể tiếp tục sau.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowExitModal(false)}
                className="min-h-[44px] py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Ở lại làm tiếp
              </button>
              <button
                type="button"
                onClick={() => { isIntentionalExit.current = true; navigate('/quizzes'); }}
                className="min-h-[44px] py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm shadow-sm transition motion-safe:active:scale-95 cursor-pointer"
              >
                Thoát ra ngoài
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
