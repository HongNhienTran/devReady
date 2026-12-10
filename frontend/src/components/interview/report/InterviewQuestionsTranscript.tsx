import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  HelpCircle,
  ListChecks,
  MessageSquare,
  Sparkles,
  RotateCcw,
  Loader2,
} from 'lucide-react';
import { InterviewQuestion } from '@/types';
import { interviewService } from '@/services/interviewService';
import { FormattedInterviewContent } from '../FormattedInterviewContent';

interface StarRewriteData {
  improvedAnswer: string;
  situation: string;
  task: string;
  action: string;
  result: string;
  keyImprovements: string[];
}

interface InterviewQuestionsTranscriptProps {
  sessionId?: string;
  position?: string;
  level?: string;
  questions?: InterviewQuestion[];
}

export const InterviewQuestionsTranscript: React.FC<InterviewQuestionsTranscriptProps> = ({
  sessionId,
  position,
  level,
  questions = [],
}) => {
  const navigate = useNavigate();
  // Mặc định ẩn toàn bộ phần chi tiết để giữ bố cục trang báo cáo gọn gàng
  const [isSectionOpen, setIsSectionOpen] = useState<boolean>(false);
  const [starRewrites, setStarRewrites] = useState<Record<string, StarRewriteData>>({});
  const [rewritingId, setRewritingId] = useState<string | null>(null);

  const [expandedId, setExpandedId] = useState<string | null>(
    questions && questions.length > 0 ? questions[0].id : null
  );

  if (!questions || questions.length === 0) return null;

  const answeredCount = questions.filter(
    (q) => Boolean(q.answer && (q.answer.transcriptText?.trim() || q.answer.score !== undefined))
  ).length;

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const handleRewriteStar = async (questionId: string) => {
    if (!sessionId || starRewrites[questionId]) return;
    setRewritingId(questionId);
    try {
      const res = await interviewService.rewriteAnswerWithStar(sessionId, questionId);
      setStarRewrites((prev) => ({ ...prev, [questionId]: res }));
    } catch {
      // Ignore silently
    } finally {
      setRewritingId(null);
    }
  };

  const handlePracticeQuestion = (q: InterviewQuestion) => {
    navigate('/interview', {
      state: {
        position: position || '',
        level: level || '',
        jobDescription: `Tập trung phỏng vấn lại chủ đề: ${q.category || 'Chuyên môn'}.\nCâu hỏi cần luyện tập: ${q.content}`,
      },
    });
  };

  const getScoreBadgeClass = (score: number) => {
    if (score >= 85) {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200/90 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800';
    }
    if (score >= 70) {
      return 'bg-blue-50 text-blue-700 border-blue-200/90 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800';
    }
    if (score >= 50) {
      return 'bg-amber-50 text-amber-700 border-amber-200/90 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800';
    }
    return 'bg-rose-50 text-rose-700 border-rose-200/90 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800';
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/95 border-b-[3px] border-b-slate-300/90 dark:border-slate-800 shadow-[0_12px_28px_-6px_rgba(15,23,42,0.09),0_4px_12px_-3px_rgba(15,23,42,0.05)] dark:shadow-none overflow-hidden transition-all duration-200">
      {/* Clickable Section Header */}
      <button
        type="button"
        onClick={() => setIsSectionOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-3 p-5 sm:p-6 text-left cursor-pointer bg-slate-50/80 hover:bg-slate-100/80 dark:bg-slate-800/50 dark:hover:bg-slate-800/80 transition-colors"
      >
        <div className="flex items-center gap-3 flex-wrap">
          <div className="w-9 h-9 rounded-xl bg-blue-600/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <ListChecks className="w-5 h-5" />
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Chi Tiết Từng Câu Hỏi
          </h2>
          <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/90 dark:border-blue-800">
            {answeredCount}/{questions.length} đã trả lời
          </span>
        </div>

        <span className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 shadow-sm">
          <ChevronDown
            className={`w-4 h-4 text-slate-600 dark:text-slate-300 transition-transform duration-200 ${
              isSectionOpen ? 'rotate-180' : ''
            }`}
          />
        </span>
      </button>

      {/* Collapsible Questions List */}
      {isSectionOpen && (
        <div className="bg-white dark:bg-slate-900 p-5 sm:p-7 space-y-4 border-t border-slate-200/80 dark:border-slate-800 animate-fadeIn">
          <div className="space-y-4">
            {questions.map((q) => {
              const isExpanded = expandedId === q.id;
              const hasAnswer = Boolean(
                q.answer && (q.answer.transcriptText?.trim() || q.answer.score !== undefined)
              );
              const score = q.answer?.score;
              const roundedScore =
                score !== undefined && score !== null ? Math.round(score) : null;
              const isPlaceholder = (t?: string | null) => !t || !t.trim() || t.toLowerCase().includes('nên nêu rõ nguyên lý hoạt động') || t.toLowerCase().includes('nên giải thích rõ cơ chế') || t.toLowerCase().includes('nên chuẩn bị kỹ các khái niệm') || t.length < 35;
              const sampleAnswerText =
                (!isPlaceholder(q.answer?.suggestedAnswer) && q.answer?.suggestedAnswer) ||
                (!isPlaceholder(q.sampleAnswer) && q.sampleAnswer) ||
                q.answer?.suggestedAnswer ||
                q.sampleAnswer ||
                'Đang cập nhật đáp án chuẩn và lời giải mẫu cho câu hỏi này.';

              return (
                <div
                  key={q.id}
                  className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                    isExpanded
                      ? 'bg-white dark:bg-slate-900 border-blue-300/90 dark:border-blue-800/80 shadow-md ring-1 ring-blue-500/10'
                      : 'bg-white dark:bg-slate-800/40 border-slate-200/95 dark:border-slate-700/80 hover:border-blue-300/80 dark:hover:border-slate-600 shadow-sm'
                  }`}
                >
                  {/* Accordion Question Header */}
                  <button
                    type="button"
                    onClick={() => toggleExpand(q.id)}
                    className={`w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer ${
                      isExpanded
                        ? 'bg-blue-50/55 dark:bg-blue-950/30 hover:bg-blue-50/80 dark:hover:bg-blue-950/40'
                        : 'hover:bg-slate-50/90 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-xl font-extrabold text-sm flex items-center justify-center shrink-0 transition-colors ${
                          isExpanded
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800'
                        }`}
                      >
                        #{q.orderIndex}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-sm sm:text-base font-bold truncate ${
                            isExpanded
                              ? 'text-slate-900 dark:text-white'
                              : 'text-slate-800 dark:text-slate-100'
                          }`}
                        >
                          {q.content.replace(/```[a-zA-Z0-9#+_-]*[\s\S]*?```/g, ' [Đoạn mã code] ').replace(/\s+/g, ' ').trim()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {roundedScore !== null ? (
                        <span
                          className={`px-3 py-1 rounded-lg text-xs sm:text-sm font-extrabold border shadow-sm ${getScoreBadgeClass(
                            roundedScore
                          )}`}
                        >
                          {roundedScore}/100
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/90 dark:border-slate-700">
                          Chưa trả lời
                        </span>
                      )}
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-slate-400" />
                      )}
                    </div>
                  </button>

                  {/* Accordion Expanded Body */}
                  {isExpanded && (
                    <div className="p-5 sm:p-6 bg-slate-50/55 dark:bg-slate-900/60 border-t border-blue-100/90 dark:border-slate-800 space-y-4">
                      {/* 1. Nội dung câu hỏi (Blue Theme - Không dùng viền trái đậm) */}
                      <div className="space-y-2.5 p-4 sm:p-5 rounded-xl bg-blue-50/55 dark:bg-blue-950/25 border border-blue-200/85 dark:border-blue-800/60">
                        <div className="flex items-center gap-2">
                          <HelpCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                          <span className="font-extrabold text-blue-800 dark:text-blue-300 uppercase text-xs tracking-wider">
                            Nội dung câu hỏi
                          </span>
                        </div>
                        <div className="text-slate-900 dark:text-slate-100 font-bold text-sm sm:text-base leading-relaxed">
                          <FormattedInterviewContent content={q.content} />
                        </div>
                        {q.rubric1To5 && (
                          <div className="mt-2 p-3 rounded-lg bg-white/85 dark:bg-slate-900/70 border border-blue-100 dark:border-blue-900/50 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            <strong className="text-blue-800 dark:text-blue-300">
                              Tiêu chuẩn đánh giá (Rubric 1-5):
                            </strong>{' '}
                            <span>{q.rubric1To5}</span>
                          </div>
                        )}
                      </div>

                      {/* Khi ứng viên ĐÃ TRẢ LỜI */}
                      {hasAnswer ? (
                        <>
                          {/* 2. Câu trả lời của ứng viên (Crisp White + Teal Header - Không dùng màu tím) */}
                          <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/95 dark:border-slate-700 shadow-sm space-y-2.5">
                            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
                              <MessageSquare className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                              <span className="font-extrabold text-teal-900 dark:text-teal-300 text-xs sm:text-[13px] uppercase tracking-wider">
                                Câu trả lời của ứng viên
                              </span>
                            </div>
                            <div className="text-slate-900 dark:text-slate-100 font-semibold text-[15px] sm:text-base leading-relaxed pt-0.5">
                              <FormattedInterviewContent
                                content={
                                  q.answer?.transcriptText ||
                                  'Không ghi nhận được âm thanh / bản ghi.'
                                }
                              />
                            </div>
                          </div>

                          {/* 3 & 4. Nhận xét & Lời giải mẫu (Cột nhận xét gọn gàng hơn, ưu tiên không gian cho lời giải mẫu chi tiết) */}
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                            {/* Nhận xét (Warm Amber - Chiều rộng nhỏ hơn: 5/12 tablet, 4/12 desktop) */}
                            <div className="md:col-span-5 lg:col-span-4 p-4 sm:p-5 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/90 dark:border-amber-800/60 space-y-2.5">
                              <div className="flex items-center gap-2 border-b border-amber-200/60 dark:border-amber-800/50 pb-2.5">
                                <ClipboardCheck className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                                <h4 className="font-extrabold text-xs sm:text-[13px] text-amber-950 dark:text-amber-300 uppercase tracking-wider">
                                  Nhận xét
                                </h4>
                              </div>
                              <p className="text-[15px] sm:text-base font-semibold text-slate-900 dark:text-slate-100 leading-relaxed whitespace-pre-wrap">
                                {q.answer?.feedback ||
                                  'Chưa có nhận xét chi tiết cho câu hỏi này.'}
                              </p>
                            </div>

                            {/* Lời giải mẫu (Fresh Emerald - Chiều rộng lớn hơn: 7/12 tablet, 8/12 desktop) */}
                            <div className="md:col-span-7 lg:col-span-8 p-4 sm:p-5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/90 dark:border-emerald-800/60 space-y-2.5">
                              <div className="flex items-center gap-2 border-b border-emerald-200/60 dark:border-emerald-800/50 pb-2.5">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                <h4 className="font-extrabold text-xs sm:text-[13px] text-emerald-950 dark:text-emerald-300 uppercase tracking-wider">
                                  Lời giải mẫu
                                </h4>
                              </div>
                              <div className="text-[15px] sm:text-base font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                                <FormattedInterviewContent content={sampleAnswerText} />
                              </div>
                            </div>
                          </div>

                          {/* AI STAR Rewrite & Practice Again Actions */}
                          <div className="pt-2 space-y-3">
                            <div className="flex flex-wrap items-center gap-2.5">
                              {sessionId && (
                                <button
                                  type="button"
                                  onClick={() => handleRewriteStar(q.id)}
                                  disabled={rewritingId === q.id}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs font-bold transition-colors disabled:opacity-60"
                                >
                                  {rewritingId === q.id ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  ) : (
                                    <Sparkles className="w-3.5 h-3.5" />
                                  )}
                                  {starRewrites[q.id]
                                    ? 'Đã tạo gợi ý nâng cấp STAR'
                                    : 'AI Gợi ý trả lời chuẩn STAR'}
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => handlePracticeQuestion(q)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-colors"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                Luyện lại chủ đề này với AI
                              </button>
                            </div>

                            {starRewrites[q.id] && (
                              <div className="p-4 sm:p-5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/25 border border-indigo-200 dark:border-indigo-800/60 space-y-3">
                                <div className="flex items-center gap-2 text-indigo-900 dark:text-indigo-200 font-extrabold text-xs uppercase tracking-wider">
                                  <Sparkles className="w-4 h-4 text-indigo-600" />
                                  <span>Phiên bản nâng cấp theo chuẩn STAR</span>
                                </div>
                                <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-relaxed whitespace-pre-wrap">
                                  {starRewrites[q.id].improvedAnswer}
                                </p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                                  <div className="rounded-lg bg-white/80 dark:bg-slate-900/70 p-2.5 border border-indigo-100 dark:border-indigo-900">
                                    <span className="font-bold text-indigo-700 dark:text-indigo-300">S (Situation): </span>
                                    {starRewrites[q.id].situation}
                                  </div>
                                  <div className="rounded-lg bg-white/80 dark:bg-slate-900/70 p-2.5 border border-indigo-100 dark:border-indigo-900">
                                    <span className="font-bold text-indigo-700 dark:text-indigo-300">T (Task): </span>
                                    {starRewrites[q.id].task}
                                  </div>
                                  <div className="rounded-lg bg-white/80 dark:bg-slate-900/70 p-2.5 border border-indigo-100 dark:border-indigo-900">
                                    <span className="font-bold text-indigo-700 dark:text-indigo-300">A (Action): </span>
                                    {starRewrites[q.id].action}
                                  </div>
                                  <div className="rounded-lg bg-white/80 dark:bg-slate-900/70 p-2.5 border border-indigo-100 dark:border-indigo-900">
                                    <span className="font-bold text-indigo-700 dark:text-indigo-300">R (Result): </span>
                                    {starRewrites[q.id].result}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </>
                      ) : (
                        /* Khi ứng viên CHƯA TRẢ LỜI */
                        <div className="p-4 sm:p-5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/90 dark:border-emerald-800/60 space-y-3">
                          <div className="flex items-center gap-2 pb-2.5 border-b border-emerald-200/60 dark:border-emerald-800/50">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <h4 className="font-extrabold text-xs sm:text-[13px] text-emerald-950 dark:text-emerald-300 uppercase tracking-wider">
                              Lời giải mẫu tham khảo
                            </h4>
                          </div>

                          <div className="text-[15px] sm:text-base font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                            <FormattedInterviewContent content={sampleAnswerText} />
                          </div>

                          {q.expectedKeywords && (
                            <div className="pt-3 border-t border-emerald-200/60 dark:border-emerald-800/50 flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
                                Từ khóa trọng tâm:
                              </span>
                              {q.expectedKeywords.split(',').map((kw, kwIdx) => (
                                <span
                                  key={kwIdx}
                                  className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shadow-sm"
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
        </div>
      )}
    </div>
  );
};
