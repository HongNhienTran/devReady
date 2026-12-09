import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, RotateCcw, Loader2, SkipForward } from 'lucide-react';
import { InterviewQuestion, StarRewriteData } from '@/types';
import { interviewService } from '@/services/interviewService';
import { FormattedInterviewContent } from '../FormattedInterviewContent';
import { InterviewQuestionBadges } from '../InterviewQuestionBadges';
import { StarRewriteCard } from './StarRewriteCard';
import { InterviewReplayConfirmModal } from './InterviewReplayConfirmModal';

interface InterviewQuestionsTranscriptProps {
  sessionId?: string;
  questions?: InterviewQuestion[];
}

export const InterviewQuestionsTranscript: React.FC<InterviewQuestionsTranscriptProps> = ({
  sessionId,
  questions = [],
}) => {
  const navigate = useNavigate();
  // Mặc định mở danh sách câu hỏi để ứng viên xem ngay nhận xét từng câu & gợi ý STAR
  const [isSectionOpen, setIsSectionOpen] = useState<boolean>(true);
  const [starRewrites, setStarRewrites] = useState<Record<string, StarRewriteData>>({});
  const [loadingStarIds, setLoadingStarIds] = useState<Record<string, boolean>>({});
  const [starErrors, setStarErrors] = useState<Record<string, string | null>>({});
  const [visibleStarIds, setVisibleStarIds] = useState<Record<string, boolean>>({});
  // Đánh dấu câu đã bấm "Thử lại với AI" nhưng vẫn chỉ nhận được gợi ý mặc định
  const [stillFallbackIds, setStillFallbackIds] = useState<Record<string, boolean>>({});
  const [isReplayModalOpen, setIsReplayModalOpen] = useState<boolean>(false);
  const [isReplaying, setIsReplaying] = useState<boolean>(false);
  const [replayError, setReplayError] = useState<string | null>(null);

  // Mặc định đóng tất cả câu hỏi; người dùng bấm câu nào thì mở và giữ nguyên cho đến khi tự đóng
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  if (!questions || questions.length === 0) return null;

  // Câu bị bỏ qua không tính là đã trả lời
  const answeredCount = questions.filter(
    (q) =>
      Boolean(q.answer && !q.answer.skipped && (q.answer.transcriptText?.trim() || q.answer.score !== undefined))
  ).length;

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleRewriteStar = async (questionId: string, forceRefresh = false) => {
    if (!sessionId || loadingStarIds[questionId]) return;
    if (starRewrites[questionId] && !forceRefresh) {
      setVisibleStarIds((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
      return;
    }

    setLoadingStarIds((prev) => ({ ...prev, [questionId]: true }));
    setStarErrors((prev) => ({ ...prev, [questionId]: null }));
    setStillFallbackIds((prev) => ({ ...prev, [questionId]: false }));
    const wasFallback = Boolean(starRewrites[questionId]?.fallback);
    try {
      const res = await interviewService.rewriteAnswerWithStar(sessionId, questionId);
      setStarRewrites((prev) => ({ ...prev, [questionId]: res }));
      setVisibleStarIds((prev) => ({ ...prev, [questionId]: true }));
      setStillFallbackIds((prev) => ({ ...prev, [questionId]: wasFallback && res.fallback }));
    } catch (err: any) {
      const message =
        (!err?.isAxiosError && err?.message) ||
        'Không thể tải gợi ý lúc này. Vui lòng thử lại.';
      setStarErrors((prev) => ({ ...prev, [questionId]: message }));
    } finally {
      setLoadingStarIds((prev) => ({ ...prev, [questionId]: false }));
    }
  };

  const openReplayModal = () => {
    setReplayError(null);
    setIsReplayModalOpen(true);
  };

  const closeReplayModal = () => {
    if (isReplaying) return;
    setIsReplayModalOpen(false);
    setReplayError(null);
  };

  const handleConfirmReplay = async () => {
    if (!sessionId || isReplaying) return;
    setIsReplaying(true);
    setReplayError(null);
    try {
      const newSession = await interviewService.replayInterviewSession(sessionId);
      navigate(`/interview/room/${newSession.id}`);
    } catch (err: any) {
      const message =
        (!err?.isAxiosError && err?.message) ||
        'Không thể bắt đầu phỏng vấn lại lúc này. Vui lòng thử lại.';
      setReplayError(message);
      setIsReplaying(false);
    }
  };

  const getScoreBadgeClass = (score: number) => {
    if (score >= 85) {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800';
    }
    if (score >= 70) {
      return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800';
    }
    return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800';
  };

  return (
    <section className="rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 border-b-[3px] border-b-slate-400/90 dark:border-slate-800 shadow-[0_12px_28px_-6px_rgba(15,23,42,0.09),0_4px_12px_-3px_rgba(15,23,42,0.05)] hover:shadow-[0_18px_36px_-6px_rgba(15,23,42,0.13),0_8px_16px_-4px_rgba(15,23,42,0.07)] dark:shadow-none transition-all duration-200 overflow-hidden">
      {/* Clickable Section Header */}
      <button
        type="button"
        onClick={() => setIsSectionOpen((prev) => !prev)}
        aria-expanded={isSectionOpen}
        className="w-full flex items-center justify-between gap-3 px-5 py-4 sm:px-6 sm:py-5 text-left cursor-pointer bg-white hover:bg-slate-50/70 dark:bg-slate-900 dark:hover:bg-slate-800/60 transition-colors"
      >
        <div className="flex items-center gap-3 flex-wrap">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Chi tiết từng câu hỏi
          </h2>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 tabular-nums">
            {answeredCount}/{questions.length} đã trả lời
          </span>
        </div>

        <span className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
          <ChevronDown
            className={`w-4 h-4 text-slate-600 dark:text-slate-300 transition-transform duration-200 ${isSectionOpen ? 'rotate-180' : ''
              }`}
          />
        </span>
      </button>

      {/* Collapsible Questions List */}
      {isSectionOpen && (
        <div className="p-4 sm:p-6 space-y-3.5 border-t border-slate-100 dark:border-slate-800">
          {questions.map((q) => {
            const isExpanded = Boolean(expandedIds[q.id]);
            const isSkipped = Boolean(q.answer?.skipped);
            const hasAnswer = Boolean(
              q.answer && !isSkipped && (q.answer.transcriptText?.trim() || q.answer.score !== undefined)
            );
            const score = q.answer?.score;
            const roundedScore = score !== undefined && score !== null ? Math.round(score) : null;
            const isPlaceholder = (t?: string | null) =>
              !t ||
              !t.trim() ||
              t.toLowerCase().includes('nên nêu rõ nguyên lý hoạt động') ||
              t.toLowerCase().includes('nên giải thích rõ cơ chế') ||
              t.toLowerCase().includes('nên chuẩn bị kỹ các khái niệm') ||
              t.length < 35;
            const sampleAnswerText =
              (!isPlaceholder(q.answer?.suggestedAnswer) && q.answer?.suggestedAnswer) ||
              (!isPlaceholder(q.sampleAnswer) && q.sampleAnswer) ||
              q.answer?.suggestedAnswer ||
              q.sampleAnswer ||
              'Đang cập nhật đáp án chuẩn và lời giải mẫu cho câu hỏi này.';

            const isStarVisible = Boolean(starRewrites[q.id] && visibleStarIds[q.id]);

            return (
              <div
                key={q.id}
                className={`group rounded-xl border-2 transition-colors duration-200 overflow-hidden [overflow-anchor:none] ${isExpanded
                  ? 'bg-white dark:bg-slate-900 border-blue-400 dark:border-blue-700 shadow-xs'
                  : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 hover:bg-slate-50/80 hover:border-slate-400 dark:hover:bg-slate-800/60'
                  }`}
              >
                {/* Accordion Question Header */}
                {!isExpanded ? (
                  <button
                    type="button"
                    aria-expanded={false}
                    onClick={() => toggleExpand(q.id)}
                    className="w-full px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-lg font-bold text-xs flex items-center justify-center shrink-0 tabular-nums transition-colors duration-200 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600">
                        #{q.orderIndex}
                      </span>
                      <p className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-slate-100 truncate">
                        {q.content
                          .replace(/```[a-zA-Z0-9#+_-]*[\s\S]*?```/g, ' [Đoạn mã code] ')
                          .replace(/\s+/g, ' ')
                          .trim()}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <InterviewQuestionBadges question={q} hideModule className="hidden md:inline-flex" />
                      {isSkipped ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-dashed border-slate-300 dark:border-slate-600">
                          <SkipForward className="w-3 h-3" aria-hidden="true" />
                          Đã bỏ qua · 0 điểm
                        </span>
                      ) : roundedScore !== null ? (
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold border tabular-nums ${getScoreBadgeClass(
                            roundedScore
                          )}`}
                        >
                          {roundedScore}/100
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                          Chưa trả lời
                        </span>
                      )}
                      <ChevronDown className="w-4 h-4 text-slate-400 transition-transform duration-200" />
                    </div>
                  </button>
                ) : (
                  <div className="w-full px-4 py-4 sm:px-5 sm:py-4 bg-blue-200 dark:bg-blue-950/20 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <button
                        type="button"
                        aria-expanded={true}
                        aria-label={`Thu gọn câu hỏi ${q.orderIndex}`}
                        onClick={() => toggleExpand(q.id)}
                        className="w-8 h-8 rounded-lg font-bold text-xs flex items-center justify-center shrink-0 tabular-nums bg-blue-600 text-white border border-blue-600 hover:bg-blue-700 transition-colors cursor-pointer mt-0.5"
                      >
                        #{q.orderIndex}
                      </button>

                      <div className="flex-1 min-w-0 space-y-2 ">
                        <div className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-slate-100 leading-relaxed">
                          <FormattedInterviewContent content={q.content} />
                        </div>
                        {q.rubric1To5 && (
                          <div className="p-3 rounded-lg bg-white/90 dark:bg-slate-900/70 border border-blue-200/80 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            <strong className="font-bold text-slate-800 dark:text-slate-200">
                              Tiêu chuẩn đánh giá (Rubric 1-5):
                            </strong>{' '}
                            <span>{q.rubric1To5}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      aria-expanded={true}
                      aria-label={`Thu gọn câu hỏi ${q.orderIndex}`}
                      onClick={() => toggleExpand(q.id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 hover:bg-blue-100/70 dark:hover:bg-blue-900/40 transition-colors cursor-pointer mt-0.5"
                    >
                      <ChevronDown className="w-4 h-4 rotate-180 text-blue-600 dark:text-blue-400 transition-transform duration-200" />
                    </button>
                  </div>
                )}

                {/* Accordion Expanded Body */}
                {isExpanded && (
                  <div className="p-4 sm:p-5 bg-slate-50/50 dark:bg-slate-900/60 border-t-2 border-blue-200/90 dark:border-slate-800 space-y-4">

                    {/* Khi ứng viên ĐÃ TRẢ LỜI */}
                    {hasAnswer ? (
                      <>
                        {/* 2. Câu trả lời của ứng viên */}
                        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border-2 border-slate-500/80 dark:border-slate-500 space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="block font-bold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
                              Câu trả lời của bạn
                            </span>
                            <div className="flex flex-wrap items-center gap-2">
                              <InterviewQuestionBadges question={q} />
                              {roundedScore !== null && (
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold border tabular-nums ${getScoreBadgeClass(
                                    roundedScore
                                  )}`}
                                >
                                  {roundedScore}/100
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="text-slate-800 dark:text-slate-200 font-normal text-sm sm:text-[15px] leading-relaxed">
                            <FormattedInterviewContent
                              content={
                                q.answer?.transcriptText ||
                                'Không ghi nhận được âm thanh / bản ghi.'
                              }
                              codeCaption="Code của bạn"
                            />
                          </div>
                        </div>

                        {/* 3 & 4. Nhận xét & Lời giải mẫu (Đồng bộ màu blue & emerald của Báo cáo CV) */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
                          {/* Nhận xét */}
                          <div className="lg:col-span-5 p-4 rounded-xl bg-blue-50/40 dark:bg-blue-950/20 border-2 border-blue-300 dark:border-blue-800/60 space-y-2">
                            <div className="flex items-center gap-2">
                              <span
                                aria-hidden="true"
                                className="w-1.5 h-3.5 rounded-full bg-blue-600 shrink-0"
                              />
                              <h4 className="font-bold text-xs text-blue-800 dark:text-blue-300 uppercase tracking-wider">
                                Nhận xét
                              </h4>
                            </div>
                            <p className="text-sm sm:text-[15px] font-medium text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                              {q.answer?.feedback || 'Chưa có nhận xét chi tiết cho câu hỏi này.'}
                            </p>
                          </div>

                          {/* Lời giải mẫu */}
                          <div className="lg:col-span-7 p-4 rounded-xl bg-emerald-50/40 dark:bg-emerald-950/20 border-2 border-emerald-300 dark:border-emerald-700/60 space-y-2">
                            <div className="flex items-center gap-2">
                              <span
                                aria-hidden="true"
                                className="w-1.5 h-3.5 rounded-full bg-emerald-600 shrink-0"
                              />
                              <h4 className="font-bold text-xs text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                                Lời giải mẫu
                              </h4>
                            </div>
                            <div className="text-sm sm:text-[15px] font-normal text-slate-800 dark:text-slate-200 leading-relaxed">
                              <FormattedInterviewContent content={sampleAnswerText} />
                            </div>
                          </div>
                        </div>

                        {/* AI STAR Rewrite & Practice Again Actions */}
                        <div className="pt-1 space-y-3">
                          <div className="flex flex-wrap items-center gap-2.5">
                            {sessionId && (
                              <button
                                type="button"
                                onClick={() => handleRewriteStar(q.id)}
                                disabled={Boolean(loadingStarIds[q.id])}
                                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors disabled:opacity-60 cursor-pointer shadow-2xs ${isStarVisible
                                  ? 'bg-white hover:bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300/90 dark:border-slate-700'
                                  : 'bg-blue-600 hover:bg-blue-700 text-white border border-transparent'
                                  }`}
                              >
                                {loadingStarIds[q.id] && (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                )}
                                <span>
                                  {starRewrites[q.id]
                                    ? visibleStarIds[q.id]
                                      ? 'Ẩn gợi ý'
                                      : 'Xem gợi ý'
                                    : q.starApplicable
                                      ? 'AI Gợi ý trả lời chuẩn STAR'
                                      : 'AI Gợi ý cải thiện câu trả lời'}
                                </span>
                              </button>
                            )}
                          </div>

                          {starErrors[q.id] && (
                            <div
                              role="alert"
                              className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-800/70 text-xs sm:text-[13px] font-medium text-rose-700 dark:text-rose-300"
                            >
                              <span>{starErrors[q.id]}</span>
                              <button
                                type="button"
                                onClick={() => handleRewriteStar(q.id, true)}
                                disabled={Boolean(loadingStarIds[q.id])}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white hover:bg-rose-50 dark:bg-slate-900 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs font-bold transition-transform active:scale-[0.96] disabled:opacity-60 cursor-pointer shrink-0"
                              >
                                {loadingStarIds[q.id] ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <RotateCcw className="w-3.5 h-3.5" />
                                )}
                                <span>Thử lại</span>
                              </button>
                            </div>
                          )}

                          {starRewrites[q.id] && visibleStarIds[q.id] && (
                            <StarRewriteCard
                              data={starRewrites[q.id]}
                              isRetrying={Boolean(loadingStarIds[q.id])}
                              retryStillFallback={Boolean(stillFallbackIds[q.id])}
                              onRetryAi={() => handleRewriteStar(q.id, true)}
                            />
                          )}
                        </div>
                      </>
                    ) : (
                      /* Khi ứng viên CHƯA TRẢ LỜI hoặc ĐÃ BỎ QUA */
                      <div className="p-4 rounded-xl bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-800/60 space-y-2.5">
                        {isSkipped && (
                          <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 italic">
                            <SkipForward className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            Bạn đã bỏ qua câu hỏi này. Hãy tham khảo lời giải mẫu bên dưới.
                          </p>
                        )}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              aria-hidden="true"
                              className="w-1.5 h-3.5 rounded-full bg-emerald-600 shrink-0"
                            />
                            <h4 className="font-bold text-xs text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                              Lời giải mẫu tham khảo
                            </h4>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <InterviewQuestionBadges question={q} />
                            {isSkipped ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-dashed border-slate-300 dark:border-slate-600">
                                <SkipForward className="w-3 h-3" aria-hidden="true" />
                                Đã bỏ qua · 0 điểm
                              </span>
                            ) : (
                              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                Chưa trả lời
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="text-sm sm:text-[15px] font-normal text-slate-800 dark:text-slate-200 leading-relaxed">
                          <FormattedInterviewContent content={sampleAnswerText} />
                        </div>

                        {q.expectedKeywords && (
                          <div className="pt-2.5 border-t border-emerald-200/70 dark:border-emerald-800/50 flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                              Từ khóa trọng tâm:
                            </span>
                            {q.expectedKeywords.split(',').map((kw, kwIdx) => (
                              <span
                                key={kwIdx}
                                className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                              >
                                {kw.trim()}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/*phỏng vấn lại toàn bộ phiên */}
      {sessionId && (
        <button
          type="button"
          onClick={openReplayModal}
          className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold shadow-lg shadow-blue-900/20 active:scale-[0.98] transition cursor-pointer animate-scaleUp"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Phỏng vấn lại phiên này</span>
        </button>
      )}

      <InterviewReplayConfirmModal
        isOpen={isReplayModalOpen}
        onClose={closeReplayModal}
        onConfirm={handleConfirmReplay}
        isLoading={isReplaying}
        error={replayError}
      />
    </section>
  );
};
