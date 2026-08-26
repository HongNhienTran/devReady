import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  FileCheck2,
  Video,
  Layers,
  Target,
  ArrowRight,
  Shield,
  Cpu,
  Zap,
  CheckCircle2
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { TargetGoalBanner } from '@/components/shared/TargetGoalBanner';
import { ModeSelectorSection } from '@/components/shared/ModeSelectorSection';
import { useAuthStore } from '@/store/authStore';
import { candidateService, CandidateProfile } from '@/services/candidateService';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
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
        KHI ĐÃ ĐĂNG NHẬP: Hiển thị TargetGoalBanner làm Banner chính của Home
        KHI CHƯA ĐĂNG NHẬP: Hiển thị Hero giới thiệu AI Devie
      */}
      {isAuthenticated ? (
        <section className="max-w-6xl mx-auto px-4 space-y-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Chào mừng trở lại, {user?.fullName || 'Lập trình viên'}! 👋
            </h1>
          </div>

          <TargetGoalBanner
            positionGoal={profile?.positionGoal}
            careerGoal={profile?.careerGoal}
            matchScore={profile?.positionGoal ? 85 : undefined}
            onGoalChange={() => navigate('/onboarding')}
          />
        </section>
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
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 dark:bg-slate-800/90 border border-amber-200/80 dark:border-slate-700 text-xs font-semibold text-amber-700 dark:text-amber-300 shadow-sm backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                <span>Nền Tảng AI Luyện Phỏng Vấn CNTT Cá Nhân Hóa</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
                Chinh Phục Mọi Phỏng Vấn IT Cùng <span className="bg-gradient-to-r from-brand-600 via-indigo-600 to-amber-500 bg-clip-text text-transparent">AI Devie</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal max-w-xl mx-auto lg:mx-0">
                Từ tối ưu CV đạt chuẩn ATS, luyện phỏng vấn giả lập giọng nói thời gian thực, đến củng cố kiến thức chuyên sâu với lộ trình may đo riêng cho bạn.
              </p>

              {/* Action Buttons with Warm Amber Pill Button */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/register')}
                  className="inline-flex items-center justify-center gap-2 px-8 py-3.5 text-base font-bold rounded-full bg-[#FBBF24] hover:bg-[#F59E0B] text-slate-950 active:scale-95 transition-all duration-200 shadow-xl shadow-amber-400/25 hover:shadow-amber-400/40 cursor-pointer"
                >
                  <span>Bắt đầu luyện tập miễn phí</span>
                  <ArrowRight className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="inline-flex items-center justify-center px-7 py-3.5 text-base font-semibold rounded-full border border-slate-300 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 active:scale-95 transition-all duration-200 shadow-sm cursor-pointer backdrop-blur-sm"
                >
                  Đăng nhập tài khoản
                </button>
              </div>

              {/* Feature Points */}
              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-slate-600 dark:text-slate-400 font-medium">
                <span className="flex items-center gap-1.5 bg-white/80 dark:bg-slate-900/80 px-3.5 py-1.5 rounded-full border border-slate-200/80 dark:border-slate-800/80 shadow-2xs backdrop-blur-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Chuẩn ATS Scoring
                </span>
                <span className="flex items-center gap-1.5 bg-white/80 dark:bg-slate-900/80 px-3.5 py-1.5 rounded-full border border-slate-200/80 dark:border-slate-800/80 shadow-2xs backdrop-blur-xs">
                  <CheckCircle2 className="w-4 h-4 text-brand-500" />
                  Mô phỏng phỏng vấn thực tế
                </span>
                <span className="flex items-center gap-1.5 bg-white/80 dark:bg-slate-900/80 px-3.5 py-1.5 rounded-full border border-slate-200/80 dark:border-slate-800/80 shadow-2xs backdrop-blur-xs">
                  <CheckCircle2 className="w-4 h-4 text-amber-500" />
                  Miễn phí cho ứng viên IT
                </span>
              </div>
            </div>

            {/* Cột phải (6 / 12): Ảnh Banner Chiếm Trọn Nửa Phần Phải (Không hiệu ứng chuyển động) */}
            <div className="lg:col-span-6 flex justify-center items-center">
              <div className="relative w-full max-w-xl flex items-center justify-center">
                <img
                  src="/Devie_Home_Banner.png"
                  alt="AI Devie Mascot Banner"
                  className="w-full h-auto max-h-[460px] sm:max-h-[520px] object-contain drop-shadow-2xl"
                />
              </div>
            </div>

          </div>
        </section>
      )}

      {/* Mode Selector Section (Chọn 2 chế độ: Phỏng vấn chuyên sâu & Rèn luyện kỹ năng) */}
      <section className="max-w-6xl mx-auto px-4">
        <ModeSelectorSection />
      </section>

      {/* Feature Grid (Inspired by Service Cards in reference) */}
      <section className="max-w-6xl mx-auto px-4 space-y-12">
        <div className="text-center space-y-3">
          <div className="flex items-center justify-center gap-1.5 text-amber-500 text-xs font-bold tracking-widest uppercase">
            <span>• • • • •</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Bộ Giải Pháp Toàn Diện Cho Lập Trình Viên
          </h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
            Quy trình chuẩn hóa giúp bạn tự tin vượt qua mọi vòng đánh giá kỹ thuật và phỏng vấn văn hóa doanh nghiệp.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {features.map((feat, index) => {
            const Icon = feat.icon;
            return (
              <Card key={index} hoverEffect className="relative flex flex-col justify-between group p-8 sm:p-10 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${feat.color} flex items-center justify-center text-white shadow-lg shadow-brand-500/10`}>
                      <Icon className="w-7 h-7" />
                    </div>
                    <Badge variant="primary">{feat.badge}</Badge>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                    {feat.title}
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed font-normal">
                    {feat.description}
                  </p>
                </div>
                <div className="pt-6 border-t border-slate-100 dark:border-slate-800/80 mt-4">
                  <span className="text-xs font-bold text-brand-600 dark:text-brand-400 inline-flex items-center gap-1.5 group-hover:translate-x-1.5 transition-transform">
                    Khám phá tính năng <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Call to Action Section (phong cách ấm áp bottom banner) */}
      {!isAuthenticated && (
        <section className="max-w-6xl mx-auto px-4">
          <div className="relative overflow-hidden rounded-3xl p-10 sm:p-16 bg-gradient-to-r from-amber-500 via-brand-600 to-indigo-700 text-white text-center space-y-6 shadow-2xl shadow-brand-600/20">
            <div className="max-w-2xl mx-auto space-y-4">
              <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight">
                Sẵn Sàng Chinh Phục Mức Thu Nhập Mơ Ước?
              </h2>
              <p className="text-amber-100 text-sm sm:text-base leading-relaxed">
                Tạo tài khoản ngay hôm nay để nhận đánh giá hồ sơ miễn phí và bắt đầu buổi phỏng vấn thử cùng AI Devie.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/register')}
                  className="inline-flex items-center justify-center px-9 py-4 text-base font-bold rounded-full bg-white text-slate-950 hover:bg-slate-100 active:scale-95 transition-all duration-200 shadow-xl shadow-black/20 cursor-pointer"
                >
                  Khởi tạo hồ sơ & Luyện tập ngay
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

