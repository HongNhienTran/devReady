import React, { useEffect, useState, useRef, useMemo } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import {
  quizService,
  QuizAttemptResponse,
  QuizQuestionItem,
  QuizResultResponse,
} from '@/services/quizService';
import {
  Clock,
  Flag,
  ChevronLeft,
  ChevronRight,
  Send,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  BookOpen,
  ArrowRight,
  ExternalLink,
  Lightbulb,
  LogOut,
  RefreshCw,
} from 'lucide-react';
import { requestStudyFullscreen, exitStudyFullscreen, isStudyFullscreen } from '@/utils/fullscreen';
import { parseCodeSnippetDisplay } from '@/utils/codeSnippet';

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
  const [markedForReview, setMarkedForReview] = useState<Record<number, boolean>>({}); // questionId -> boolean

  // State chế độ Luyện tập: questionId -> { isCorrect, selectedOptionId, correctOptionId }
  const [practiceFeedback, setPracticeFeedback] = useState<Record<number, { isCorrect: boolean; selectedOptionId: number }>>({});

  // Countdown timer cho chế độ Exam (giây)
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [timeSpent, setTimeSpent] = useState<number>(0);

  // Modals
  const [showSubmitModal, setShowSubmitModal] = useState<boolean>(false);
  const [showExitModal, setShowExitModal] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const isIntentionalExit = useRef<boolean>(false);

  useEffect(() => {
    void requestStudyFullscreen();

    const handleFsChange = () => {
      // Khi thoát toàn màn hình (bấm Esc hoặc F11) mà không phải do nộp bài/xác nhận thoát
      if (!document.fullscreenElement && !(document as any).webkitFullscreenElement) {
        if (!isIntentionalExit.current) {
          setShowExitModal(true);
        }
      }
    };

    document.addEventListener('fullscreenchange', handleFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      void exitStudyFullscreen();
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
          const reviewMap: Record<number, boolean> = {};
          res.savedAnswers.forEach((ans) => {
            if (ans.selectedOptionId) {
              answersMap[ans.questionId] = ans.selectedOptionId;
            }
            if (ans.isMarkedForReview) {
              reviewMap[ans.questionId] = true;
            }
          });
          setSelectedAnswers(answersMap);
          setMarkedForReview(reviewMap);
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
        isMarkedForReview: markedForReview[questionId] || false,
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

  // 4. Toggle đánh dấu xem lại
  const handleToggleReview = async (questionId: number) => {
    const nextVal = !markedForReview[questionId];
    setMarkedForReview((prev) => ({ ...prev, [questionId]: nextVal }));

    if (attempt) {
      try {
        await quizService.saveAnswer(attempt.id, {
          questionId,
          selectedOptionId: selectedAnswers[questionId] || undefined,
          isMarkedForReview: nextVal,
          currentQuestionIndex: currentIndex,
        });
      } catch (err) {
        console.warn('>>> Lỗi lưu cờ xem lại:', err);
      }
    }
  };

  // 5. Nộp bài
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
      void exitStudyFullscreen();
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
  const markedCount = Object.values(markedForReview).filter(Boolean).length;
  const progressPercent = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  if (isLoading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center space-y-4">
        <RefreshCw className="w-10 h-10 text-brand-600 animate-spin" />
        <p className="text-base font-semibold text-slate-700 dark:text-slate-300">
          Đang khởi tạo phòng làm bài {mode === 'EXAM' ? 'thi' : 'luyện tập'}...
        </p>
      </div>
    );
  }

  if (loadError || !attempt || !currentQuestion) {
    return (
      <div className="max-w-xl mx-auto my-16 p-8 text-center rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl space-y-4">
        <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Không thể tải đề thi</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">{loadError || 'Đề thi không tồn tại hoặc đã bị gỡ.'}</p>
        <button
          type="button"
          onClick={() => { isIntentionalExit.current = true; void exitStudyFullscreen(); navigate('/quizzes'); }}
          className="px-5 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-sm hover:bg-brand-700 transition"
        >
          Quay lại danh sách Quiz
        </button>
      </div>
    );
  }

  // Parse tài liệu tham khảo nếu có
  let referencesList: { url: string; label: string }[] = [];
  if (currentQuestion.referencesUrl) {
    try {
      referencesList = JSON.parse(currentQuestion.referencesUrl);
    } catch {
      referencesList = [];
    }
  }

  const isCurrentAnsweredInPractice = Boolean(practiceFeedback[currentQuestion.id]);
  const currentFeedback = practiceFeedback[currentQuestion.id];

  // Scroll đến câu hỏi cụ thể trong chế độ EXAM hoặc chuyển câu trong PRACTICE
  const handleJumpToQuestion = (index: number) => {
    setCurrentIndex(index);
    if (mode === 'EXAM') {
      const el = document.getElementById(`exam-question-${index + 1}`);
      if (el) {
        const yOffset = -90;
        const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 pb-16">
      {/* 1. Sticky Top Navigation Header */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Exit & Quiz Info */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setShowExitModal(true)}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              title="Thoát phòng thi"
            >
              <LogOut className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider ${
                  mode === 'EXAM'
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300'
                    : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                }`}>
                  {mode === 'EXAM' ? 'Chế độ thi' : 'Chế độ luyện tập'}
                </span>
                <span className="text-xs text-slate-400">•</span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
                  {attempt.topic || 'Chuyên môn'}
                </span>
              </div>
              <h1 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
                {attempt.quizTitle}
              </h1>
            </div>
          </div>

          {/* Right: Timer (if EXAM) & Submit Action */}
          <div className="flex items-center gap-3 shrink-0">
            {mode === 'EXAM' && (
              <div className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-mono font-black text-sm border transition ${
                timeLeft <= 60
                  ? 'bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-950/50 dark:border-rose-800 dark:text-rose-400 animate-pulse'
                  : timeLeft <= 300
                  ? 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/50 dark:border-amber-800 dark:text-amber-400'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
              }`}>
                <Clock className="w-4 h-4 shrink-0" />
                <span>{formatTime(timeLeft)}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs sm:text-sm shadow-xs transition active:scale-95 cursor-pointer flex items-center gap-1.5"
            >
              <Send className="w-4 h-4" />
              <span>{mode === 'EXAM' ? 'Nộp bài thi' : 'Kết thúc luyện tập'}</span>
            </button>
          </div>
        </div>

        {/* Linear Progress Bar */}
        <div className="w-full h-1 bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full bg-brand-600 transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      {/* 2. Main Content Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* CỘT TRÁI (8/12): KHU VỰC CÂU HỎI */}
          <div className="lg:col-span-8 space-y-6">
            
            {mode === 'EXAM' ? (
              /* ================== CHẾ ĐỘ THI (CUỘN XEM TOÀN BỘ CÂU HỎI) ================== */
              <div className="space-y-6">
                {questions.map((question, qIdx) => {
                  const qNumber = qIdx + 1;
                  const isAnswered = selectedAnswers[question.id] !== undefined;
                  const isMarked = markedForReview[question.id];

                  return (
                    <div
                      key={question.id}
                      id={`exam-question-${qNumber}`}
                      className={`bg-white dark:bg-slate-900 rounded-3xl border p-6 sm:p-8 shadow-xs space-y-6 transition-all duration-200 scroll-mt-24 ${
                        isMarked
                          ? 'border-amber-400 dark:border-amber-600 ring-2 ring-amber-400/20 shadow-amber-500/5'
                          : 'border-slate-200/90 dark:border-slate-800'
                      }`}
                    >
                      {/* Header từng câu */}
                      <div className="flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800/80 pb-4">
                        <div className="flex items-center gap-2.5">
                          <span className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center ${
                            isAnswered
                              ? 'bg-emerald-600 text-white shadow-2xs'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}>
                            {qNumber}
                          </span>
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            Câu {qNumber} / {totalQuestions}
                          </span>
                          {isAnswered && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200/60 dark:border-emerald-800/40">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Đã chọn</span>
                            </span>
                          )}
                        </div>

                        {/* Nút Flag xem lại */}
                        <button
                          type="button"
                          onClick={() => handleToggleReview(question.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                            isMarked
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-300 dark:border-amber-700'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                          }`}
                        >
                          <Flag className={`w-3.5 h-3.5 ${isMarked ? 'fill-amber-500 text-amber-500' : ''}`} />
                          <span>{isMarked ? 'Đã gắn cờ' : 'Gắn cờ xem lại'}</span>
                        </button>
                      </div>

                      {/* Nội dung câu hỏi (Stem) */}
                      <div className="space-y-4">
                        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed whitespace-pre-line">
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
                              <pre className="p-4 font-mono text-xs sm:text-sm overflow-x-auto leading-relaxed">
                                <code>{parsed.code}</code>
                              </pre>
                            </div>
                          );
                        })()}
                      </div>

                      {/* Danh sách 4 lựa chọn (Options) */}
                      <div className="space-y-3 pt-2">
                        {question.options.map((option, optIdx) => {
                          const letter = String.fromCharCode(65 + optIdx); // A, B, C, D
                          const isSelected = selectedAnswers[question.id] === option.id;

                          return (
                            <button
                              key={option.id}
                              type="button"
                              onClick={() => handleSelectOption(question.id, option.id)}
                              className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 group cursor-pointer active:scale-[0.99] ${
                                isSelected
                                  ? 'border-brand-600 bg-brand-50/80 dark:bg-brand-950/50 text-brand-900 dark:text-brand-100 font-bold ring-2 ring-brand-500/20 shadow-xs'
                                  : 'border-slate-200 dark:border-slate-800 hover:border-brand-400 hover:bg-brand-50/40 dark:hover:bg-brand-950/30 text-slate-800 dark:text-slate-200'
                              }`}
                            >
                              <span className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs shrink-0 transition ${
                                isSelected
                                  ? 'bg-brand-600 text-white font-bold'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                              }`}>
                                {letter}
                              </span>
                              <span className="text-sm sm:text-base leading-relaxed flex-1 pt-0.5">
                                {option.content}
                              </span>
                              {isSelected && (
                                <CheckCircle2 className="w-5 h-5 text-brand-600 dark:text-brand-400 shrink-0 self-center" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {/* Footer cuối bài thi: Nút nộp bài */}
                <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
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
                    className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-sm shadow-sm transition active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>Nộp bài thi</span>
                  </button>
                </div>
              </div>
            ) : (
              /* ================== CHẾ ĐỘ LUYỆN TẬP (HIỂN THỊ TỪNG CÂU) ================== */
              <div className="space-y-6">
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
                  <div className="flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800/80 pb-4">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 font-black text-sm flex items-center justify-center">
                        {currentIndex + 1}
                      </span>
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                        Câu {currentIndex + 1} / {totalQuestions}
                      </span>
                    </div>
                  </div>

                  {/* Nội dung câu hỏi (Stem) */}
                  <div className="space-y-4">
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed whitespace-pre-line">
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
                          <pre className="p-4 font-mono text-xs sm:text-sm overflow-x-auto leading-relaxed">
                            <code>{parsed.code}</code>
                          </pre>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Danh sách 4 lựa chọn (Options) */}
                  <div className="space-y-3 pt-2">
                    {currentQuestion.options.map((option, optIdx) => {
                      const letter = String.fromCharCode(65 + optIdx); // A, B, C, D
                      const isSelected = selectedAnswers[currentQuestion.id] === option.id;

                      let optionStyle = 'border-slate-200 dark:border-slate-800 hover:border-brand-400 hover:bg-brand-50/40 dark:hover:bg-brand-950/30 text-slate-800 dark:text-slate-200';
                      let badgeStyle = 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300';

                      if (isCurrentAnsweredInPractice) {
                        if (option.isCorrect) {
                          // Đáp án ĐÚNG luôn sáng xanh
                          optionStyle = 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold';
                          badgeStyle = 'bg-emerald-600 text-white font-bold';
                        } else if (isSelected && !currentFeedback?.isCorrect) {
                          // Đáp án SAI mà người dùng lỡ chọn -> sáng đỏ
                          optionStyle = 'border-rose-500 bg-rose-50/80 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 line-through';
                          badgeStyle = 'bg-rose-600 text-white font-bold';
                        } else {
                          // Các đáp án sai khác -> mờ đi
                          optionStyle = 'border-slate-200 dark:border-slate-800 opacity-60 text-slate-500 dark:text-slate-500';
                          badgeStyle = 'bg-slate-100 dark:bg-slate-800 text-slate-400';
                        }
                      } else if (isSelected) {
                        optionStyle = 'border-brand-600 bg-brand-50/80 dark:bg-brand-950/50 text-brand-900 dark:text-brand-100 font-bold ring-2 ring-brand-500/20';
                        badgeStyle = 'bg-brand-600 text-white font-bold';
                      }

                      return (
                        <button
                          key={option.id}
                          type="button"
                          disabled={isCurrentAnsweredInPractice}
                          onClick={() => handleSelectOption(currentQuestion.id, option.id)}
                          className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 group cursor-pointer active:scale-[0.99] ${optionStyle}`}
                        >
                          <span className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs shrink-0 transition ${badgeStyle}`}>
                            {letter}
                          </span>
                          <span className="text-sm sm:text-base leading-relaxed flex-1 pt-0.5">
                            {option.content}
                          </span>
                          {isCurrentAnsweredInPractice && option.isCorrect && (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 self-center" />
                          )}
                          {isCurrentAnsweredInPractice && isSelected && !currentFeedback?.isCorrect && (
                            <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 self-center" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Phản hồi tức thì cho Chế độ PRACTICE: Rationale & Short Answer */}
                  {isCurrentAnsweredInPractice && (
                    <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800 animate-fadeIn">
                      {/* Banner kết quả Đúng/Sai */}
                      <div className={`p-4 rounded-2xl flex items-center gap-3 ${
                        currentFeedback?.isCorrect
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                          : 'bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                      }`}>
                        {currentFeedback?.isCorrect ? (
                          <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="w-6 h-6 text-rose-600 dark:text-rose-400 shrink-0" />
                        )}
                        <div>
                          <h4 className="text-sm font-bold">
                            {currentFeedback?.isCorrect ? 'Chính xác! Bạn đã chọn đúng.' : 'Chưa chính xác! Hãy xem giải thích bên dưới.'}
                          </h4>
                          <p className="text-xs opacity-90 mt-0.5">
                            {currentFeedback?.isCorrect ? 'Tuyệt vời, hãy ghi nhớ kiến thức cốt lõi này.' : 'Đừng lo lắng, học từ lỗi sai là cách ghi nhớ lâu nhất.'}
                          </p>
                        </div>
                      </div>

                      {/* Lời giải thích chi tiết từng lựa chọn (Rationale) */}
                      <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-750 space-y-3">
                        <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                          <BookOpen className="w-4 h-4 text-brand-600" />
                          <span>Giải thích chi tiết (Rationale)</span>
                        </h4>
                        <div className="space-y-2">
                          {currentQuestion.options.map((opt, idx) => (
                            <div key={opt.id} className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                              <strong className={opt.isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-200'}>
                                Đáp án {String.fromCharCode(65 + idx)}:
                              </strong>{' '}
                              {opt.explanation || (opt.isCorrect ? 'Đáp án đúng theo chuẩn tài liệu.' : 'Phương án chưa chính xác.')}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Tóm tắt kiến thức cốt lõi (Short Answer) */}
                      {currentQuestion.shortAnswer && (
                        <div className="p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 text-amber-950 dark:text-amber-200 space-y-1">
                          <h5 className="text-xs font-bold flex items-center gap-1.5 text-amber-900 dark:text-amber-300">
                            <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                            <span>Tóm tắt đúc kết</span>
                          </h5>
                          <p className="text-xs leading-relaxed">{currentQuestion.shortAnswer}</p>
                        </div>
                      )}

                      {/* Tài liệu tham khảo (References) */}
                      {referencesList.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                          <span className="text-slate-400 font-medium">Nguồn tham khảo:</span>
                          {referencesList.map((ref, idx) => (
                            <a
                              key={idx}
                              href={ref.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-brand-600 dark:text-brand-400 hover:underline font-semibold"
                            >
                              <span>{ref.label || ref.url}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Bottom Question Pagination Controller (Chế độ Practice) */}
                <div className="flex items-center justify-between gap-4">
                  <button
                    type="button"
                    disabled={currentIndex === 0}
                    onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                    className="px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-bold text-xs sm:text-sm hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition cursor-pointer flex items-center gap-1.5"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Câu trước</span>
                  </button>

                  {currentIndex < totalQuestions - 1 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentIndex((prev) => Math.min(totalQuestions - 1, prev + 1))}
                      className="px-5 py-2.5 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs sm:text-sm shadow-xs transition active:scale-95 cursor-pointer flex items-center gap-1.5"
                    >
                      <span>Câu tiếp theo</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowSubmitModal(true)}
                      className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-xs transition active:scale-95 cursor-pointer flex items-center gap-1.5"
                    >
                      <span>Hoàn thành bài làm</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* CỘT PHẢI (4/12): QUESTION PALETTE / MA TRẬN CÂU HỎI */}
          <div className="lg:col-span-4 sticky top-24 space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-6 shadow-xs space-y-5">
              
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-3">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Danh sách câu hỏi</span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold">
                    {answeredCount}/{totalQuestions}
                  </span>
                </h3>
              </div>

              {/* Bảng chú giải trạng thái */}
              <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-md bg-emerald-600 shrink-0" />
                  <span>Đã làm ({answeredCount})</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-md bg-slate-200 dark:bg-slate-800 shrink-0" />
                  <span>Chưa làm ({totalQuestions - answeredCount})</span>
                </div>
                {mode === 'EXAM' && (
                  <div className="flex items-center gap-1.5 col-span-2">
                    <span className="w-3 h-3 rounded-md bg-amber-400 shrink-0 flex items-center justify-center text-[8px] text-white">★</span>
                    <span>Đánh dấu xem lại ({markedCount})</span>
                  </div>
                )}
              </div>

              {/* Lưới câu hỏi (Question Grid) */}
              <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-5 gap-2 max-h-[45vh] overflow-y-auto pr-1">
                {questions.map((q, idx) => {
                  const isAnswered = selectedAnswers[q.id] !== undefined;
                  const isMarked = markedForReview[q.id];
                  const isCurrent = idx === currentIndex;

                  let cellStyle = 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-transparent hover:bg-slate-200 dark:hover:bg-slate-700';

                  if (isAnswered) {
                    cellStyle = 'bg-emerald-600 text-white font-black shadow-2xs';
                  }

                  if (isMarked) {
                    cellStyle = 'bg-amber-100 text-amber-900 border-2 border-amber-400 font-black';
                  }

                  if (isCurrent && mode === 'PRACTICE') {
                    cellStyle += ' ring-2 ring-brand-500 ring-offset-2 dark:ring-offset-slate-900';
                  }

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => handleJumpToQuestion(idx)}
                      className={`relative h-10 rounded-xl font-extrabold text-xs transition flex items-center justify-center cursor-pointer ${cellStyle}`}
                    >
                      <span>{idx + 1}</span>
                      {isMarked && (
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-500 rounded-full" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Nút nộp bài */}
              <button
                type="button"
                onClick={() => setShowSubmitModal(true)}
                className="w-full py-3 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-sm shadow-sm transition active:scale-95 cursor-pointer flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>{mode === 'EXAM' ? 'Nộp bài thi' : 'Hoàn thành luyện tập'}</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* MODAL 1: XÁC NHẬN NỘP BÀI */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-5 animate-scaleUp">
            <div className="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center mx-auto">
              <Send className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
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
                className="py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Làm tiếp
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmit}
                className="py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-xs transition active:scale-95 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? 'Đang chấm điểm...' : 'Xác nhận nộp'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: XÁC NHẬN THOÁT */}
      {showExitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-5 animate-scaleUp">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
              <LogOut className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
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
                className="py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Ở lại làm tiếp
              </button>
              <button
                type="button"
                onClick={() => { isIntentionalExit.current = true; void exitStudyFullscreen(); navigate('/quizzes'); }}
                className="py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-xs transition active:scale-95 cursor-pointer"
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
