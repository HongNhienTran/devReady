import React from 'react';
import { Filter, Eye, Briefcase, Mail, Lock, Unlock, Phone, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CandidateItem } from '@/types';

interface CandidateTableProps {
  candidates: CandidateItem[];
  isLoading: boolean;
  onViewCandidate: (id: string) => void;
  onToggleStatusClick: (candidate: CandidateItem) => void;
  currentPage: number;
  totalPages: number;
  totalElements: number;
  onPageChange: (page: number) => void;
}

export const CandidateTable: React.FC<CandidateTableProps> = ({
  candidates,
  isLoading,
  onViewCandidate,
  onToggleStatusClick,
  currentPage,
  totalPages,
  totalElements,
  onPageChange,
}) => {
  return (
    <Card className="p-0 overflow-hidden bg-white border-slate-200 shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-600">
          <thead className="bg-slate-50 text-[11px] uppercase tracking-wider font-bold text-slate-700 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4">Ứng viên</th>
              <th className="px-6 py-4">Vị trí mục tiêu</th>
              <th className="px-6 py-4">Hoạt động</th>
              <th className="px-6 py-4">Trạng thái</th>
              <th className="px-6 py-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="py-16 text-center">
                  <span className="w-8 h-8 inline-block border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-slate-400 mt-2">Đang tải dữ liệu ứng viên từ máy chủ...</p>
                </td>
              </tr>
            ) : candidates.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-16 text-center">
                  <div className="space-y-2">
                    <Filter className="w-8 h-8 mx-auto text-slate-400" />
                    <p className="text-sm font-medium text-slate-600">Không tìm thấy ứng viên nào phù hợp.</p>
                    <p className="text-xs text-slate-400">Thử xóa bộ lọc hoặc tìm kiếm bằng từ khóa khác.</p>
                  </div>
                </td>
              </tr>
            ) : (
              candidates.map((cand) => {
                const initial = cand.fullName ? cand.fullName.charAt(0).toUpperCase() : 'U';
                const isLocked = cand.status === 'LOCKED';

                return (
                  <tr
                    key={cand.id}
                    className="hover:bg-slate-50/80 transition duration-150 group"
                  >
                    {/* Candidate Profile */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 shadow-2xs">
                          {initial}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 group-hover:text-blue-600 transition">
                            {cand.fullName || 'Chưa cập nhật tên'}
                          </p>
                          <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                            <Mail className="w-3 h-3 text-slate-400" /> {cand.email}
                          </p>
                          {cand.phone && (
                            <p className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                              <Phone className="w-3 h-3" /> {cand.phone}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Position & Education */}
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                        <Briefcase className="w-3.5 h-3.5 text-blue-600" />
                        {cand.positionGoal || cand.careerGoal || 'Chưa thiết lập mục tiêu'}
                      </span>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {cand.education || 'Chưa cập nhật học vấn'}
                      </p>
                    </td>

                    {/* Activity Stats */}
                    <td className="px-6 py-4">
                      <div className="space-y-1 text-xs">
                        <span className="font-medium text-purple-700 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-purple-600" />
                          {cand.totalInterviews} phiên phỏng vấn
                        </span>
                        <span className="font-medium text-sky-700 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-sky-600" />
                          {cand.totalCvEvaluations} lượt chấm CV ATS
                        </span>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      {isLocked ? (
                        <Badge variant="danger">Đã bị khóa</Badge>
                      ) : (
                        <Badge variant="success">Hoạt động</Badge>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onViewCandidate(cand.id)}
                          className="p-2 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-slate-100 transition cursor-pointer"
                          title="Xem chi tiết hồ sơ & lịch sử"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleStatusClick(cand)}
                          className={`p-2 rounded-xl transition cursor-pointer ${
                            isLocked
                              ? 'text-emerald-600 hover:bg-emerald-50'
                              : 'text-rose-600 hover:bg-rose-50'
                          }`}
                          title={isLocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
                        >
                          {isLocked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="p-3.5 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>
            Trang <strong className="text-slate-900">{currentPage + 1}</strong> trên tổng số <strong className="text-slate-900">{totalPages}</strong> trang ({totalElements} ứng viên)
          </span>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage === 0 || isLoading}
              onClick={() => onPageChange(Math.max(0, currentPage - 1))}
              leftIcon={<ChevronLeft className="w-3.5 h-3.5" />}
              className="h-8 text-xs border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
            >
              Trước
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage >= totalPages - 1 || isLoading}
              onClick={() => onPageChange(currentPage + 1)}
              rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
              className="h-8 text-xs border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
            >
              Tiếp theo
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
};
