import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileCheck2,
  Video,
  Layers,
  Target,
  ArrowRight
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { TargetGoalBanner } from '@/components/shared/TargetGoalBanner';
import { CandidateOverviewSection } from '@/components/dashboard/CandidateOverviewSection';
import { ModeSelectorSection } from '@/components/shared/ModeSelectorSection';
import { useAuthStore } from '@/store/authStore';
import { candidateService, CandidateProfile } from '@/services/candidateService';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [profile, setProfile] = useState<CandidateProfile | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      candidateService.getProfile()
        .then((res) => {
          if (res.success && res.data) {
            setProfile(res.data);
          }
        })
        .catch(() => { });
    }
  }, [isAuthenticated]);

  const features = [
    {
      icon: Video,
      title: 'Phỏng Vấn Giả Lập AI Devie',
      description: 'Trợ lý ảo AI thông minh đặt câu hỏi đào sâu theo ngữ cảnh thực tế, hỗ trợ Voice/Video Call thời gian thực với độ trễ thấp.',
      badge: 'Cốt lõi AI',
      color: 'from-brand-600 to-blue-700',
    },
    {
      icon: FileCheck2,
      title: 'Phân Tích & Chấm Điểm CV Chuẩn ATS',
      description: 'Bóc tách thông tin tự động, phát hiện lỗ hổng kỹ năng, so khớp độ tương thích với vị trí mục tiêu và gợi ý tối ưu vượt qua các bộ lọc tự động.',
      badge: 'Chuẩn ATS',
      color: 'from-brand-500 to-devie-cyan',
    },
    {
      icon: Layers,
      title: 'Rèn Luyện Flashcard & Quizzes',
      description: 'Hệ thống thẻ ghi nhớ thông minh theo thuật toán lặp lại ngắt quãng (Spaced Repetition), bộ câu hỏi trắc nghiệm bấm giờ kèm giải thích cặn kẽ.',
      badge: 'Rèn luyện',
      color: 'from-amber-500 to-amber-600',
    },
    {
      icon: Target,
      title: 'Lộ Trình Cá Nhân Hóa & Đánh Giá',
      description: 'Đánh giá chi tiết điểm kiến thức, phong thái giao tiếp, chuỗi ngày học tập (Streak) và gợi ý câu trả lời mẫu tối ưu từ các chuyên gia tuyển dụng.',
      badge: 'Cá nhân hóa',
      color: 'from-emerald-500 to-teal-600',
    },
  ];

  return (
    <div className="space-y-24 sm:space-y-32 py-8 sm:py-12">
      {/* 
        KHI ĐÃ ĐĂNG NHẬP: 
          1. Hero Banner: TargetGoalBanner
          2. CandidateOverviewSection: Thống kê Streak, Phiên phỏng vấn, Flashcard, Quiz & Lịch sử
          3. ModeSelectorSection: Chọn chế độ học
        KHI CHƯA ĐĂNG NHẬP: 
          1. Hero Banner giới thiệu AI Devie
          2. ModeSelectorSection: Chọn chế độ học
      */}
      {isAuthenticated ? (
        <>
          {/* 1. Hero Target Goal Banner */}
          <section className="max-w-6xl mx-auto px-4">
            <TargetGoalBanner
              positionGoal={profile?.positionGoal}
              careerGoal={profile?.careerGoal}
              matchScore={profile?.positionGoal ? 85 : undefined}
              onGoalChange={() => navigate('/onboarding')}
            />
          </section>

          {/* 2. Candidate Overview Section (Thống kê hoạt động, Streak, Phỏng vấn gần đây, Thử thách) */}
          <section className="max-w-6xl mx-auto px-4">
            <CandidateOverviewSection profile={profile} />
          </section>
        </>
      ) : (
        /* Hero Section dành cho khách vãng lai / chưa đăng nhập (Bố cục 2 nửa dàn trải) */
        <section className="relative w-full py-6 sm:py-12">
          {/* Ambient Organic Gradient Blobs */}
          <div className="absolute -top-12 -left-12 w-96 h-96 bg-amber-200/30 dark:bg-amber-500/10 rounded-full blur-3xl pointer-events-none -z-10" />
          <div className="absolute top-1/3 -right-12 w-[30rem] h-[30rem] bg-blue-200/35 dark:bg-brand-500/10 rounded-full blur-3xl pointer-events-none -z-10" />
          <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-pink-200/25 dark:bg-purple-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">

            {/* Cột trái (6 / 12): Text & Pill CTA */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
                Chinh Phục Mọi Phỏng Vấn IT Cùng <span className="bg-gradient-to-r from-brand-600 via-indigo-600 to-amber-500 bg-clip-text text-transparent">AI Devie</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal max-w-xl mx-auto lg:mx-0">
                Từ tối ưu CV đạt chuẩn ATS, luyện phỏng vấn giả lập giọng nói thời gian thực, đến củng cố kiến thức chuyên sâu với lộ trình may đo riêng cho bạn.
              </p>

              {/* Action Buttons: 2 nút đối xứng thanh lịch */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/register')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full text-base font-bold text-white bg-slate-900 dark:bg-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-all duration-200 shadow-md cursor-pointer group"
                >
                  <span>Bắt đầu miễn phí</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 rounded-full text-base font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all duration-200 cursor-pointer"
                >
                  Đăng nhập
                </button>
              </div>

              {/* Micro Metrics Pill */}
              <div className="pt-4 flex items-center justify-center lg:justify-start gap-6 text-xs text-slate-500 dark:text-slate-400 font-medium">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>AI Real-time Feedback</span>
                </div>
                <span>•</span>
                <div>8+ Vị trí chuyên sâu</div>
                <span>•</span>
                <div>Chuẩn ATS Quốc Tế</div>
              </div>

            </div>

            {/* Cột phải (6 / 12): Ảnh Banner Chiếm Trọn Nửa Phần Phải (Đồng bộ với giao diện khi đăng nhập) */}
            <div className="lg:col-span-6 flex justify-center items-center">
              <div className="relative w-full max-w-xl flex items-center justify-center">
                <img
                  src="/Devie_Home_Banner.png"
                  alt="Devie Home Banner"
                  className="w-full h-auto max-h-[420px] sm:max-h-[480px] object-contain drop-shadow-2xl"
                />
              </div>
            </div>

          </div>
        </section>
      )}

      {/* 
        SECTION CHỌN CHẾ ĐỘ: 
        Dùng ModeSelectorSection chuẩn nhận diện thương hiệu cho cả khi đã đăng nhập và chưa đăng nhập
      */}
      <section className="max-w-6xl mx-auto px-4">
        <ModeSelectorSection />
      </section>

      {/* 
        TÍNH NĂNG NỔI BẬT: 
        Giữ nguyên 4 Feature Cards với tone màu và gradient tương thích
      */}
      <section className="max-w-6xl mx-auto px-4 space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            Bộ Giải Pháp Tuyển Dụng & Đào Tạo Toàn Diện
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Kết hợp trí tuệ nhân tạo thế hệ mới và phương pháp học hiện đại để nâng tầm năng lực ứng viên IT
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card
                key={index}
                className="relative overflow-hidden group hover:shadow-xl transition-all duration-300 border-slate-200 dark:border-slate-800 p-6 sm:p-8"
              >
                <div className="flex items-start justify-between gap-4">
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center text-white shadow-lg shrink-0 group-hover:scale-110 transition-transform`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <Badge variant="neutral" size="sm" className="font-semibold text-xs">
                    {feature.badge}
                  </Badge>
                </div>

                <div className="mt-5 space-y-2">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
};
