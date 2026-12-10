import React from 'react';
import { History, Award, Play, CheckCircle2, Clock, ChevronRight } from 'lucide-react';
import { InterviewSessionItem } from '@/types';

interface InterviewHistorySidebarProps {
  historyItems?: InterviewSessionItem[];
  onViewReport?: (sessionId: string) => void;
  onResumeSession?: (sessionId: string) => void;
  title?: string;
  totalCount?: number;
  onViewAll?: () => void;
  maxListHeight?: string;
  emptyMessage?: string;
  className?: string;
}

export const InterviewHistorySidebar: React.FC<InterviewHistorySidebarProps> = ({
  historyItems = [],
  onViewReport,
  onResumeSession,
  title = 'Lịch sử',
  totalCount,
  onViewAll,
  maxListHeight = 'max-h-[600px]',
  emptyMessage,
  className = '',
}) => {
  // Phiên đã hủy không bao giờ hiển thị như phiên "Đang dở dang"
  const visibleItems = historyItems.filter((item) => item.status !== 'CANCELLED');

  return (
    <div
      className={`rounded-3xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-5 shadow-sm flex flex-col justify-between ${className}`}
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-base">
            <History className="w-5 h-5 text-brand-600 dark:text-brand-400" />
            <span>{title}</span>
          </div>
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            {totalCount !== undefined ? totalCount : visibleItems.length} phiên
          </span>
        </div>

        {/* History Items List */}
        <div className={`space-y-3 ${maxListHeight} overflow-y-auto pr-1.5 custom-scrollbar`}>
        {visibleItems.map((item) => {
          const isVideo = item.type === 'VIDEO_CALL';
          const isCompleted = item.status === 'COMPLETED';

          return (
            <div
              key={item.id}
              className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-950/70 border border-slate-300 dark:border-slate-700 hover:border-blue-500/80 dark:hover:border-blue-500 shadow-xs hover:shadow-sm transition-all duration-200 space-y-3 group"
            >
              {/* Top Row: Icon + Title & Status */}
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 flex items-center justify-center drop-shadow-xs group-hover:scale-105 transition-transform duration-200">
                  <img
                    src={isVideo ? '/icons/interview/icon_video_call.png' : '/icons/interview/icon_text_chat.png'}
                    alt={isVideo ? 'Video Call AI' : 'Nhắn tin Text'}
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {item.position}
                  </h4>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span>Cấp bậc: <strong className="text-slate-700 dark:text-slate-300">{item.level}</strong></span>
                  </div>
                </div>
              </div>

              {/* Details & Score */}
              <div className="text-xs space-y-1.5 text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xs">
                <div className="flex items-center justify-between text-[11px]">
                  <span>Hình thức:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {isVideo ? 'Video Call AI' : 'Nhắn tin Text'}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px]">
                  <span>Trạng thái:</span>
                  {isCompleted ? (
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {item.score !== undefined && item.score !== null ? `${Math.round(item.score)}/100` : 'Hoàn thành'}
                    </span>
                  ) : (
                    <span className="font-semibold text-amber-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      Đang dở dang
                    </span>
                  )}
                </div>
              </div>

              {/* Bottom Footer: Date + Action */}
              <div className="flex items-center justify-between pt-0.5 text-[11px]">
                <span className="text-slate-400 dark:text-slate-500 font-medium">
                  {item.date}
                </span>

                {isCompleted ? (
                  <button
                    type="button"
                    onClick={() => onViewReport?.(item.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white dark:bg-blue-950/60 dark:hover:bg-blue-600 dark:text-blue-300 dark:hover:text-white transition-all cursor-pointer shadow-2xs active:scale-95 border border-blue-200 dark:border-blue-800"
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>Xem Báo Cáo</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => (onResumeSession ? onResumeSession(item.id) : onViewReport?.(item.id))}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white dark:bg-emerald-950/60 dark:hover:bg-emerald-600 dark:text-emerald-300 dark:hover:text-white transition-all cursor-pointer shadow-2xs active:scale-95 border border-emerald-200 dark:border-emerald-800"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Tiếp tục</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {visibleItems.length === 0 && (
        <div className="text-center py-8 text-xs text-slate-400 dark:text-slate-500 space-y-2">
          <History className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600" />
          <p className="font-semibold text-slate-600 dark:text-slate-400">
            {emptyMessage || 'Chưa có lịch sử phỏng vấn.'}
          </p>
          <p className="text-[11px]">
            {emptyMessage
              ? 'Hãy thử thay đổi vị trí hoặc khoảng thời gian ở biểu đồ.'
              : 'Hãy hoàn thành buổi phỏng vấn đầu tiên để nhận báo cáo năng lực chuẩn STAR!'}
          </p>
        </div>
      )}
      </div>

      {/* View All Button if onViewAll provided */}
      {onViewAll && (totalCount ? totalCount > 0 : visibleItems.length > 0) && (
        <div className="pt-2.5 text-center border-t border-slate-200 dark:border-slate-700 mt-2">
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700 dark:text-brand-400 hover:underline cursor-pointer"
          >
            <span>Xem tất cả lịch sử {totalCount ? `(${totalCount})` : ''}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
