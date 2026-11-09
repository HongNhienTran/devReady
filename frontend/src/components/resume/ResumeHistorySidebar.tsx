import React from 'react';
import { History, FileText, Award, CheckCircle2 } from 'lucide-react';
import { CvAnalysisResult } from '@/services/resumeService';

interface ResumeHistorySidebarProps {
  historyItems: CvAnalysisResult[];
  isLoading?: boolean;
  onViewReport?: (analysis: CvAnalysisResult) => void;
}

export const ResumeHistorySidebar: React.FC<ResumeHistorySidebarProps> = ({
  historyItems = [],
  isLoading = false,
  onViewReport,
}) => {
  const formatDate = (isoString?: string) => {
    if (!isoString) return '';
    try {
      return new Date(isoString).toLocaleDateString('vi-VN');
    } catch {
      return isoString;
    }
  };

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-5 shadow-sm flex flex-col justify-between">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-base">
            <History className="w-5 h-5 text-brand-600 dark:text-brand-400" />
            <span>Lịch sử</span>
          </div>
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            {historyItems.length} bản
          </span>
        </div>

        {/* Loading state */}
        {isLoading && (
          <div className="py-8 text-center space-y-2">
            <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-500">Đang tải lịch sử...</p>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && historyItems.length === 0 && (
          <div className="text-center py-8 text-xs text-slate-400 dark:text-slate-500 space-y-2">
            <History className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600" />
            <p className="font-semibold text-slate-600 dark:text-slate-400">
              Chưa có lịch sử đánh giá CV.
            </p>
            <p className="text-[11px]">
              Hãy tải lên CV và bấm Bắt đầu đánh giá để nhận báo cáo phân tích từ AI!
            </p>
          </div>
        )}

        {/* History Items List (Đồng bộ giao diện với Lịch sử phỏng vấn) */}
        {!isLoading && historyItems.length > 0 && (
          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1.5 custom-scrollbar">
            {historyItems.map((item) => {
              const score = Math.round(item.overallScore || 0);

              return (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-950/70 border border-slate-300 dark:border-slate-700 hover:border-blue-500/80 dark:hover:border-blue-500 shadow-sm transition-all duration-200 space-y-3 group"
                >
                  {/* Top Row: Icon + Target Info */}
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl shrink-0 flex items-center justify-center bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200/80 dark:border-blue-800/60 group-hover:scale-105 transition-transform duration-200">
                      <FileText className="w-5 h-5" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {item.targetPosition}
                      </h4>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <span>
                          Cấp bậc:{' '}
                          <strong className="text-slate-700 dark:text-slate-300">
                            {item.targetLevel}
                          </strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Score Box */}
                  <div className="text-xs text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center justify-between text-[11px]">
                      <span>Kết quả:</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {score}/100
                      </span>
                    </div>
                  </div>

                  {/* Bottom Footer: Date + Action */}
                  <div className="flex items-center justify-between pt-0.5 text-[11px]">
                    <span className="text-slate-400 dark:text-slate-500 font-medium">
                      {formatDate(item.analyzedAt)}
                    </span>

                    <button
                      type="button"
                      onClick={() => onViewReport?.(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white dark:bg-blue-950/60 dark:hover:bg-blue-600 dark:text-blue-300 dark:hover:text-white transition-all cursor-pointer active:scale-95 border border-blue-200 dark:border-blue-800"
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>Xem Báo Cáo</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
