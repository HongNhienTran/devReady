import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Flame, 
  Layers, 
  HelpCircle, 
  ArrowUpRight, 
  Clock, 
  Trophy,
  Video,
  FileText,
  Award
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { TargetGoalBanner } from '@/components/shared/TargetGoalBanner';
import { ModeSelectorSection } from '@/components/shared/ModeSelectorSection';
import { useAuthStore } from '@/store/authStore';
import { candidateService, CandidateProfile } from '@/services/candidateService';
import { interviewService } from '@/services/interviewService';
import { InterviewSession } from '@/types';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [recentInterviews, setRecentInterviews] = useState<InterviewSession[]>([]);

  useEffect(() => {
    candidateService.getProfile()
      .then((res) => {
        if (res.success && res.data) {
          setProfile(res.data);
        }
      })
      .catch(() => {});

    interviewService.getCandidateInterviewHistory()
      .then((sessions) => {
        if (Array.isArray(sessions)) {
          setRecentInterviews(sessions);
        }
      })
      .catch(() => {});
  }, []);

  const stats = [
    { title: 'Chuỗi Ngày Học (Streak)', value: '5 ngày', icon: Flame, color: 'text-amber-500 dark:text-amber-400', bg: 'bg-amber-500/10' },
    { title: 'Phiên Phỏng Vấn AI', value: `${recentInterviews.length} phiên`, icon: Video, color: 'text-brand-600 dark:text-brand-400', bg: 'bg-brand-500/10' },
    { title: 'Thẻ Flashcard Đã Thuộc', value: '42 thẻ', icon: Layers, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-500/10' },
    { title: 'Bài Quiz Hoàn Thành', value: '8 bài', icon: HelpCircle, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-500/10' },
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Target Goal Banner */}
      <TargetGoalBanner
        positionGoal={profile?.positionGoal || 'BACKEND_DEVELOPER'}
        matchScore={85}
        onGoalChange={() => navigate('/onboarding')}
      />

      {/* Mode Selector Section: Chọn 2 chế độ Phỏng vấn chuyên sâu & Rèn luyện kỹ năng */}
      <ModeSelectorSection />

      {/* Greeting & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            Xin chào, {user?.fullName || 'Lập trình viên'}! 👋
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Theo dõi thống kê hoạt động và điểm số kỹ năng của bạn
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button size="md" onClick={() => navigate('/interview')} leftIcon={<Video className="w-4 h-4" />}>
            Vào phòng phỏng vấn
          </Button>
          <Button variant="outline" size="md" onClick={() => navigate('/resume')} leftIcon={<FileText className="w-4 h-4" />}>
            Tải lên CV
          </Button>
        </div>
      </div>

      {/* Stats Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="p-5 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{stat.title}</p>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{stat.value}</p>
              </div>
              <div className={`w-12 h-12 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                <Icon className="w-6 h-6" />
              </div>
            </Card>
          );
        })}
      </div>

      {/* Quick Access Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Activity */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                Lịch Sử Phỏng Vấn Gần Đây
              </h3>
              <Badge variant="primary">{recentInterviews.length} phiên</Badge>
            </div>
            
            <div className="space-y-3">
              {recentInterviews.length > 0 ? (
                recentInterviews.slice(0, 3).map((session) => (
                  <div
                    key={session.id}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-brand-400 transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold">
                        {session.mode === 'VIDEO_CALL' ? <Video className="w-5 h-5" /> : <Award className="w-5 h-5" />}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                          Phỏng vấn {session.position} ({session.level})
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {session.status === 'COMPLETED'
                            ? `Hoàn thành • Điểm đánh giá: ${session.overallScore ? Math.round(session.overallScore) : 85}/100`
                            : 'Đang thực hiện'}
                        </p>
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        navigate(session.status === 'COMPLETED' ? `/interview/report/${session.id}` : `/interview/room/${session.id}`)
                      }
                      rightIcon={<ArrowUpRight className="w-4 h-4" />}
                    >
                      {session.status === 'COMPLETED' ? 'Xem báo cáo' : 'Tiếp tục'}
                    </Button>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-xs text-slate-400">
                  <p>Bạn chưa thực hiện phiên phỏng vấn nào.</p>
                  <Button size="sm" variant="outline" className="mt-2" onClick={() => navigate('/interview')}>
                    Bắt đầu phỏng vấn ngay
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Right Col: Daily Challenge */}
        <div className="space-y-6">
          <Card className="p-6 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#F59E0B]" />
                Thử Thách Flashcard Hôm Nay
              </h3>
              <Badge variant="warning">Chưa làm</Badge>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Hệ thống đã tổng hợp <strong className="text-slate-900 dark:text-white">5 thuật ngữ Flashcard</strong> theo vị trí mục tiêu của bạn để ôn luyện hôm nay.
            </p>

            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 space-y-1.5">
              <div className="text-xs font-semibold text-amber-700 dark:text-amber-300">Chủ đề: Spring Boot Architecture & Microservices</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Thời gian ước tính: 5 phút</div>
            </div>

            <Button size="md" className="w-full" onClick={() => navigate('/flashcards')}>
              Bắt đầu thử thách ngay
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
};
