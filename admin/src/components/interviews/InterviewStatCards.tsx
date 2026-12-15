import React from 'react';
import { Card } from '@/components/ui/Card';
import { AdminInterviewSession } from '@/types';

interface InterviewStatCardsProps {
  sessions: AdminInterviewSession[];
  totalElements: number;
}

export const InterviewStatCards: React.FC<InterviewStatCardsProps> = ({
  sessions,
  totalElements,
}) => {
  // Computed statistics
  const completedCount = sessions.filter((s) => s.status === 'COMPLETED').length;
  const completionRate = sessions.length > 0 ? Math.round((completedCount / sessions.length) * 100) : 0;

  const completedWithScore = sessions.filter((s) => s.status === 'COMPLETED' && s.overallScore !== undefined);
  const avgScore = completedWithScore.length > 0
    ? (completedWithScore.reduce((acc, s) => acc + (s.overallScore ?? 0), 0) / completedWithScore.length).toFixed(1)
    : '0.0';

  const videoSessions = sessions.filter((s) => s.interviewType === 'VIDEO').length;
  const textSessions = sessions.filter((s) => s.interviewType !== 'VIDEO').length;
  const videoRate = sessions.length > 0 ? Math.round((videoSessions / sessions.length) * 100) : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total Sessions */}
      <Card className="p-4 min-h-[112px] flex flex-col justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Tổng số phiên phỏng vấn
          </p>
          <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{totalElements}</h3>
        </div>
        <p className="text-[11px] text-slate-400 mt-2">Phiên AI Mock Interview toàn hệ thống</p>
      </Card>

      {/* Completion Rate */}
      <Card className="p-4 min-h-[112px] flex flex-col justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Tỷ lệ hoàn thành
          </p>
          <h3 className="text-2xl font-extrabold text-emerald-600 mt-1">
            {completionRate}%
            <span className="text-xs font-semibold text-slate-400 ml-1.5">
              ({completedCount} Hoàn thành)
            </span>
          </h3>
        </div>
        <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
          <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${completionRate}%` }} />
        </div>
      </Card>

      {/* Average AI Score */}
      <Card className="p-4 min-h-[112px] flex flex-col justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Điểm AI Đánh giá TB
          </p>
          <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
            {avgScore}
            <span className="text-xs font-normal text-slate-400"> / 100</span>
          </h3>
        </div>
        <p className="text-[11px] text-slate-400 mt-2">Dựa trên thang điểm đánh giá toàn diện</p>
      </Card>

      {/* Video vs Text Proportion */}
      <Card className="p-4 min-h-[112px] flex flex-col justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Tỷ lệ Video Mock
          </p>
          <h3 className="text-2xl font-extrabold text-brand-600 mt-1">
            {videoRate}%
            <span className="text-xs font-semibold text-slate-400 ml-1.5">
              ({videoSessions} Video / {textSessions} Text)
            </span>
          </h3>
        </div>
        <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
          <div className="bg-brand-500 h-full rounded-full" style={{ width: `${videoRate}%` }} />
        </div>
      </Card>
    </div>
  );
};
