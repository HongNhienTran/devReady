import React, { useState, useEffect, useCallback } from 'react';
import {
  Video,
  Search,
  Filter,
  Eye,
  Award,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  MessageSquare,
  Clock,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { adminInterviewService } from '@/services/adminInterviewService';
import { AdminInterviewSession } from '@/types';
import { useNavigate } from 'react-router-dom';

export const InterviewsPage: React.FC = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<AdminInterviewSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Pagination
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  const loadSessions = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminInterviewService.getInterviewSessions({
        page: currentPage,
        size: pageSize,
        search: searchQuery.trim() || undefined,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
      });

      if (res.data) {
        const list = res.data.content || res.data.items || [];
        setSessions(list);
        setTotalElements(res.data.totalElements ?? list.length);
        setTotalPages(res.data.totalPages ?? 1);
      }
    } catch (e) {
      console.error('Failed to load interview sessions:', e);
      setSessions([]);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, pageSize, searchQuery, statusFilter]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const formatDuration = (seconds?: number) => {
    if (!seconds) return 'N/A';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Giám sát Phiên Phỏng vấn AI
            </h1>
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-500/15 text-purple-400 border border-purple-500/30">
              {totalElements} PHIÊN
            </span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Theo dõi tất cả buổi mock interview 1:1, bản ghi lời nói và thang điểm AI Devie chấm
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => loadSessions()}
          leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
        >
          Làm mới
        </Button>
      </div>

      {/* Filter & Search */}
      <Card className="p-4 bg-slate-900/40 border-slate-800">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-8">
            <Input
              placeholder="Tìm kiếm theo tên ứng viên, email, vị trí..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(0);
              }}
              leftIcon={<Search className="w-4 h-4 text-slate-400" />}
            />
          </div>

          <div className="md:col-span-4">
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(0);
                }}
                aria-label="Lọc theo trạng thái phỏng vấn"
                className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition cursor-pointer"
              >
                <option value="ALL">Tất cả trạng thái</option>
                <option value="COMPLETED">Đã hoàn thành (Completed)</option>
                <option value="IN_PROGRESS">Đang phỏng vấn (In Progress)</option>
                <option value="CREATED">Khởi tạo (Created)</option>
              </select>
            </div>
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card className="p-0 overflow-hidden bg-slate-900/60 border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-400">
            <thead className="bg-slate-800/60 text-[11px] uppercase tracking-wider font-bold text-slate-300 border-b border-slate-800">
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
            <tbody className="divide-y divide-slate-800/60">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <span className="w-8 h-8 inline-block border-3 border-purple-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-xs text-slate-400 mt-2">Đang tải danh sách phiên phỏng vấn...</p>
                  </td>
                </tr>
              ) : sessions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <div className="space-y-2">
                      <Filter className="w-8 h-8 mx-auto text-slate-600" />
                      <p className="text-sm font-medium text-slate-400">Không tìm thấy phiên phỏng vấn nào phù hợp.</p>
                      <p className="text-xs text-slate-500">Thử thay đổi từ khóa tìm kiếm hoặc bỏ lọc trạng thái.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                sessions.map((session) => {
                  const isCompleted = session.status === 'COMPLETED';
                  const score = session.overallScore;

                  return (
                    <tr
                      key={session.id}
                      className="hover:bg-slate-800/40 transition duration-150 group"
                    >
                      {/* Candidate */}
                      <td className="px-6 py-4">
                        <p className="font-bold text-slate-100 group-hover:text-purple-400 transition">
                          {session.candidateName || 'Ứng viên'}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">{session.candidateEmail}</p>
                      </td>

                      {/* Position */}
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-200">{session.position}</p>
                        <span className="inline-block px-1.5 py-0.5 mt-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700">
                          {session.targetLevel || 'INTERN'}
                        </span>
                      </td>

                      {/* Format */}
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-400">
                          {session.interviewType === 'VIDEO_CALL' ? (
                            <>
                              <Video className="w-3.5 h-3.5" /> Video Call AI
                            </>
                          ) : (
                            <>
                              <MessageSquare className="w-3.5 h-3.5" /> Text Chat AI
                            </>
                          )}
                        </span>
                      </td>

                      {/* Score */}
                      <td className="px-6 py-4">
                        {score !== undefined && score !== null ? (
                          <span
                            className={`inline-flex items-center gap-1 font-bold text-sm ${
                              score >= 70
                                ? 'text-emerald-400'
                                : score >= 50
                                ? 'text-amber-400'
                                : 'text-rose-400'
                            }`}
                          >
                            <Award className="w-4 h-4" />
                            {Math.round(score)} / 100
                          </span>
                        ) : (
                          <span className="text-xs text-slate-500">Đang cập nhật</span>
                        )}
                      </td>

                      {/* Duration */}
                      <td className="px-6 py-4 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-500" />
                          {formatDuration(session.durationSeconds)}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        {isCompleted ? (
                          <Badge variant="success">Hoàn thành</Badge>
                        ) : session.status === 'IN_PROGRESS' ? (
                          <Badge variant="warning">Đang diễn ra</Badge>
                        ) : (
                          <Badge variant="neutral">{session.status}</Badge>
                        )}
                      </td>

                      {/* Detail Button */}
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => navigate(`/interviews/${session.id}`)}
                          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
                          title="Xem transcript & đánh giá AI"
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
          <div className="p-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>
              Trang <strong>{currentPage + 1}</strong> trên <strong>{totalPages}</strong> trang ({totalElements} phiên)
            </span>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={currentPage === 0 || isLoading}
                onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                leftIcon={<ChevronLeft className="w-3.5 h-3.5" />}
              >
                Trước
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={currentPage >= totalPages - 1 || isLoading}
                onClick={() => setCurrentPage((p) => p + 1)}
                rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
              >
                Tiếp theo
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};
