import React, { useState, useEffect } from 'react';
import {
  Video,
  Search,
  Filter,
  Eye,
  Award,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { adminInterviewService } from '@/services/adminInterviewService';
import { AdminInterviewSession } from '@/types';
import { useNavigate } from 'react-router-dom';

export const InterviewsPage: React.FC = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<AdminInterviewSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  useEffect(() => {
    loadSessions();
  }, [statusFilter]);

  const loadSessions = async () => {
    setIsLoading(true);
    try {
      const res = await adminInterviewService.getInterviewSessions({
        status: statusFilter === 'ALL' ? undefined : statusFilter,
      });
      if (res.data?.items) {
        setSessions(res.data.items);
      }
    } catch (e) {
      // Mockup sessions
      setSessions([
        {
          id: 'int-1',
          candidateId: 'c1',
          candidateName: 'Hoàng Văn An',
          candidateEmail: 'an.hoang@gmail.com',
          position: 'Backend Developer',
          targetLevel: 'Junior',
          interviewType: 'VIDEO_CALL',
          status: 'COMPLETED',
          totalQuestions: 5,
          answeredQuestions: 5,
          overallScore: 88,
          durationSeconds: 1240,
          aiFeedbackSummary: 'Khả năng trả lời kiến trúc Spring Boot rất tốt, phản xạ nhanh.',
          createdAt: '2026-08-26T15:30:00Z',
          updatedAt: '2026-08-26T15:51:00Z',
        },
        {
          id: 'int-2',
          candidateId: 'c2',
          candidateName: 'Trần Thùy Linh',
          candidateEmail: 'linh.tran@gmail.com',
          position: 'Frontend Developer',
          targetLevel: 'Fresher',
          interviewType: 'VIDEO_CALL',
          status: 'COMPLETED',
          totalQuestions: 5,
          answeredQuestions: 5,
          overallScore: 92,
          durationSeconds: 1100,
          aiFeedbackSummary: 'Nắm vững React Lifecycle, Hooks, State Management.',
          createdAt: '2026-08-25T10:00:00Z',
          updatedAt: '2026-08-25T10:18:00Z',
        },
        {
          id: 'int-3',
          candidateId: 'c3',
          candidateName: 'Nguyễn Minh Đức',
          candidateEmail: 'duc.nguyen@gmail.com',
          position: 'AI Engineer',
          targetLevel: 'Junior',
          interviewType: 'TEXT_CHAT',
          status: 'IN_PROGRESS',
          totalQuestions: 5,
          answeredQuestions: 2,
          durationSeconds: 420,
          createdAt: '2026-08-27T08:00:00Z',
          updatedAt: '2026-08-27T08:07:00Z',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredSessions = sessions.filter((s) => {
    return (
      s.candidateName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.candidateEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.position.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Giám sát Phiên Phỏng vấn AI
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Theo dõi tất cả buổi phỏng vấn 1:1 cùng AI Devie và kết quả đánh giá năng lực
          </p>
        </div>

        <Badge variant="primary">{filteredSessions.length} phiên</Badge>
      </div>

      {/* Filter & Search */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="w-full sm:max-w-md">
            <Input
              placeholder="Tìm theo tên ứng viên, email, vị trí..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-11 px-3.5 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition cursor-pointer shadow-2xs"
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="COMPLETED">Đã hoàn thành (Completed)</option>
              <option value="IN_PROGRESS">Đang phỏng vấn (In Progress)</option>
              <option value="CREATED">Mới tạo (Created)</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-100/75 dark:bg-slate-800/60 text-xs uppercase font-bold text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4">Ứng viên</th>
                <th className="px-6 py-4">Vị trí & Cấp bậc</th>
                <th className="px-6 py-4">Hình thức</th>
                <th className="px-6 py-4">Điểm số AI</th>
                <th className="px-6 py-4">Trạng thái</th>
                <th className="px-6 py-4 text-right">Chi tiết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <span className="w-8 h-8 inline-block border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
                  </td>
                </tr>
              ) : (
                filteredSessions.map((session) => (
                <tr key={session.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-900 dark:text-white">{session.candidateName}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{session.candidateEmail}</p>
                  </td>

                  <td className="px-6 py-4">
                    <p className="font-semibold text-slate-800 dark:text-slate-200">{session.position}</p>
                    <p className="text-xs text-slate-400">{session.targetLevel}</p>
                  </td>

                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 dark:text-brand-400">
                      <Video className="w-3.5 h-3.5" />
                      {session.interviewType === 'VIDEO_CALL' ? 'Video Call AI' : 'Text Chat AI'}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    {session.overallScore !== undefined ? (
                      <span className="inline-flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400">
                        <Award className="w-4 h-4" />
                        {session.overallScore}/100
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">Chưa có điểm</span>
                    )}
                  </td>

                  <td className="px-6 py-4">
                    {session.status === 'COMPLETED' ? (
                      <Badge variant="success">Hoàn thành</Badge>
                    ) : session.status === 'IN_PROGRESS' ? (
                      <Badge variant="warning">Đang diễn ra</Badge>
                    ) : (
                      <Badge variant="neutral">{session.status}</Badge>
                    )}
                  </td>

                  <td className="px-6 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => navigate(`/interviews/${session.id}`)}
                      className="p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      title="Xem transcript & đánh giá"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
