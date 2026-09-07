import React from 'react';
import { Filter, Eye, Award, Clock, ChevronLeft, ChevronRight, Video, MessageSquare } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { AdminInterviewSession } from '@/types';

interface InterviewTableProps {
  sessions: AdminInterviewSession[];
  isLoading: boolean;
  onViewDetail: (id: string) => void;
  currentPage: number;
  totalPages: number;
  totalElements: number;
  onPageChange: (page: number) => void;
}

export const InterviewTable: React.FC<InterviewTableProps> = ({
  sessions,
  isLoading,
  onViewDetail,
  currentPage,
  totalPages,
  totalElements,
  onPageChange,
}) => {
  const formatDuration = (seconds?: number) => {
    if (!seconds) return 'N/A';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <Card className="p-0 overflow-hidden bg-white border-slate-200 shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-600">
          <thead className="bg-slate-50 text-[11px] uppercase tracking-wider font-bold text-slate-700 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4">Ứng viên</th>
              <th className="px-6 py-4">Vị trí & Cấp bậc</th>
              <th className="px-6 py-4">Hình thức</th>
              <th className="px-6 py-4">Điểm số AI</th>
              <th className="px-6 py-4">Thời lượng</th>
              <th className="px-6 py-4">Trạng thái</th>
              <th className="px-6 py-4 text-right">Chi tiết</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="py-16 text-center">
                  <span className="w-8 h-8 inline-block border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-slate-400 mt-2">Đang tải danh sách phiên phỏng vấn...</p>
                </td>
              </tr>
            ) : sessions.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-16 text-center">
                  <div className="space-y-2">
                    <Filter className="w-8 h-8 mx-auto text-slate-400" />
                    <p className="text-sm font-medium text-slate-600">Không tìm thấy phiên phỏng vấn nào phù hợp.</p>
                    <p className="text-xs text-slate-400">Thử thay đổi từ khóa tìm kiếm hoặc bỏ lọc trạng thái.</p>
                  </div>
                </td>
              </tr>
            ) : (
              sessions.map((sess) => {
                const initial = sess.candidateName ? sess.candidateName.charAt(0).toUpperCase() : 'U';
                const isCompleted = sess.status === 'COMPLETED';

                return (
                  <tr
                    key={sess.id}
                    className="hover:bg-slate-50/80 transition duration-150 group"
                  >
                    {/* Candidate Info */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 shadow-2xs">
                          {initial}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 group-hover:text-blue-600 transition">
                            {sess.candidateName}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">{sess.candidateEmail}</p>
                        </div>
                      </div>
                    </td>

                    {/* Target Position & Level */}
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-800">{sess.position}</p>
                      <span className="inline-block mt-0.5 px-2 py-0.5 rounded text-[10.5px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                        {sess.targetLevel}
                      </span>
                    </td>

                    {/* Mode */}
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                        {sess.interviewType === 'VIDEO' ? (
                          <>
                            <Video className="w-3.5 h-3.5 text-blue-600" /> Video Mock
                          </>
                        ) : (
                          <>
                            <MessageSquare className="w-3.5 h-3.5 text-slate-500" /> Text Chat
                          </>
                        )}
                      </span>
                    </td>

                    {/* AI Score */}
                    <td className="px-6 py-4">
                      {isCompleted && sess.overallScore !== undefined ? (
                        <div className="flex items-center gap-1.5">
                          <Award className="w-4 h-4 text-amber-500" />
                          <span className="font-extrabold text-sm text-slate-900">
                            {sess.overallScore.toFixed(1)}
                          </span>
                          <span className="text-[11px] text-slate-400">/ 100</span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Chưa có điểm</span>
                      )}
                    </td>

                    {/* Duration */}
                    <td className="px-6 py-4 text-xs font-medium text-slate-600">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {formatDuration(sess.durationSeconds)}
                      </span>
                    </td>

                    {/* Status Badge */}
                    <td className="px-6 py-4">
                      {isCompleted ? (
                        <Badge variant="success">Hoàn thành</Badge>
                      ) : sess.status === 'IN_PROGRESS' ? (
                        <Badge variant="warning">Đang diễn ra</Badge>
                      ) : (
                        <Badge variant="info">Khởi tạo</Badge>
                      )}
                    </td>

                    {/* Action */}
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => onViewDetail(sess.id)}
                        className="p-2 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-slate-100 transition cursor-pointer"
                        title="Xem báo cáo đánh giá & transcript"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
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
            Trang <strong className="text-slate-900">{currentPage + 1}</strong> trên tổng số <strong className="text-slate-900">{totalPages}</strong> trang ({totalElements} phiên)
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
