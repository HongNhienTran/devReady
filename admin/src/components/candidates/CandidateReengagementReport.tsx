import React from 'react';
import { Card } from '@/components/ui/Card';
import { Candidate } from '@/types/candidateManagement';
import { Mail } from 'lucide-react';

interface CandidateReengagementReportProps {
  inactiveCandidates: Candidate[];
  onSendSingle: (candidate: Candidate) => void;
  onSendAll: () => void;
  onViewList: () => void;
}

export const CandidateReengagementReport: React.FC<CandidateReengagementReportProps> = ({
  inactiveCandidates,
  onSendSingle,
  onSendAll,
  onViewList,
}) => {
  // Lọc riêng các ứng viên chưa được gửi email kích cầu (loại trừ người đã được gửi)
  const pendingCandidates = inactiveCandidates.filter((c) => !c.reengagementSentAt);

  return (
    <Card className="lg:col-span-5 p-5 bg-white border-2 border-slate-400/90 rounded-2xl shadow-2xs flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-slate-300">
          <div>
            <h2 className="text-sm font-bold text-slate-900 tracking-tight">
              Tài khoản chưa kích hoạt &gt; 7 ngày
            </h2>
          </div>
          <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200/80">
            {inactiveCandidates.length} hồ sơ
          </span>
        </div>

        {/* Inactive Candidates List */}
        <div className="mt-3 divide-y divide-slate-100 max-h-64 overflow-y-auto">
          {inactiveCandidates.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              Không có ứng viên nào chưa kích hoạt quá 7 ngày.
            </div>
          ) : (
            inactiveCandidates.map((cand) => (
              <div
                key={cand.id}
                className="py-2.5 flex items-center justify-between gap-2 text-xs"
              >
                <div>
                  <div className="font-bold text-slate-900">{cand.name}</div>
                  <div className="text-slate-400 text-[11px]">
                    {cand.email} · Tạo {cand.daysSinceSignup} ngày trước
                  </div>
                </div>

                {cand.reengagementSentAt ? (
                  <span className="px-2 py-1 rounded-md bg-emerald-50 text-emerald-700 font-bold text-[11px] shrink-0 border border-emerald-200/70">
                    {cand.reengagementSentAt}
                  </span>
                ) : (
                  <button
                    type="button"
                    title="Gửi email giới thiệu đến ứng viên này"
                    onClick={() => onSendSingle(cand)}
                    className="px-2.5 py-1 rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold text-[11px] shrink-0 cursor-pointer transition-colors shadow-2xs"
                  >
                    <Mail className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Footer Controls */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onViewList}
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 hover:underline cursor-pointer"
        >
          Thao tác trên danh sách →
        </button>
        <button
          type="button"
          onClick={onSendAll}
          disabled={pendingCandidates.length === 0}
          className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer shadow-2xs disabled:opacity-50"
        >
          {pendingCandidates.length === 0
            ? 'Đã gửi tất cả'
            : `Gửi tất cả (${pendingCandidates.length})`}
        </button>
      </div>
    </Card>
  );
};

