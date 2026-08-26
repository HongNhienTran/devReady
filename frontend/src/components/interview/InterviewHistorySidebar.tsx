import React from 'react';
import { History, Video, MessageSquare, Award, Play, CheckCircle2, Clock } from 'lucide-react';
import { InterviewSessionItem } from '@/types';

interface InterviewHistorySidebarProps {
  historyItems?: InterviewSessionItem[];
  onViewReport?: (sessionId: string) => void;
  onResumeSession?: (sessionId: string) => void;
}

export const InterviewHistorySidebar: React.FC<InterviewHistorySidebarProps> = ({
  historyItems = [],
  onViewReport,
  onResumeSession,
}) => {
  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-base">
          <History className="w-5 h-5 text-brand-600 dark:text-brand-400" />
          <span>Lịch sử phỏng vấn</span>
        </div>
        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
          {historyItems.length} phiên
        </span>
      </div>

      {/* History Items List */}
      <div className="space-y-3 max-h-[600px] overflow-y-auto pr-0.5 custom-scrollbar">
        {historyItems.map((item) => {
          const isVideo = item.type === 'VIDEO_CALL';
          const isCompleted = item.status === 'COMPLETED';

          return (
            <div
              key={item.id}
              className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 hover:border-brand-400 dark:hover:border-brand-500/50 transition-all duration-200 shadow-2xs space-y-3 group"
            >
              {/* Top Row: Icon + Title & Status */}
              <div className="flex items-start gap-3">
                <div
                  className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center ${
                    isVideo
                      ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20'
                      : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20'
                  }`}
                >
                  {isVideo ? <Video className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                    {item.position}
                  </h4>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span>Cấp bậc: <strong className="text-slate-700 dark:text-slate-300">{item.level}</strong></span>
                  </div>
                </div>
              </div>

              {/* Details & Score */}
              <div className="text-xs space-y-1.5 text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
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
                <span className="text-slate-400 dark:text-slate-500">
                  {item.date}
                </span>

                {isCompleted ? (
                  <button
                    type="button"
                    onClick={() => onViewReport?.(item.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-xl bg-brand-50 hover:bg-brand-600 text-brand-700 hover:text-white dark:bg-brand-950/60 dark:hover:bg-brand-600 dark:text-brand-300 dark:hover:text-white transition-all cursor-pointer shadow-2xs active:scale-95"
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>Xem Báo Cáo</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => (onResumeSession ? onResumeSession(item.id) : onViewReport?.(item.id))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white dark:bg-emerald-950/60 dark:hover:bg-emerald-600 dark:text-emerald-300 dark:hover:text-white transition-all cursor-pointer shadow-2xs active:scale-95"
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

      {historyItems.length === 0 && (
        <div className="text-center py-8 text-xs text-slate-400 dark:text-slate-500 space-y-2">
          <History className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600" />
          <p className="font-semibold text-slate-600 dark:text-slate-400">Chưa có lịch sử phỏng vấn.</p>
          <p className="text-[11px]">Hãy hoàn thành buổi phỏng vấn đầu tiên để nhận báo cáo năng lực chuẩn STAR!</p>
        </div>
      )}
    </div>
  );
};
