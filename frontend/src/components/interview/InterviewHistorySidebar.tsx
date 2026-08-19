import React from 'react';
import { History, Video, MessageSquare, Award, ArrowRight } from 'lucide-react';
import { InterviewSessionItem } from '@/types';

interface InterviewHistorySidebarProps {
  historyItems?: InterviewSessionItem[];
  onViewReport?: (sessionId: string) => void;
}

const DEFAULT_MOCK_HISTORY: InterviewSessionItem[] = [
  {
    id: 'session-1',
    position: 'Mobile Developer',
    level: 'INTERN',
    type: 'VIDEO_CALL',
    score: 85,
    date: '01/01/2026',
    status: 'COMPLETED'
  },
  {
    id: 'session-2',
    position: 'Frontend Developer',
    level: 'INTERN',
    type: 'TEXT',
    score: 85,
    date: '01/01/2026',
    status: 'COMPLETED'
  },
  {
    id: 'session-3',
    position: 'Backend Developer',
    level: 'FRESHER',
    type: 'VIDEO_CALL',
    score: 90,
    date: '28/12/2025',
    status: 'COMPLETED'
  }
];

export const InterviewHistorySidebar: React.FC<InterviewHistorySidebarProps> = ({
  historyItems = DEFAULT_MOCK_HISTORY,
  onViewReport
}) => {
  return (
    <div className="rounded-2xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 p-5 space-y-4 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
        <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-base sm:text-lg">
          <History className="w-5 h-5 text-brand-600 dark:text-brand-400" />
          <span>Lịch sử phỏng vấn</span>
        </div>
        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
          {historyItems.length} buổi
        </span>
      </div>

      {/* History Items List */}
      <div className="space-y-3.5 max-h-[600px] overflow-y-auto pr-0.5 custom-scrollbar">
        {historyItems.map((item) => {
          const isVideo = item.type === 'VIDEO_CALL';
          return (
            <div
              key={item.id}
              className="p-4 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 hover:border-brand-400 dark:hover:border-brand-600 transition-all duration-200 shadow-sm space-y-2.5 group"
            >
              {/* Top Row: Icon + Title & Score */}
              <div className="flex items-start gap-3">
                <div
                  className={`w-9 h-9 rounded-lg shrink-0 flex items-center justify-center ${
                    isVideo
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60'
                      : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/60'
                  }`}
                >
                  {isVideo ? <Video className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                    {item.position}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Cấp bậc: <span className="font-medium text-slate-700 dark:text-slate-300">{item.level}</span>
                  </p>
                </div>
              </div>

              {/* Details & Score */}
              <div className="text-xs space-y-1 text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg">
                <div className="flex items-center justify-between">
                  <span>Hình thức:</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {isVideo ? 'Video call' : 'Nhắn tin'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Đánh giá:</span>
                  <span className="font-bold text-brand-600 dark:text-brand-400 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" />
                    {item.score || 0}/100
                  </span>
                </div>
              </div>

              {/* Bottom Footer: Date + Action */}
              <div className="flex items-center justify-between pt-1 text-xs">
                <span className="text-slate-400 dark:text-slate-500">
                  Ngày: {item.date}
                </span>

                <button
                  type="button"
                  onClick={() => onViewReport?.(item.id)}
                  className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-lg bg-slate-200 hover:bg-brand-600 hover:text-white dark:bg-slate-800 dark:hover:bg-brand-600 dark:text-slate-200 text-slate-700 transition-all duration-200 shadow-2xs active:scale-95"
                >
                  <span>Xem lại</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {historyItems.length === 0 && (
        <div className="text-center py-8 text-xs text-slate-400 dark:text-slate-500 space-y-1">
          <History className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
          <p>Chưa có lịch sử phỏng vấn.</p>
          <p>Hãy hoàn thành buổi đầu tiên để nhận báo cáo năng lực!</p>
        </div>
      )}
    </div>
  );
};
