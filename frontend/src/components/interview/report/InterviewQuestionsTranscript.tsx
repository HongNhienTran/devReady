import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
} from 'lucide-react';
import { InterviewQuestion } from '@/types';
import { FormattedInterviewContent } from '../FormattedInterviewContent';

interface InterviewQuestionsTranscriptProps {
  questions?: InterviewQuestion[];
}

export const InterviewQuestionsTranscript: React.FC<InterviewQuestionsTranscriptProps> = ({
  questions = [],
}) => {
  // Mặc định ẩn toàn bộ phần chi tiết để tránh làm trang báo cáo quá dài
  const [isSectionOpen, setIsSectionOpen] = useState<boolean>(false);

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

  const expandAll = () => {
    setExpandedId('ALL');
  };

  const collapseAll = () => {
    setExpandedId(null);
  };

  const getScoreBadgeClass = (score: number) => {
    if (score >= 80) {
      return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
    }
    if (score >= 50) {
      return 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800';
    }
    return 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800';
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
      {/* Header section with toggle button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Chi Tiết Từng Câu Hỏi & Nhận Xét
            </h2>
            <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
              {answeredCount}/{questions.length} đã trả lời
            </span>
          </div>
          <p className="text-sm sm:text-[15px] font-semibold text-slate-700 dark:text-slate-300">
            Xem lại câu trả lời thực tế của bạn kèm phân tích chuyên môn, bài làm mẫu và gợi ý cải thiện
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsSectionOpen((prev) => !prev)}
          className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer shrink-0 shadow-xs ${
            isSectionOpen
              ? 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-600'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {isSectionOpen ? (
            <>
              <EyeOff className="w-4 h-4" />
              <span>Thu gọn danh sách</span>
              <ChevronUp className="w-4 h-4" />
            </>
          ) : (
            <>
              <Eye className="w-4 h-4" />
              <span>Xem chi tiết ({questions.length} câu)</span>
              <ChevronDown className="w-4 h-4" />
            </>
          )}
        </button>
      </div>

      {/* Collapsible Questions List */}
      {isSectionOpen && (
        <div className="space-y-4 pt-1 animate-fadeIn">
          {/* Controls: Mở rộng tất cả / Thu gọn tất cả */}
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 pb-1">
            <span>Hiển thị câu hỏi và nhận xét đánh giá chi tiết</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={expandAll}
                className="hover:text-blue-600 dark:hover:text-blue-400 font-semibold transition cursor-pointer"
              >
                Mở rộng tất cả
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={collapseAll}
                className="hover:text-blue-600 dark:hover:text-blue-400 font-semibold transition cursor-pointer"
              >
                Thu gọn tất cả
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {questions.map((q) => {
              const isExpanded = expandedId === 'ALL' || expandedId === q.id;
              const hasAnswer = Boolean(
                q.answer && (q.answer.transcriptText?.trim() || q.answer.score !== undefined)
              );
              const score = q.answer?.score;
              const sampleAnswerText =
                q.answer?.suggestedAnswer ||
                q.sampleAnswer ||
                'Đang cập nhật đáp án chuẩn và lời giải mẫu cho câu hỏi này.';

              return (
                <div
                  key={q.id}
                  className={`rounded-2xl border transition overflow-hidden ${
                    isExpanded
                      ? 'bg-slate-50/60 dark:bg-slate-800/60 border-slate-300 dark:border-slate-700'
                      : 'bg-white dark:bg-slate-800/40 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {/* Accordion Header */}
                  <button
                    type="button"
                    onClick={() => toggleExpand(q.id)}
                    className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left hover:bg-slate-100/60 dark:hover:bg-slate-800/80 transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 font-bold text-sm flex items-center justify-center shrink-0">
                        #{q.orderIndex}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          {q.module && (
                            <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                              {q.module}
                            </span>
                          )}
                          {q.category && (
                            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                              {q.category}
                            </span>
                          )}
                          {q.isFollowUp && (
                            <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                              Câu hỏi đào sâu
                            </span>
                          )}
                          {!hasAnswer && (
                            <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                              Có câu trả lời mẫu
                            </span>
                          )}
                        </div>
                        <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate mt-1">
                          {q.content}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {score !== undefined && score !== null ? (
                        <span
                          className={`px-3 py-1 rounded-lg text-xs sm:text-sm font-bold border ${getScoreBadgeClass(
                            score
                          )}`}
                        >
                          {score}/100
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-200/70 dark:bg-slate-700/80 text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-600">
                          Chưa trả lời
                        </span>
                      )}
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-slate-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-slate-400" />
                      )}
                    </div>
                  </button>

                  {/* Accordion Content */}
                  {isExpanded && (
                    <div className="p-5 sm:p-6 border-t border-slate-200 dark:border-slate-700/80 space-y-4">
                      {/* Full Question Text */}
                      <div className="space-y-2 p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700">
                        <span className="font-bold text-slate-500 dark:text-slate-400 uppercase text-xs tracking-wider">
                          Nội dung câu hỏi:
                        </span>
                        <p className="text-slate-900 dark:text-slate-100 font-bold text-sm sm:text-base leading-relaxed">
                          {q.content}
                        </p>
                        {q.rubric1To5 && (
                          <div className="pt-2 border-t border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                            <strong className="text-slate-700 dark:text-slate-300">Tiêu chuẩn Rubric (1-5):</strong>{' '}
                            <span>{q.rubric1To5}</span>
                          </div>
                        )}
                      </div>

                      {/* Khi ứng viên ĐÃ TRẢ LỜI */}
                      {hasAnswer ? (
                        <>
                          {/* Candidate Answer */}
                          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 space-y-2.5">
                            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2.5">
                              <span className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm uppercase tracking-wider">
                                Câu trả lời của ứng viên
                              </span>
                              {score !== undefined && score !== null && (
                                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                  Điểm đạt được:{' '}
                                  <strong className="font-black text-slate-900 dark:text-white text-sm">
                                    {score}/100
                                  </strong>
                                </span>
                              )}
                            </div>
                            <div className="text-slate-800 dark:text-slate-200 font-medium text-sm sm:text-base leading-relaxed pt-1">
                              <FormattedInterviewContent
                                content={q.answer?.transcriptText || 'Không ghi nhận được âm thanh / bản ghi.'}
                              />
                            </div>
                          </div>

                          {/* Feedback & Standard Answer Grid */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Feedback Frame */}
                            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-300 dark:border-slate-700 space-y-2.5">
                              <div className="border-b border-slate-200 dark:border-slate-700 pb-2">
                                <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white uppercase tracking-wider">
                                  Nhận xét & Đánh giá chuyên môn
                                </h4>
                              </div>
                              <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                                {q.answer?.feedback || 'Chưa có nhận xét chi tiết cho câu hỏi này.'}
                              </p>
                            </div>

                            {/* Suggested Answer Frame */}
                            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-300 dark:border-slate-700 space-y-2.5">
                              <div className="border-b border-slate-200 dark:border-slate-700 pb-2">
                                <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white uppercase tracking-wider">
                                  Lời giải mẫu chuẩn
                                </h4>
                              </div>
                              <div className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
                                <FormattedInterviewContent content={sampleAnswerText} />
                              </div>
                            </div>
                          </div>

                          {/* Polished Answer (Clean framing, no AI sparkles/purple gradients) */}
                          {Boolean(q.answer?.polishedAnswer || q.answer?.keyImprovements) && (
                            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 space-y-3">
                              <div className="border-b border-slate-200 dark:border-slate-700 pb-2.5 flex items-center justify-between">
                                <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white uppercase tracking-wider">
                                  Gợi ý trau chuốt câu trả lời tối ưu
                                </h4>
                                <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                                  Tham khảo nâng cao
                                </span>
                              </div>
                              {q.answer?.polishedAnswer && (
                                <div className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-300 dark:border-slate-700">
                                  <FormattedInterviewContent content={q.answer.polishedAnswer} />
                                </div>
                              )}
                              {q.answer?.keyImprovements && (
                                <div className="p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-900/50 text-xs text-blue-900 dark:text-blue-200 flex items-start gap-2">
                                  <span className="font-bold shrink-0">Điểm cải thiện cốt lõi:</span>
                                  <span className="font-medium">{q.answer.keyImprovements}</span>
                                </div>
                              )}
                            </div>
                          )}
                        </>
                      ) : (
                        /* Khi ứng viên CHƯA TRẢ LỜI */
                        <div className="space-y-4">
                          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 flex items-start gap-3">
                            <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-bold shrink-0 mt-0.5">
                              Lưu ý
                            </span>
                            <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                              <strong>Chưa nhận được câu trả lời:</strong> Bạn đã bỏ qua hoặc chưa hoàn thành câu hỏi này trong phiên phỏng vấn. Bạn có thể đọc và tham khảo câu trả lời mẫu bên dưới để củng cố kỹ năng cho các phỏng vấn thực tế.
                            </div>
                          </div>

                          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 space-y-3.5">
                            <div className="flex items-center justify-between flex-wrap gap-2 pb-2.5 border-b border-slate-200 dark:border-slate-700">
                              <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white uppercase tracking-wider">
                                Câu trả lời mẫu chuẩn
                              </h4>
                            </div>

                            <div className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
                              <FormattedInterviewContent content={sampleAnswerText} />
                            </div>

                            {q.expectedKeywords && (
                              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                  Từ khóa trọng tâm:
                                </span>
                                {q.expectedKeywords.split(',').map((kw, kwIdx) => (
                                  <span
                                    key={kwIdx}
                                    className="px-2 py-0.5 rounded-md text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                                  >
                                    {kw.trim()}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom collapse button */}
          <div className="flex justify-center pt-3">
            <button
              type="button"
              onClick={() => setIsSectionOpen(false)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition cursor-pointer border border-slate-200 dark:border-slate-700"
            >
              <ChevronUp className="w-4 h-4" />
              <span>Thu gọn phần chi tiết câu hỏi</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

