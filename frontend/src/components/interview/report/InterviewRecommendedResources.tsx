import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, Layers, HelpCircle, CheckCircle } from 'lucide-react';
import { RecommendedResource } from '@/types';

interface InterviewRecommendedResourcesProps {
  resources?: RecommendedResource[];
}

export const InterviewRecommendedResources: React.FC<InterviewRecommendedResourcesProps> = ({
  resources = [],
}) => {
  if (!resources || resources.length === 0) return null;

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 mb-1">
            <Sparkles className="w-4 h-4" />
            <span>Đề Xuất Cá Nhân Hóa Từ AI</span>
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
            Tài Liệu Ôn Luyện Bổ Trợ Trọng Tâm
          </h2>
          <p className="text-sm sm:text-base font-medium text-slate-600 dark:text-slate-300 mt-1">
            Các bộ Flashcard và bài Quiz được AI tự động phân tích và gắn kết theo điểm số & lỗ hổng kiến thức của bạn
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/learning"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline"
          >
            <span>Xem tất cả khóa học</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {resources.map((res, idx) => {
          const isQuiz = res.resourceType === 'QUIZ';
          const targetUrl = res.targetUrl.startsWith('/learning')
            ? res.targetUrl.replace('/learning', '')
            : res.targetUrl;

          return (
            <div
              key={idx}
              className="group p-5 sm:p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 hover:border-blue-300 dark:hover:border-blue-700/80 transition flex flex-col justify-between shadow-2xs hover:shadow-sm"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold ${
                      isQuiz
                        ? 'bg-amber-100/80 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60'
                        : 'bg-indigo-100/80 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/60'
                    }`}
                  >
                    {isQuiz ? <HelpCircle className="w-3.5 h-3.5" /> : <Layers className="w-3.5 h-3.5" />}
                    <span>{isQuiz ? 'Bài Test Trắc Nghiệm' : 'Bộ Thẻ Flashcard'}</span>
                  </span>

                  {res.topic && (
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate max-w-[120px]">
                      {res.topic}
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
                    {res.title}
                  </h3>
                  {res.matchedWeakness && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 line-clamp-2 flex items-start gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                      <span>{res.matchedWeakness}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-4 mt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                <Link
                  to={targetUrl}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-slate-900 hover:bg-blue-600 hover:text-white dark:hover:bg-blue-600 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-blue-600 transition shadow-2xs"
                >
                  <span>{isQuiz ? 'Làm bài kiểm tra ngay' : 'Mở thẻ học ghi nhớ'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
