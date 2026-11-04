import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, Unlock } from 'lucide-react';
import { CandidateDetailItem } from '@/types';

interface CandidateDetailHeaderProps {
  candidate: CandidateDetailItem;
  completionPercentage: number;
  onOpenLockModal: () => void;
}

export const CandidateDetailHeader: React.FC<CandidateDetailHeaderProps> = ({
  candidate,
  completionPercentage,
  onOpenLockModal,
}) => {
  const navigate = useNavigate();
  const isLocked = candidate.status === 'LOCKED';
  const hasSentRecently = Boolean(candidate.reengagementSentAt);

  return (
    <div >
      {/* Main Top Bar Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2">
        {/* Back Button */}
        <button
          type="button"
          onClick={() => navigate('/candidates')}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-200 border border-blue-200 hover:border-blue-300 hover:bg-blue-500 text-xs sm:text-sm font-semibold text-sblack transition shadow-xs group"
        >
          <ArrowLeft className="w-4 h-4 " />
          <span>Quay lại danh sách ứng viên</span>
        </button>

        {/* Action Controls & Status */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Status Badge */}
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border shadow-xs ${isLocked
              ? 'bg-rose-50 text-rose-800 border-rose-300'
              : 'bg-emerald-50 text-emerald-800 border-emerald-300'
              }`}
          >
            {isLocked ? (
              <>
                <span>Đã khóa</span>
              </>
            ) : (
              <>
                <span>Đang hoạt động</span>
              </>
            )}
          </span>


          {/* Toggle Lock / Unlock Button */}
          <button
            type="button"
            onClick={onOpenLockModal}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition shadow-xs cursor-pointer ${isLocked
              ? 'bg-blue-600 hover:bg-blue-700 text-white'
              : 'bg-rose-600 hover:bg-rose-700 text-white'
              }`}
          >
            {isLocked ? (
              <>
                <Unlock className="w-3.5 h-3.5" />
                <span>Mở khóa tài khoản</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5" />
                <span>Khóa tài khoản</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

