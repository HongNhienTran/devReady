import React from 'react';
import { History, FileText, Award, ArrowRight, Sparkles } from 'lucide-react';
import { CvAnalysisResult } from '@/services/resumeService';

interface ResumeHistorySidebarProps {
  historyItems: CvAnalysisResult[];
  isLoading?: boolean;
  onViewReport?: (analysis: CvAnalysisResult) => void;
}

export const ResumeHistorySidebar: React.FC<ResumeHistorySidebarProps> = ({
  historyItems = [],
  isLoading = false,
  onViewReport
}) => {
  const formatDate = (isoString?: string) => {
    if (!isoString) return 'Gần đây';
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="rounded-2xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 p-5 space-y-4 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
        <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-base sm:text-lg">
          <History className="w-5 h-5 text-brand-600 dark:text-brand-400" />
          <span>Lịch sử đánh giá CV</span>
        </div>
        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
          {historyItems.length} bản
        </span>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="py-8 text-center space-y-2">
          <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-500">Đang tải lịch sử phân tích...</p>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && historyItems.length === 0 && (
        <div className="py-10 px-4 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-200/70 dark:bg-slate-700/60 text-slate-400 dark:text-slate-500 flex items-center justify-center mx-auto">
            <FileText className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Chưa có lịch sử đánh giá
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hãy tải lên tệp CV của bạn ở bên trái và bấm <span className="font-semibold text-brand-600 dark:text-brand-400">Bắt đầu đánh giá</span> để AI phân tích!
            </p>
          </div>
        </div>
      )}

      {/* History Items List */}
      {!isLoading && historyItems.length > 0 && (
        <div className="space-y-3 max-h-[580px] overflow-y-auto pr-0.5 custom-scrollbar">
          {historyItems.map((item) => {
            const score = item.overallScore || 0;
            const isHighScore = score >= 80;
            const isMidScore = score >= 60 && score < 80;

            return (
              <div
                key={item.id}
                onClick={() => onViewReport && onViewReport(item)}
                className="p-4 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 hover:border-brand-500 dark:hover:border-brand-500 transition-all duration-200 shadow-xs hover:shadow-md space-y-2.5 group cursor-pointer"
              >
                {/* Top Row: Icon + Target Info */}
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg shrink-0 flex items-center justify-center bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60">
                    <Award className="w-4 h-4" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                      {item.targetPosition}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      Cấp bậc: <span className="font-medium text-slate-700 dark:text-slate-300">{item.targetLevel}</span>
                    </p>
                  </div>
                </div>

                {/* Details & Score */}
                <div className="text-xs space-y-1.5 text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span>Điểm tương thích ATS:</span>
                    <span
                      className={`font-bold flex items-center gap-1 text-xs px-2 py-0.5 rounded-md ${
                        isHighScore
                          ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300'
                          : isMidScore
                          ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300'
                          : 'bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      <Sparkles className="w-3 h-3" />
                      {score}/100
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>Thời gian:</span>
                    <span>{formatDate(item.analyzedAt)}</span>
                  </div>
                </div>

                {/* Bottom Action */}
                <div className="flex items-center justify-end text-xs font-semibold text-brand-600 dark:text-brand-400 group-hover:translate-x-0.5 transition-transform">
                  <span>Xem báo cáo chi tiết</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
