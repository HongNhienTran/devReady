import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic } from 'lucide-react';
import { CvAnalysisResult } from '@/services/resumeService';

interface ResumeSuggestedQuestionsProps {
  questions?: string[];
  report?: CvAnalysisResult;
}

export const ResumeSuggestedQuestions: React.FC<ResumeSuggestedQuestionsProps> = ({
  questions,
  report,
}) => {
  const navigate = useNavigate();

  const safeQuestions = Array.isArray(questions)
    ? questions
    : typeof questions === 'string'
      ? [questions]
      : [];

  const handleGoToInterview = () => {
    navigate('/interview', {
      state: {
        position: report?.targetPosition,
        level: report?.targetLevel,
        techStack: report?.targetTechStack
          ? report.targetTechStack.split(/[,;+]/).map((s) => s.trim()).filter(Boolean)
          : [],
        cvId: report?.cvId,
        jobDescription: report?.jobDescription || '',
      },
    });
  };

  if (!safeQuestions.length) return null;

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/95 border-b-[3px] border-b-slate-300/90 dark:border-slate-800 p-5 sm:p-6 shadow-[0_12px_28px_-6px_rgba(15,23,42,0.09),0_4px_12px_-3px_rgba(15,23,42,0.05)] hover:shadow-[0_18px_36px_-6px_rgba(15,23,42,0.13),0_8px_16px_-4px_rgba(15,23,42,0.07)] dark:shadow-none transition-all duration-200 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Câu Hỏi Phỏng Vấn Gợi Ý Theo CV
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Nhà tuyển dụng có thể hỏi sâu vào các dự án và kỹ năng đã nêu trong CV của bạn
          </p>
        </div>

        <button
          type="button"
          onClick={handleGoToInterview}
          className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 transition shadow-xs flex items-center gap-2 cursor-pointer shrink-0"
        >
          <Mic className="w-4 h-4" />
          <span>Luyện phỏng vấn ngay</span>
        </button>
      </div>

      <div className="space-y-3">
        {safeQuestions.map((question, index) => (
          <div
            key={index}
            className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed flex items-start gap-3"
          >
            <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">
              {index + 1}
            </span>
            <span className="flex-1 font-semibold">{question}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
