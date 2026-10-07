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
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Bộ Câu Hỏi Phỏng Vấn Gợi Ý Theo CV
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Nhà tuyển dụng có thể hỏi sâu vào các dự án và kỹ năng đã nêu trong CV của bạn
          </p>
        </div>

        <button
          type="button"
          onClick={handleGoToInterview}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 transition flex items-center gap-2 cursor-pointer shrink-0"
        >
          <Mic className="w-3.5 h-3.5" />
          <span>Luyện phỏng vấn ngay</span>
        </button>
      </div>

      <div className="space-y-3">
        {safeQuestions.map((question, index) => (
          <div
            key={index}
            className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed flex items-start gap-3"
          >
            <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
              {index + 1}
            </span>
            <span className="flex-1 font-medium">{question}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
