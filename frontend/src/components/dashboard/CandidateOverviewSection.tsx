import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Flame,
  Layers,
  HelpCircle,
  Clock,
  Trophy,
  Video,
  FileText,
  Award,
  ArrowUpRight,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { candidateService, CandidateProfile } from '@/services/candidateService';
import { learningProgressService, LearningProgress } from '@/services/learningProgressService';
import { interviewService } from '@/services/interviewService';
import { flashcardService, FlashcardChallengeResponse } from '@/services/flashcardService';
import { InterviewSessionItem } from '@/types';

interface CandidateOverviewSectionProps {
  profile?: CandidateProfile | null;
}

export const CandidateOverviewSection: React.FC<CandidateOverviewSectionProps> = ({ profile: initialProfile }) => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<CandidateProfile | null>(initialProfile || null);
  const [recentInterviews, setRecentInterviews] = useState<InterviewSessionItem[]>([]);
  const [isLoadingInterviews, setIsLoadingInterviews] = useState<boolean>(true);
  const [todayChallenge, setTodayChallenge] = useState<FlashcardChallengeResponse | null>(null);
  const [isLoadingChallenge, setIsLoadingChallenge] = useState<boolean>(true);
  const [learningProgress, setLearningProgress] = useState<LearningProgress | null>(null);

  useEffect(() => {
    // Fetch profile if not provided
    if (!profile) {
      candidateService.getProfile()
        .then((res) => {
          if (res.success && res.data) {
            setProfile(res.data);
          }
        })
        .catch(() => { });
    }
  }, []);

  useEffect(() => {
    if (user?.id) {
      learningProgressService.get(user.id)
        .then(setLearningProgress)
        .catch(() => setLearningProgress(null));
    }
  }, [user?.id]);

  // Lấy lịch sử phỏng vấn thực tế từ Database
  useEffect(() => {
    setIsLoadingInterviews(true);
    interviewService.getCandidateInterviewHistory()
      .then((sessions) => {
        const items: InterviewSessionItem[] = (sessions || []).map((s) => ({
          id: s.id,
          position: s.position,
          level: s.level as any,
          type: s.mode as any,
          score: s.overallScore,
          date: s.createdAt ? new Date(s.createdAt).toLocaleDateString('vi-VN') : '',
          status: s.status as any,
        }));
        setRecentInterviews(items);
      })
      .catch((err) => {
        console.warn('>>> Không thể tải lịch sử phỏng vấn:', err);
      })
      .finally(() => {
        setIsLoadingInterviews(false);
      });
  }, []);

  // Lấy thử thách Flashcard hôm nay thực tế từ Database
  useEffect(() => {
    setIsLoadingChallenge(true);
    flashcardService.getOrCreateTodayChallenge()
      .then((challenge) => {
        if (challenge && challenge.id) {
          setTodayChallenge(challenge);
        }
      })
      .catch((err) => {
        console.warn('>>> Không thể nạp thử thách flashcard hôm nay:', err);
      })
      .finally(() => {
        setIsLoadingChallenge(false);
      });
  }, []);

  // Display Name priority: user.fullName -> profile.fullName -> 'Lập trình viên'
  const candidateName = user?.fullName || 'Lập trình viên';

  // Topic suggestion based on positionGoal
  const getTopicByPosition = (pos?: string) => {
    switch (pos) {
      case 'FRONTEND_DEVELOPER':
        return 'React 19 Hooks, State Management & Virtual DOM';
      case 'BACKEND_DEVELOPER':
        return 'Spring Boot Architecture, Microservices & JPA';
      case 'FULLSTACK_DEVELOPER':
        return 'Fullstack System Design, REST APIs & Next.js';
      case 'MOBILE_DEVELOPER':
        return 'Flutter & React Native Architecture';
      case 'DEVOPS_ENGINEER':
        return 'Docker Containers, Kubernetes & CI/CD Pipelines';
      case 'AI_ENGINEER':
        return 'LLM Prompt Engineering, RAG & Vector DB';
      default:
        return 'Spring Boot Architecture & Microservices';
    }
  };

  const currentTopic = getTopicByPosition(profile?.positionGoal);

  // Dynamic / Real Stats Calculation
  const totalInterviewsCount = learningProgress?.totalInterviews ?? recentInterviews.length;
  const streakDays = learningProgress?.streak ?? 0;
  const masteredFlashcards = learningProgress?.totalFlashcards ?? 0;
  const completedQuizzes = learningProgress?.totalQuizzes ?? 0;

  const stats = [
    {
      title: 'Chuỗi Ngày Học (Streak)',
      value: `${streakDays} ngày`,
      icon: Flame,
      color: 'text-amber-500',
    },
    {
      title: 'Phiên Phỏng Vấn AI',
      value: `${totalInterviewsCount} phiên`,
      icon: Video,
      color: 'text-blue-600',
    },
    {
      title: 'Thẻ Flashcard Đã Thuộc',
      value: `${masteredFlashcards} thẻ`,
      icon: Layers,
      color: 'text-blue-600',
    },
    {
      title: 'Bài Quiz Hoàn Thành',
      value: `${completedQuizzes} bài`,
      icon: HelpCircle,
      color: 'text-emerald-600',
    },
  ];

  return (
    <div className="w-full space-y-6 animate-fadeIn">
      {/* 1. Header: Greeting & Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Xin chào, {candidateName}!
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Theo dõi thống kê hoạt động và điểm số kỹ năng của bạn
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/interview')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-md shadow-brand-600/20 active:scale-95 transition cursor-pointer"
          >
            <Video className="w-4 h-4" />
            <span>Vào phòng phỏng vấn</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/resume')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-750 active:scale-95 transition cursor-pointer shadow-xs"
          >
            <FileText className="w-4 h-4 text-slate-400" />
            <span>Tải lên CV</span>
          </button>
        </div>
      </div>

      {/* 2. 4 Stat Metric Cards (Tối giản, không viền, không nền quanh icon) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200 group"
            >
              <div className="space-y-1">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {stat.title}
                </p>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {stat.value}
                </p>
              </div>
              <div className="flex items-center justify-center shrink-0 pr-1">
                <Icon className={`w-7 h-7 ${stat.color} stroke-[1.8] group-hover:scale-110 transition-transform duration-200`} />
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Lower 2-Column Grid: Recent Interviews & Daily Challenge */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 / 12): Lịch Sử Phỏng Vấn Gần Đây */}
        <div className="lg:col-span-8">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4 h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Clock className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                  <span>Lịch Sử Phỏng Vấn Gần Đây</span>
                </h3>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                  {totalInterviewsCount} phiên
                </span>
              </div>

              <div className="pt-4 space-y-3">
                {isLoadingInterviews ? (
                  <div className="text-center py-8 text-xs text-slate-400">
                    Đang nạp lịch sử phỏng vấn gần đây...
                  </div>
                ) : recentInterviews.length > 0 ? (
                  recentInterviews.slice(0, 3).map((session) => (
                    <div
                      key={session.id}
                      className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 hover:border-brand-400 dark:hover:border-brand-500 transition"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold">
                          {session.type === 'VIDEO_CALL' ? <Video className="w-5 h-5" /> : <Award className="w-5 h-5" />}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            Phỏng vấn {session.position || 'Kỹ thuật'} ({session.level || 'Junior'})
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {session.status === 'COMPLETED'
                              ? `Hoàn thành • Điểm đánh giá: ${session.score ? Math.round(session.score) : 85}/100`
                              : 'Đang thực hiện'}
                            {session.date ? ` • ${session.date}` : ''}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          navigate(session.status === 'COMPLETED' ? `/interview/report/${session.id}` : `/interview/room/${session.id}`)
                        }
                        className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 dark:text-brand-400 hover:text-brand-700 transition"
                      >
                        <span>{session.status === 'COMPLETED' ? 'Xem báo cáo' : 'Tiếp tục'}</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 space-y-3">
                    <p className="text-xs text-slate-400">Bạn chưa thực hiện phiên phỏng vấn nào.</p>
                    <div>
                      <button
                        type="button"
                        onClick={() => navigate('/interview')}
                        className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                      >
                        Bắt đầu phỏng vấn ngay
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (4 / 12): Thử Thách Flashcard Hôm Nay */}
        <div className="lg:col-span-4">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4 h-full flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-start justify-between pb-3 border-b border-slate-100 dark:border-slate-800 gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-start gap-2">
                  <Trophy className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <span>
                    Thử Thách Flashcard <br />
                    Hôm Nay
                  </span>
                </h3>
                {isLoadingChallenge ? (
                  <span className="text-xs text-slate-400">Đang tải...</span>
                ) : todayChallenge?.status === 'COMPLETED' ? (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 shrink-0 whitespace-nowrap">
                    Hoàn thành
                  </span>
                ) : todayChallenge?.status === 'IN_PROGRESS' ? (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 shrink-0 whitespace-nowrap">
                    Đang học
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800 shrink-0 whitespace-nowrap">
                    Chưa làm
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {todayChallenge?.status === 'COMPLETED'
                  ? 'Chúc mừng bạn! Bạn đã hoàn thành các thuật ngữ của thử thách hôm nay và duy trì chuỗi học tập.'
                  : `Hệ thống đã tổng hợp ${todayChallenge?.itemCount || 5} thuật ngữ Flashcard bám sát vị trí mục tiêu để ôn luyện hôm nay.`}
              </p>

              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 space-y-1">
                <div className="text-xs font-bold text-amber-800 dark:text-amber-300">
                  Chủ đề: {todayChallenge?.title || currentTopic}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Số lượng: {todayChallenge?.itemCount || 5} thẻ • Thời gian ước tính: 5 phút
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (todayChallenge?.id) {
                  navigate(`/flashcards/challenge/${todayChallenge.id}`);
                } else {
                  navigate('/flashcards');
                }
              }}
              className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-600/20 active:scale-95 transition cursor-pointer"
            >
              {todayChallenge?.status === 'COMPLETED'
                ? 'Xem lại thử thách'
                : todayChallenge?.status === 'IN_PROGRESS'
                ? 'Tiếp tục thử thách'
                : 'Bắt đầu thử thách ngay'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
