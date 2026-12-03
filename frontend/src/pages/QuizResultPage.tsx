import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { quizService, QuizResultResponse } from '@/services/quizService';
import {
  CheckCircle2,
  XCircle,
  Clock,
  RotateCcw,
  BookOpen,
  ArrowLeft,
  ExternalLink,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { parseCodeSnippetDisplay } from '@/utils/codeSnippet';

export const QuizResultPage: React.FC = () => {
  const { attemptId } = useParams<{ attemptId: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const [result, setResult] = useState<QuizResultResponse | null>(
    (location.state as any)?.result || null
  );
  const [isLoading, setIsLoading] = useState<boolean>(!result);
  const [error, setError] = useState<string | null>(null);

  // Bộ lọc xem lại: 'ALL' | 'CORRECT' | 'WRONG'
  const [filterType, setFilterType] = useState<'ALL' | 'CORRECT' | 'WRONG'>('ALL');

  useEffect(() => {
    if (result || !attemptId) return;

    setIsLoading(true);
    setError(null);
    quizService.getAttemptResult(attemptId)
      .then((res) => {
        setResult(res);
      })
      .catch((err) => {
        console.error('>>> Lỗi tải kết quả Quiz:', err);
        setError('Không thể tải kết quả bài trắc nghiệm. Vui lòng thử lại!');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [attemptId, result]);

  const score = result?.score || 0;
  const totalQuestions = result?.totalQuestions || 0;
  const totalCorrect = result?.totalCorrect || 0;
  const totalWrong = totalQuestions - totalCorrect;
  const timeSpent = result?.timeSpentSeconds || 0;

  // Format MM:SS
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m} phút ${s > 0 ? `${s} giây` : ''}`;
  };

  const passingScore = result?.passingScore || 70;

  // Đánh giá từ Devie dựa trên mốc điểm đạt thực tế
  const getDevieAssessment = (val: number, passScore: number) => {
    const excellentThreshold = Math.min(100, Math.max(passScore + 10, 85));
    if (val >= excellentThreshold) {
      return {
        badge: 'Xuất sắc',
        badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
        title: 'Nền tảng kiến thức rất vững chắc!',
        desc: 'Bạn đã xuất sắc làm chủ hầu hết các câu hỏi chuyên môn trong đề thi này. Hãy duy trì phong độ và tiến tới các chủ đề chuyên sâu tiếp theo!',
      };
    }
    if (val >= passScore) {
      return {
        badge: `Đạt yêu cầu (≥ ${passScore}%)`,
        badgeColor: 'bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300',
        title: 'Khá tốt! Bạn đã vượt qua điểm đạt yêu cầu của bài thi.',
        desc: 'Một số câu hỏi nâng cao hoặc trường hợp biên cần được rà soát lại. Hãy xem kỹ phần giải thích chi tiết bên dưới để bổ sung lỗ hổng nhé!',
      };
    }
    return {
      badge: `Chưa đạt (< ${passScore}%)`,
      badgeColor: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
      title: 'Hãy dành thêm thời gian ôn luyện lý thuyết.',
      desc: `Điểm đạt yêu cầu của bài thi này là ${passScore}%. Bạn có thể chuyển sang chế độ "Luyện tập từng câu" để đọc kỹ giải thích sau mỗi đáp án nhé!`,
    };
  };

  const assessment = getDevieAssessment(score, passingScore);

  // Lọc câu hỏi theo tab
  const filteredQuestions = useMemo(() => {
    if (!result?.questionReviews) return [];
    if (filterType === 'CORRECT') {
      return result.questionReviews.filter((q) => q.isCorrect);
    }
    if (filterType === 'WRONG') {
      return result.questionReviews.filter((q) => !q.isCorrect);
    }
    return result.questionReviews;
  }, [result, filterType]);

  if (isLoading) {
    return (
      <div role="status" className="min-h-[80dvh] px-4 flex flex-col items-center justify-center space-y-4 text-center">
        <RefreshCw className="w-10 h-10 text-brand-600 motion-safe:animate-spin" aria-hidden="true" />
        <p className="text-base font-semibold text-slate-700 dark:text-slate-300">
          Đang nạp kết quả chấm điểm bài trắc nghiệm...
        </p>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="max-w-xl mx-auto my-16 p-6 sm:p-8 text-center rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Không tìm thấy kết quả</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">{error || 'Lượt làm bài không tồn tại.'}</p>
        <button
          type="button"
          onClick={() => navigate('/quizzes')}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-sm hover:bg-brand-700 transition cursor-pointer"
        >
          Về danh sách Quiz
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-0 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-6 sm:space-y-8 pb-[calc(16px+env(safe-area-inset-bottom))]">
      
      {/* 1. Header & Navigation Back */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <button
          type="button"
          onClick={() => navigate('/quizzes')}
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Về danh sách đề thi</span>
        </button>
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Hoàn thành lúc {new Date(result.submittedAt).toLocaleTimeString('vi-VN')} {new Date(result.submittedAt).toLocaleDateString('vi-VN')}
        </span>
      </div>

      {/* 2. Hero Card: Điểm số & Nhận định từ Devie */}
      <div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-10 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-center">
          
          {/* Cột trái (4/12): Điểm số hình tròn */}
          <div className="md:col-span-4 flex flex-col items-center justify-center text-center p-5 sm:p-6 rounded-3xl bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
              Điểm tổng kết
            </span>
            <div className="text-5xl sm:text-6xl font-black text-slate-900 dark:text-white tracking-tight">
              {Math.round(score)}
              <span className="text-2xl text-slate-400 font-normal">/100</span>
            </div>
            <span className={`mt-4 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${assessment.badgeColor}`}>
              {assessment.badge}
            </span>
          </div>

          {/* Cột phải (8/12): Nhận định & Thống kê nhanh */}
          <div className="md:col-span-8 min-w-0 space-y-5">
            <div className="min-w-0">
              <span className="text-xs font-extrabold uppercase tracking-wider text-brand-600 dark:text-brand-400 block mb-1 break-words">
                {result.quizTitle}
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug">
                {assessment.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                {assessment.desc}
              </p>
            </div>

            {/* Bảng thông số 3 ô */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-2">
              <div className="min-w-0 p-3 sm:p-3.5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-900/50">
                <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Đúng</span>
                </div>
                <p className="text-lg font-black text-emerald-900 dark:text-emerald-200 mt-1">
                  {totalCorrect} <span className="text-xs font-normal opacity-70">/ {totalQuestions}</span>
                </p>
              </div>

              <div className="min-w-0 p-3 sm:p-3.5 rounded-2xl bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-900/50">
                <div className="flex items-center gap-1.5 text-rose-700 dark:text-rose-400 text-xs font-bold">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>Sai / Bỏ qua</span>
                </div>
                <p className="text-lg font-black text-rose-900 dark:text-rose-200 mt-1">
                  {totalWrong} <span className="text-xs font-normal opacity-70">câu</span>
                </p>
              </div>

              <div className="min-w-0 p-3 sm:p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 text-xs font-bold">
                  <Clock className="w-4 h-4 shrink-0" />
                  <span className="truncate">Thời gian</span>
                </div>
                <p className="text-sm sm:text-base font-black text-slate-900 dark:text-white mt-1.5">
                  {formatTime(timeSpent)}
                </p>
              </div>
            </div>

            {/* Nút hành động */}
            <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:flex sm:flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate(`/quizzes/${result.quizId}/take?mode=EXAM`)}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-sm transition motion-safe:active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Thi lại</span>
              </button>

              <button
                type="button"
                onClick={() => navigate(`/quizzes/${result.quizId}/take?mode=PRACTICE`)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-sm border border-slate-200 dark:border-slate-700 transition motion-safe:active:scale-95 cursor-pointer flex items-center justify-center gap-1.5 min-h-[44px]"
              >
                <BookOpen className="w-4 h-4 text-brand-600" aria-hidden="true" />
                <span>Luyện tập</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Filter Tabs xem lại (Sticky Header khi cuộn cả trang, nằm ngay dưới Navbar top-16) */}
      <div className="sticky top-16 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md py-2 sm:py-3.5 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 border-b border-slate-200 dark:border-slate-800 shadow-sm transition-all">
        <div className="max-w-5xl mx-auto flex items-center justify-between flex-wrap gap-x-3 gap-y-2">
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-brand-600" aria-hidden="true" />
            <span>Chi tiết câu hỏi</span>
          </h2>

          {/* Filter Pills: cuộn ngang trên màn hình hẹp thay vì tràn khỏi viewport */}
          <div
            role="group"
            aria-label="Lọc câu hỏi"
            className="flex max-w-full items-center gap-1.5 overflow-x-auto overscroll-x-contain p-1 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 shadow-sm [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => setFilterType('ALL')}
              aria-pressed={filterType === 'ALL'}
              className={`min-h-[44px] shrink-0 whitespace-nowrap px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                filterType === 'ALL'
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Tất cả ({totalQuestions})
            </button>
            <button
              type="button"
              onClick={() => setFilterType('CORRECT')}
              aria-pressed={filterType === 'CORRECT'}
              className={`min-h-[44px] shrink-0 whitespace-nowrap px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                filterType === 'CORRECT'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-300'
              }`}
            >
              Câu đúng ({totalCorrect})
            </button>
            <button
              type="button"
              onClick={() => setFilterType('WRONG')}
              aria-pressed={filterType === 'WRONG'}
              className={`min-h-[44px] shrink-0 whitespace-nowrap px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                filterType === 'WRONG'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-rose-600 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-300'
              }`}
            >
              Câu sai ({totalWrong})
            </button>
          </div>
        </div>
      </div>

        {/* 4. Question Review Cards */}
        <div className="space-y-4 sm:space-y-5">
          {filteredQuestions.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 p-6 sm:p-8 text-center space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {filterType === 'CORRECT'
                  ? 'Chưa có câu trả lời đúng.'
                  : filterType === 'WRONG'
                    ? 'Không có câu sai. Làm tốt lắm!'
                    : 'Bài làm chưa có câu hỏi nào.'}
              </p>
              {filterType !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => setFilterType('ALL')}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold transition cursor-pointer"
                >
                  Xem tất cả
                </button>
              )}
            </div>
          )}
          {filteredQuestions.map((q, idx) => {
            let referencesList: { url: string; label: string }[] = [];
            if (q.referencesUrl) {
              try {
                referencesList = JSON.parse(q.referencesUrl);
              } catch {
                referencesList = [];
              }
            }

            return (
              <div
                key={q.questionId}
                className={`rounded-3xl border p-4 sm:p-7 shadow-sm space-y-5 bg-white dark:bg-slate-900 transition ${
                  q.isCorrect
                    ? 'border-slate-200/90 dark:border-slate-800'
                    : 'border-rose-200 dark:border-rose-900/60 bg-rose-50/10 dark:bg-rose-950/10'
                }`}
              >
                {/* Top: Status Badge + Index */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800/80 pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className={`w-7 h-7 rounded-xl font-black text-xs flex items-center justify-center ${
                      q.isCorrect
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                    }`}>
                      {q.orderIndex || idx + 1}
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      Câu {q.orderIndex || idx + 1}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black ${
                      q.isCorrect
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-emerald-950/70 dark:border-emerald-800 dark:text-emerald-300'
                        : 'bg-rose-50 border border-rose-200 text-rose-700 dark:bg-rose-950/70 dark:border-rose-800 dark:text-rose-300'
                    }`}>
                      {q.isCorrect ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                      <span>{q.isCorrect ? 'Chính xác' : 'Chưa đúng'}</span>
                    </span>
                  </div>
                </div>

                {/* Content & Code */}
                <div className="space-y-3">
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed whitespace-pre-line">
                    {q.content}
                  </h3>
                  {(() => {
                    const parsed = parseCodeSnippetDisplay(q.codeSnippet);
                    if (!parsed?.code) return null;
                    return (
                      <div className="rounded-2xl bg-slate-950 text-slate-100 overflow-hidden border border-slate-800">
                        {parsed.lang && (
                          <div className="flex items-center px-3.5 py-1.5 bg-slate-900 border-b border-slate-800 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                            {parsed.lang}
                          </div>
                        )}
                        <pre className="p-4 font-mono text-xs overflow-x-auto leading-relaxed">
                          <code>{parsed.code}</code>
                        </pre>
                      </div>
                    );
                  })()}
                </div>

                {/* Options List with Review indicators matching mockup */}
                <div className="space-y-3">
                  {q.options.map((opt, optIdx) => {
                    const letter = String.fromCharCode(65 + optIdx);
                    const isCandidateChoice = q.selectedOptionId === opt.id;
                    const isRightOption = opt.isCorrect;

                    if (isRightOption) {
                      return (
                        <div
                          key={opt.id}
                          className="w-full p-3.5 sm:p-4 rounded-2xl border border-emerald-500 bg-white dark:bg-slate-900 transition-all flex flex-wrap items-center justify-between gap-x-3.5 gap-y-2 shadow-sm"
                        >
                          <div className="flex items-center gap-3.5 min-w-[min(100%,12rem)] flex-1">
                            <span className="w-8 h-8 rounded-full bg-emerald-600 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-sm">
                              {letter}
                            </span>
                            <span className="min-w-0 break-words text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed">
                              {opt.content}
                            </span>
                          </div>
                          <span className="ml-auto px-2.5 py-1 rounded-md text-[11px] sm:text-xs font-black uppercase tracking-wider whitespace-nowrap bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 shrink-0">
                            ĐÁP ÁN ĐÚNG
                          </span>
                        </div>
                      );
                    }

                    if (isCandidateChoice && !isRightOption) {
                      return (
                        <div
                          key={opt.id}
                          className="w-full p-3.5 sm:p-4 rounded-2xl border border-rose-500 bg-white dark:bg-slate-900 transition-all flex flex-wrap items-center justify-between gap-x-3.5 gap-y-2 shadow-sm"
                        >
                          <div className="flex items-center gap-3.5 min-w-[min(100%,12rem)] flex-1">
                            <span className="w-8 h-8 rounded-full bg-rose-600 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-sm">
                              {letter}
                            </span>
                            <span className="min-w-0 break-words text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed">
                              {opt.content}
                            </span>
                          </div>
                          <span className="ml-auto px-2.5 py-1 rounded-md text-[11px] sm:text-xs font-black uppercase tracking-wider whitespace-nowrap bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 shrink-0">
                            BẠN CHỌN SAI
                          </span>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={opt.id}
                        className="w-full p-3.5 sm:p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-all flex items-center justify-between gap-3.5"
                      >
                        <div className="flex items-center gap-3.5 min-w-0 flex-1">
                          <span className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 font-bold text-sm flex items-center justify-center shrink-0">
                            {letter}
                          </span>
                          <span className="min-w-0 break-words text-sm sm:text-base text-slate-500 dark:text-slate-400 leading-relaxed">
                            {opt.content}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Explanation Box matching mockup */}
                {(() => {
                  const correctOption = q.options.find((o) => o.isCorrect);
                  const correctIndex = q.options.findIndex((o) => o.isCorrect);
                  const correctLetter = correctIndex >= 0 ? String.fromCharCode(65 + correctIndex) : '';
                  const explanationText = q.explanation || correctOption?.explanation || q.shortAnswer;

                  if (!explanationText && referencesList.length === 0) return null;

                  return (
                    <div className={`mt-4 p-4 sm:p-5 rounded-2xl border ${
                      q.isCorrect
                        ? 'border-emerald-300 dark:border-emerald-900/60 bg-emerald-50/30 dark:bg-emerald-950/20'
                        : 'border-rose-300 dark:border-rose-900/60 bg-rose-50/30 dark:bg-rose-950/20'
                    }`}>
                      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 mb-2">
                        <h4 className={`text-sm sm:text-base font-extrabold ${
                          q.isCorrect
                            ? 'text-emerald-800 dark:text-emerald-300'
                            : 'text-rose-800 dark:text-rose-300'
                        }`}>
                          Giải thích chi tiết {correctLetter ? `(Đáp án đúng: ${correctLetter})` : ''}
                        </h4>
                        <span className={`text-xs sm:text-sm font-bold ${
                          q.isCorrect
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}>
                          {q.isCorrect ? 'Chính xác' : 'Cần lưu ý'}
                        </span>
                      </div>
                      {explanationText && (
                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
                          {explanationText}
                        </p>
                      )}
                      {referencesList.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2 pt-3 mt-3 border-t border-slate-200/60 dark:border-slate-800/60 text-xs">
                          <span className="text-slate-400 font-medium">Nguồn tham khảo:</span>
                          {referencesList.map((ref, rIdx) => (
                            <a
                              key={rIdx}
                              href={ref.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex min-h-[44px] max-w-full items-center gap-1 text-brand-600 dark:text-brand-400 hover:underline font-semibold"
                            >
                              <span className="min-w-0 truncate">{ref.label || ref.url}</span>
                              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            );
          })}
        </div>
    </div>
  );
};
