import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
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

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
      <div>
        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
          Chi Tiết Từng Câu Hỏi & Nhận Xét
        </h2>
        <p className="text-sm sm:text-base font-medium text-slate-600 dark:text-slate-300 mt-1">
          Xem lại câu trả lời thực tế của bạn kèm phân tích chuyên môn và đáp án mẫu tối ưu
        </p>
      </div>

      <div className="space-y-3.5">
        {questions.map((q) => {
          const isExpanded = expandedId === q.id;
          const score = q.answer?.score;

          return (
            <div
              key={q.id}
              className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 overflow-hidden transition"
            >
              {/* Accordion Header */}
              <button
                type="button"
                onClick={() => toggleExpand(q.id)}
                className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left hover:bg-slate-100/70 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 font-bold text-sm flex items-center justify-center shrink-0 shadow-2xs">
                    #{q.orderIndex}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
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
                    <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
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
                <div className="p-5 sm:p-6 border-t border-slate-200/60 dark:border-slate-700/60 space-y-4">
                  {/* Full Question Text */}
                  <div className="space-y-1.5">
                    <span className="font-bold text-slate-500 uppercase text-xs tracking-wide">
                      Nội dung câu hỏi:
                    </span>
                    <p className="text-slate-900 dark:text-slate-100 font-bold text-sm sm:text-base leading-relaxed">
                      {q.content}
                    </p>
                  </div>

                  {/* Candidate Answer */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-700/60 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
                        Câu trả lời của bạn:
                      </span>
                      {score !== undefined && score !== null ? (
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                          Điểm đánh giá: <strong className="font-bold text-slate-900 dark:text-white">{score}/100</strong>
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                          Chưa nhận được câu trả lời
                        </span>
                      )}
                    </div>
                    <p className="text-slate-800 dark:text-slate-200 font-medium text-sm sm:text-base italic leading-relaxed whitespace-pre-wrap">
                      {q.answer?.transcriptText || 'Chưa nhận được câu trả lời từ ứng viên (Bỏ qua hoặc chưa trả lời).'}
                    </p>
                  </div>

                  {/* Feedback & Standard Answer */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                    {/* Feedback */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900/50 space-y-2">
                      <h4 className="font-bold text-xs sm:text-sm text-blue-900 dark:text-blue-200 uppercase tracking-wide">
                        Nhận xét chuyên môn
                      </h4>
                      <p className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                        {q.answer?.feedback || 'Câu hỏi chưa có câu trả lời từ ứng viên để đưa ra nhận xét chi tiết.'}
                      </p>
                    </div>

                    {/* Suggested Answer */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50 space-y-2">
                      <h4 className="font-bold text-xs sm:text-sm text-emerald-900 dark:text-emerald-200 uppercase tracking-wide">
                        Đáp án chuẩn & Lời giải mẫu
                      </h4>
                      <p className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                        {q.answer?.suggestedAnswer || 'Đang cập nhật đáp án chuẩn và lời giải mẫu cho câu hỏi này.'}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
