import React from 'react';
import { Users, UserCheck, Video, FileText } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { CandidateItem } from '@/types';

interface CandidateStatCardsProps {
  candidates: CandidateItem[];
  totalElements: number;
}

export const CandidateStatCards: React.FC<CandidateStatCardsProps> = ({
  candidates,
  totalElements,
}) => {
  // Computed statistics
  const activeCount = candidates.filter((c) => c.status === 'ACTIVE').length;
  const lockedCount = candidates.filter((c) => c.status === 'LOCKED').length;
  const activePct = totalElements > 0 ? Math.round((activeCount / (activeCount + lockedCount || 1)) * 100) : 100;

  const withInterviews = candidates.filter((c) => (c.totalInterviews ?? 0) > 0).length;
  const withCvEvaluations = candidates.filter((c) => (c.totalCvEvaluations ?? 0) > 0).length;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total Candidates */}
      <Card className="p-4 bg-white border-slate-200 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Tổng số ứng viên
            </p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">{totalElements}</h3>
          </div>
          <div className="p-3 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100">
            <Users className="w-5 h-5" />
          </div>
        </div>
        <p className="text-[11px] text-slate-400 mt-2">Hồ sơ ứng viên trong toàn hệ thống</p>
      </Card>

      {/* Active vs Locked Rate */}
      <Card className="p-4 bg-white border-slate-200 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Trạng thái hoạt động
            </p>
            <h3 className="text-2xl font-black text-emerald-600 mt-1">
              {activePct}%
              <span className="text-xs font-semibold text-slate-400 ml-1.5">
                ({activeCount} Active / {lockedCount} Locked)
              </span>
            </h3>
          </div>
          <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>
        <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
          <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${activePct}%` }} />
        </div>
      </Card>

      {/* Interview Engagement */}
      <Card className="p-4 bg-white border-slate-200 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Đã tham gia Phỏng vấn AI
            </p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">{withInterviews}</h3>
          </div>
          <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100">
            <Video className="w-5 h-5" />
          </div>
        </div>
        <p className="text-[11px] text-slate-400 mt-2">Ứng viên đã trải nghiệm mock interview</p>
      </Card>

      {/* CV ATS Engagement */}
      <Card className="p-4 bg-white border-slate-200 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Đã phân tích CV ATS
            </p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">{withCvEvaluations}</h3>
          </div>
          <div className="p-3 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100">
            <FileText className="w-5 h-5" />
          </div>
        </div>
        <p className="text-[11px] text-slate-400 mt-2">Ứng viên đã tối ưu hồ sơ xin việc</p>
      </Card>
    </div>
  );
};
