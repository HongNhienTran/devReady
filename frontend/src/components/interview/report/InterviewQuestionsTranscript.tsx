import React, { useState } from 'react';
import { ChevronDown, ChevronUp, BookOpen, Lightbulb, AlertCircle, Sparkles, CheckCircle2 } from 'lucide-react';
import { InterviewQuestion } from '@/types';

interface InterviewQuestionsTranscriptProps {
  questions?: InterviewQuestion[];
}

export const InterviewQuestionsTranscript: React.FC<InterviewQuestionsTranscriptProps> = ({
  questions = [],
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(
    questions && questions.length > 0 ? questions[0].id : null
  );

  if (!questions || questions.length === 0) return null;

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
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

  const renderFormattedAnswer = (text: string) => {
    if (!text) return null;
    const parts = text.split(/(```[\s\S]*?```)/g);
    return (
      <div className="space-y-2.5">
        {parts.map((part, i) => {
          if (part.startsWith('```') && part.endsWith('```')) {
            const lines = part.slice(3, -3).trim().split('\n');
            const firstLine = lines[0]?.trim() || '';
            const hasLang = /^[a-zA-Z0-9_-]+$/.test(firstLine);
            const lang = hasLang ? firstLine : '';
            const code = hasLang ? lines.slice(1).join('\n') : lines.join('\n');
            return (
              <div
                key={i}
                className="my-3 rounded-xl overflow-hidden border border-slate-700/80 bg-slate-900 text-slate-100 text-xs font-mono shadow-sm"
              >
                {lang && (
                  <div className="bg-slate-800/90 px-3.5 py-1.5 text-[11px] font-semibold text-slate-300 border-b border-slate-700/60 uppercase tracking-wider flex items-center justify-between">
                    <span>{lang}</span>
                    <span className="text-[10px] text-slate-400">Code Snippet</span>
                  </div>
                )}
                <pre className="p-3.5 overflow-x-auto leading-relaxed">
                  <code>{code}</code>
                </pre>
              </div>
            );
          }
          return (
            <p key={i} className="whitespace-pre-wrap leading-relaxed">
              {part}
            </p>
          );
        })}
      </div>
    );
  };

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
      <div>
        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
          <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          Chi Tiết Từng Câu Hỏi & Nhận Xét
        </h2>
        <p className="text-sm sm:text-base font-medium text-slate-600 dark:text-slate-300 mt-1">
          Xem lại câu trả lời thực tế của bạn kèm phân tích chuyên môn và đáp án mẫu tối ưu để ôn luyện
        </p>
      </div>

      <div className="space-y-3.5">
        {questions.map((q) => {
          const isExpanded = expandedId === q.id;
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
                  ? 'bg-slate-50/90 dark:bg-slate-800/80 border-slate-300 dark:border-slate-700 shadow-xs'
                  : 'bg-slate-50/50 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-800/80'
              }`}
            >
              {/* Accordion Header */}
              <button
                type="button"
                onClick={() => toggleExpand(q.id)}
                className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left hover:bg-slate-100/70 dark:hover:bg-slate-800/80 transition cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 font-bold text-sm flex items-center justify-center shrink-0 shadow-2xs">
                    #{q.orderIndex}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {q.category && (
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wide">
                          {q.category}
                        </span>
                      )}
                      {q.isFollowUp && (
                        <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                          Câu hỏi đào sâu
                        </span>
                      )}
                      {!hasAnswer && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 inline-flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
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
                <div className="p-5 sm:p-6 border-t border-slate-200/70 dark:border-slate-700/70 space-y-4">
                  {/* Full Question Text */}
                  <div className="space-y-1.5 p-4 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-700/80">
                    <span className="font-bold text-slate-500 dark:text-slate-400 uppercase text-xs tracking-wider flex items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                      Nội dung câu hỏi:
                    </span>
                    <p className="text-slate-900 dark:text-slate-100 font-bold text-sm sm:text-base leading-relaxed">
                      {q.content}
                    </p>
                  </div>

                  {/* Khi ứng viên ĐÃ TRẢ LỜI */}
                  {hasAnswer ? (
                    <>
                      {/* Candidate Answer */}
                      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-700/60 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            Câu trả lời của bạn:
                          </span>
                          {score !== undefined && score !== null && (
                            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                              Điểm đánh giá:{' '}
                              <strong className="font-bold text-slate-900 dark:text-white">
                                {score}/100
                              </strong>
                            </span>
                          )}
                        </div>
                        <p className="text-slate-800 dark:text-slate-200 font-medium text-sm sm:text-base italic leading-relaxed whitespace-pre-wrap">
                          {q.answer?.transcriptText || 'Không ghi nhận được âm thanh / bản ghi.'}
                        </p>
                      </div>

                      {/* Feedback & Standard Answer Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                        {/* Feedback */}
                        <div className="p-4 sm:p-5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900/50 space-y-2">
                          <h4 className="font-bold text-xs sm:text-sm text-blue-900 dark:text-blue-200 uppercase tracking-wide">
                            Nhận xét chuyên môn
                          </h4>
                          <p className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                            {q.answer?.feedback || 'Chưa có nhận xét chi tiết cho câu hỏi này.'}
                          </p>
                        </div>

                        {/* Suggested Answer */}
                        <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50 space-y-2">
                          <h4 className="font-bold text-xs sm:text-sm text-emerald-900 dark:text-emerald-200 uppercase tracking-wide flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            Đáp án chuẩn & Lời giải mẫu
                          </h4>
                          <div className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
                            {renderFormattedAnswer(sampleAnswerText)}
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    /* Khi ứng viên CHƯA TRẢ LỜI: Hiển thị box đọc tham khảo câu trả lời mẫu */
                    <div className="space-y-4">
                      {/* Alert Info Chưa Trả Lời */}
                      <div className="p-3.5 sm:p-4 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        <div className="text-xs sm:text-sm text-amber-800 dark:text-amber-300 leading-relaxed">
                          <strong>Chưa nhận được câu trả lời:</strong> Bạn đã bỏ qua hoặc chưa hoàn thành câu hỏi này trong phiên phỏng vấn. Bạn có thể đọc và tham khảo câu trả lời mẫu bên dưới để củng cố kỹ năng cho các phỏng vấn thực tế.
                        </div>
                      </div>

                      {/* Box Lời Giải Mẫu / Sample Answer Đọc Tham Khảo */}
                      <div className="p-5 sm:p-6 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 space-y-3.5 shadow-2xs">
                        <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-emerald-200/70 dark:border-emerald-800/60">
                          <div className="flex items-center gap-2">
                            <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-700 dark:text-emerald-400" />
                            <h4 className="font-bold text-xs sm:text-sm text-emerald-900 dark:text-emerald-200 uppercase tracking-wide">
                              Câu Trả Lời Mẫu & Hướng Dẫn Trả Lời Chuẩn
                            </h4>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/80 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-700 flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-emerald-600 dark:text-emerald-300" />
                            Đọc tham khảo (Chưa trả lời)
                          </span>
                        </div>

                        <div className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
                          {renderFormattedAnswer(sampleAnswerText)}
                        </div>

                        {q.expectedKeywords && (
                          <div className="mt-4 pt-3 border-t border-emerald-200/60 dark:border-emerald-800/50 flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
                              Từ khóa trọng tâm:
                            </span>
                            {q.expectedKeywords.split(',').map((kw, kwIdx) => (
                              <span
                                key={kwIdx}
                                className="px-2 py-0.5 rounded-md text-xs font-semibold bg-white/80 dark:bg-slate-900/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800"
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
    </div>
  );
};
