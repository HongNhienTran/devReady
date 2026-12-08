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

  // Cho phép mở đồng thời nhiều thẻ câu hỏi; thẻ nào đã mở sẽ giữ nguyên cho đến khi người dùng tự đóng
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() =>
    questions && questions.length > 0 ? { [questions[0].id]: true } : {}
  );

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
    if (score >= 70) {
      return 'bg-[#E6F0FD] text-[#1B4FD8] border-[#C8DCFA] dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800';
    }
    return 'bg-[#F4F1E6] text-[#785B1A] border-[#E3DBC3] dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800';
  };

  return (
    <section className="rounded-2xl bg-[#F9FBFF] dark:bg-slate-900 border-2 border-[#ADCCF0] dark:border-slate-800 overflow-hidden">
      {/* Clickable Section Header */}
      <button
        type="button"
        onClick={() => setIsSectionOpen((prev) => !prev)}
        aria-expanded={isSectionOpen}
        className="w-full flex items-center justify-between gap-3 px-5 py-4 sm:px-6 sm:py-5 text-left cursor-pointer bg-[#B6D3F7] dark:bg-slate-800/50 dark:hover:bg-slate-800/80 transition-colors"
      >
        <div className="flex items-center gap-3 flex-wrap">
          <h2 className="text-lg sm:text-xl font-bold text-[#10233F] dark:text-white tracking-tight">
            Chi tiết từng câu hỏi
          </h2>
          <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#E5EFFC] dark:bg-blue-950/60 text-[#1D4B94] dark:text-blue-300 border border-[#CFE0F6] dark:border-blue-800 tabular-nums">
            {answeredCount}/{questions.length} đã trả lời
          </span>
        </div>

        <span className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-[#D4E2F4] dark:border-slate-700 flex items-center justify-center shrink-0">
          <ChevronDown
            className={`w-4 h-4 text-[#435E85] dark:text-slate-300 transition-transform duration-200 ${isSectionOpen ? 'rotate-180' : ''
              }`}
          />
        </span>
      </button>

      {/* Collapsible Questions List */}
      {isSectionOpen && (
        <div className="p-4 sm:p-6 space-y-3.5 border-t border-[#D8E4F3] dark:border-slate-800">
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
                className={`group rounded-2xl border transition-colors duration-200 overflow-hidden [overflow-anchor:none] ${isExpanded
                  ? 'bg-[#DCEBFE] dark:bg-slate-900 border-[#7A9EC7] dark:border-blue-800/80'
                  : 'bg-[#FAFBFD] dark:bg-slate-800/40 border-[#7A9EC7] dark:border-slate-700/80 hover:bg-[#B6D3F7] dark:hover:bg-slate-700/80'
                  }`}
              >
                {/* Accordion Question Header */}
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => toggleExpand(q.id)}
                  className={`rounded-2xl  w-full px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer 
                    }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-lg font-bold text-xs flex items-center justify-center shrink-0 tabular-nums transition-colors duration-200 ${isExpanded
                        ? 'bg-[#2563EB] text-white border border-[#2563EB]'
                        : 'bg-[#E8F0FC] dark:bg-blue-950/80 text-[#1E4FAD] dark:text-blue-300 border border-[#D1E1F7] dark:border-blue-800 group-hover:bg-[#2563EB] group-hover:text-white group-hover:border-[#2563EB]'
                        }`}
                    >
                      #{q.orderIndex}
                    </span>
                    <p className="text-sm sm:text-[15px] font-semibold text-[#10233F] dark:text-slate-100 truncate">
                      {q.content
                        .replace(/```[a-zA-Z0-9#+_-]*[\s\S]*?```/g, ' [Đoạn mã code] ')
                        .replace(/\s+/g, ' ')
                        .trim()}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <InterviewQuestionBadges question={q} hideModule className="hidden md:inline-flex" />
                    {isSkipped ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#EEF3F9] dark:bg-slate-800 text-[#556D8C] dark:text-slate-300 border border-dashed border-[#C5D3E4] dark:border-slate-600">
                        <SkipForward className="w-3 h-3" aria-hidden="true" />
                        Đã bỏ qua · 0 điểm
                      </span>
                    ) : roundedScore !== null ? (
                      <span
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border tabular-nums ${getScoreBadgeClass(
                          roundedScore
                        )}`}
                      >
                        {roundedScore}/100
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#EEF3F9] dark:bg-slate-800 text-[#556D8C] dark:text-slate-300 border border-[#D8E3F0] dark:border-slate-700">
                        Chưa trả lời
                      </span>
                    )}
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${isExpanded
                        ? 'rotate-180 text-[#2563EB] dark:text-blue-400'
                        : 'text-[#6A809E]'
                        }`}
                    />
                  </div>
                </button>

                {/* Accordion Expanded Body */}
                {isExpanded && (
                  <div className="p-4 sm:p-5 bg-[#F5F9FE] dark:bg-slate-900/60 border-t border-[#B6D3F7] dark:border-slate-800 space-y-3.5">
                    {/* 1. Đề bài / Nội dung câu hỏi */}
                    <div className="space-y-2 p-4 ">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="block font-bold text-[#23509A] dark:text-blue-300 uppercase text-xs tracking-wider">
                          Câu hỏi
                        </span>
                        <InterviewQuestionBadges question={q} />
                      </div>
                      <div className="text-[#10233F] dark:text-slate-100 font-medium text-[15px] sm:text-base leading-7">
                        <FormattedInterviewContent content={q.content} />
                      </div>
                      {q.rubric1To5 && (
                        <div className="mt-2 p-3 rounded-lg bg-[#F7FAFF] dark:bg-slate-900/70 border border-[#D7E5F7] dark:border-blue-900/50 text-xs text-[#435D82] dark:text-slate-300 leading-relaxed">
                          <strong className="font-semibold text-[#1D4B94] dark:text-blue-300">
                            Tiêu chuẩn đánh giá (Rubric 1-5):
                          </strong>{' '}
                          <span>{q.rubric1To5}</span>
                        </div>
                      )}
                    </div>

                    {/* Khi ứng viên ĐÃ TRẢ LỜI */}
                    {hasAnswer ? (
                      <>
                        {/* 2. Câu trả lời của ứng viên */}
                        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border-2 border-[#7A9EC7] dark:border-slate-700 space-y-2">
                          <span className="block font-bold text-[#4A6385] dark:text-slate-300 text-xs uppercase tracking-wider">
                            Câu trả lời của bạn
                          </span>
                          <div className="text-[#1F3352] dark:text-slate-200 font-normal text-[15px] sm:text-base leading-7">
                            <FormattedInterviewContent
                              content={
                                q.answer?.transcriptText ||
                                'Không ghi nhận được âm thanh / bản ghi.'
                              }
                              codeCaption="Code của bạn"
                            />
                          </div>
                        </div>

                        {/* 3 & 4. Nhận xét & Lời giải mẫu (Phân biệt bằng 2 sắc nền nhẹ dịu mắt) */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
                          {/* Nhận xét */}
                          <div className="lg:col-span-5 p-4 rounded-xl bg-[#C8DCF3] dark:bg-slate-800/60 border-2 border-[#CEDFF2] dark:border-slate-700 space-y-2">
                            <div className="flex items-center gap-2">
                              <span
                                aria-hidden="true"
                                className="w-1 h-3.5 rounded-full bg-[#2563EB] shrink-0"
                              />
                              <h4 className="font-bold text-xs text-[#1D4B94] dark:text-blue-300 uppercase tracking-wider">
                                Nhận xét
                              </h4>
                            </div>
                            <p className="text-[15px] sm:text-base font-normal text-[#1F3352] dark:text-slate-200 leading-7 whitespace-pre-wrap">
                              {q.answer?.feedback || 'Chưa có nhận xét chi tiết cho câu hỏi này.'}
                            </p>
                          </div>

                          {/* Lời giải mẫu */}
                          <div className="lg:col-span-7 p-4 rounded-xl bg-[#C4EDE1] dark:bg-emerald-950/20 border border-[#CEE3DC] dark:border-emerald-800/50 space-y-2">
                            <div className="flex items-center gap-2">
                              <span
                                aria-hidden="true"
                                className="w-1 h-3.5 rounded-full bg-[#187964] shrink-0"
                              />
                              <h4 className="font-bold text-xs text-[#165E4E] dark:text-emerald-300 uppercase tracking-wider">
                                Lời giải mẫu
                              </h4>
                            </div>
                            <div className="text-[15px] sm:text-base font-normal text-[#1F3352] dark:text-slate-200 leading-7">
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
                                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer ${isStarVisible
                                  ? 'bg-[#E5EFFD] hover:bg-[#D8E7FC] dark:bg-blue-950/60 text-[#1B4FD8] dark:text-blue-300 border border-[#C6DBFA] dark:border-blue-800'
                                  : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white border border-transparent'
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
                              className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#F8F1F1] dark:bg-rose-950/35 border border-[#E6CFCF] dark:border-rose-800/70 text-xs sm:text-[13px] font-normal text-[#7D3535] dark:text-rose-300"
                            >
                              <span>{starErrors[q.id]}</span>
                              <button
                                type="button"
                                onClick={() => handleRewriteStar(q.id, true)}
                                disabled={Boolean(loadingStarIds[q.id])}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white hover:bg-[#F3E6E6] dark:bg-slate-900 text-[#7D3535] dark:text-rose-300 border border-[#DFC3C3] dark:border-rose-800 text-xs font-semibold transition-transform active:scale-[0.96] disabled:opacity-60 cursor-pointer shrink-0"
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
                      <div className="p-4 rounded-xl bg-[#EBF5F2] dark:bg-emerald-950/20 border border-[#CEE3DC] dark:border-emerald-800/60 space-y-2.5">
                        {isSkipped && (
                          <p className="flex items-center gap-1.5 text-xs font-semibold text-[#556D8C] dark:text-slate-300 italic">
                            <SkipForward className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            Bạn đã bỏ qua câu hỏi này. Hãy tham khảo lời giải mẫu bên dưới.
                          </p>
                        )}
                        <div className="flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="w-1 h-3.5 rounded-full bg-[#187964] shrink-0"
                          />
                          <h4 className="font-bold text-xs text-[#165E4E] dark:text-emerald-300 uppercase tracking-wider">
                            Lời giải mẫu tham khảo
                          </h4>
                        </div>

                        <div className="text-[15px] sm:text-base font-normal text-[#1F3352] dark:text-slate-200 leading-7">
                          <FormattedInterviewContent content={sampleAnswerText} />
                        </div>

                        {q.expectedKeywords && (
                          <div className="pt-2.5 border-t border-[#D2E6DF] dark:border-emerald-800/50 flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-semibold text-[#165E4E] dark:text-emerald-300">
                              Từ khóa trọng tâm:
                            </span>
                            {q.expectedKeywords.split(',').map((kw, kwIdx) => (
                              <span
                                key={kwIdx}
                                className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-[#F8FCFB] dark:bg-slate-900 text-[#165E4E] dark:text-emerald-300 border border-[#C9E1DA] dark:border-emerald-800"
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
