import React from 'react';
import { User, Lock, Unlock, Mail, Eye } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { AdminPagination } from '@/components/ui/AdminPagination';
import { Candidate } from '@/types/candidateManagement';

interface CandidateTableProps {
  candidates: Candidate[];
  onToggleLock?: (id: string) => void;
  onRequestLock?: (candidate: Candidate) => void;
  onRequestUnlock?: (candidate: Candidate) => void;
  onUnlock?: (candidate: Candidate) => void;
  onSendReengage: (candidate: Candidate) => void;
  onViewCandidateDetail?: (id: string) => void;
  currentPage?: number;
  totalPages?: number;
  totalElements?: number;
  onPageChange?: (page: number) => void;
}

export const CandidateTable: React.FC<CandidateTableProps> = ({
  candidates,
  onToggleLock,
  onRequestLock,
  onRequestUnlock,
  onUnlock,
  onSendReengage,
  onViewCandidateDetail,
  currentPage = 0,
  totalPages = 1,
  totalElements,
  onPageChange,
}) => {
  if (candidates.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/90 p-12 text-center text-slate-400 text-xs shadow-2xs">
        Không tìm thấy ứng viên nào phù hợp với bộ lọc hiện tại.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/70 text-xs font-bold uppercase tracking-wider text-slate-500">
              <th className="py-3.5 px-5">Ứng viên</th>
              <th className="py-3.5 px-4">Vị trí mục tiêu</th>
              <th className="py-3.5 px-4">Phỏng vấn</th>
              <th className="py-3.5 px-4">Phân tích CV</th>
              <th className="py-3.5 px-4">Trạng thái</th>
              <th className="py-3.5 px-5 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {candidates.map((cand) => {
              const isInactiveOver7d =
                cand.interviewsCount === 0 &&
                cand.cvAtsCount === 0 &&
                cand.daysSinceSignup > 7;

              return (
                <tr
                  key={cand.id}
                  className="hover:bg-slate-50/80 transition-colors group"
                >
                  {/* Cột 1: Ứng viên */}
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200/80 flex items-center justify-center font-bold text-xs text-slate-700 shrink-0">
                        {cand.initials || <User className="w-4 h-4 text-slate-400" />}
                      </div>
                      <div className="min-w-0">
                        <div
                          onClick={() => onViewCandidateDetail?.(cand.id)}
                          className="font-bold text-slate-900 truncate hover:text-blue-600 transition-colors cursor-pointer"
                        >
                          {cand.name}
                        </div>
                        <div className="text-slate-400 text-[11px] truncate">
                          {cand.email} {cand.phone ? `· ${cand.phone}` : ''}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Cột 2: Vị trí mục tiêu */}
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-semibold text-[11.5px] border border-slate-200/60 inline-block">
                      {cand.targetPositionLabel}
                    </span>
                  </td>

                  {/* Cột 3: Hoạt động */}
                  <td className="py-3.5 px-4">
                    <div className="text-slate-800 font-semibold">
                      {cand.interviewsCount} lượt
                    </div>
                  </td>

                  {/* Cột 4: Tương tác gần nhất */}
                  <td className="py-3.5 px-4">
                    <div className="text-slate-700 font-medium">
                      {cand.cvAtsCount} lượt
                    </div>
                  </td>

                  {/* Cột 5: Trạng thái tài khoản */}
                  <td className="py-3.5 px-4">
                    {cand.accountStatus === 'active' ? (
                      <Badge variant="success" className="font-bold">
                        Hoạt động
                      </Badge>
                    ) : (
                      <Badge variant="danger" className="font-bold">
                        Đã khóa
                      </Badge>
                    )}
                  </td>

                  {/* Cột 6: Thao tác */}
                  <td className="py-3.5 px-5 text-right space-x-1.5 whitespace-nowrap">
                    {/* Gửi kích cầu nếu ứng viên chưa hoạt động quá 7 ngày */}
                    {isInactiveOver7d && (
                      <button
                        type="button"
                        title="Gửi email giới thiệu đến ứng viên này"
                        onClick={() => onSendReengage(cand)}
                        className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition-colors cursor-pointer shadow-2xs inline-flex items-center gap-1 border ${cand.reengagementSentAt
                          ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
                          : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                          }`}
                      >
                        <Mail className="w-3 h-3" />
                      </button>
                    )}

                    {/* Khóa / Mở khóa tài khoản */}
                    <button
                      type="button"
                      onClick={() => {
                        if (cand.accountStatus === 'active') {
                          if (onRequestLock) onRequestLock(cand);
                          else onToggleLock?.(cand.id);
                        } else {
                          if (onRequestUnlock) onRequestUnlock(cand);
                          else if (onUnlock) onUnlock(cand);
                          else onToggleLock?.(cand.id);
                        }
                      }}
                      className={`px-2.5 py-1 rounded-lg border font-bold text-[11px] transition-colors cursor-pointer shadow-2xs inline-flex items-center gap-1 ${cand.accountStatus === 'active'
                        ? 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
                        : 'border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                        }`}
                    >
                      {cand.accountStatus === 'active' ? (
                        <>
                          <Lock className="w-3 h-3 text-slate-500" />
                        </>
                      ) : (
                        <>
                          <Unlock className="w-3 h-3 text-emerald-600" />
                        </>
                      )}
                    </button>

                    {/* Xem chi tiết */}
                    {onViewCandidateDetail && (
                      <button
                        type="button"
                        onClick={() => onViewCandidateDetail(cand.id)}
                        title="Xem chi tiết hồ sơ ứng viên"
                        className="p-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer shadow-2xs inline-flex items-center"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {onPageChange && (
        <AdminPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalElements={totalElements ?? candidates.length}
          itemLabel="ứng viên"
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
};
