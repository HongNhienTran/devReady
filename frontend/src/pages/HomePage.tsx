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
import { Button } from '@/components/ui/Button';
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
        .catch(() => {});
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
    <div className="space-y-16 py-6">
      {/* 
        KHI ĐÃ ĐĂNG NHẬP: Hiển thị TargetGoalBanner làm Banner chính của Home
        KHI CHƯA ĐĂNG NHẬP: Hiển thị Hero giới thiệu AI Devie
      */}
      {isAuthenticated ? (
        <section className="max-w-6xl mx-auto px-4 space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Chào mừng trở lại, {user?.fullName || 'Lập trình viên'}! 👋
            </h1>
            <Button size="sm" onClick={() => navigate('/interview')} leftIcon={<Video className="w-4 h-4" />}>
              Vào phòng phỏng vấn
            </Button>
          </div>

          <TargetGoalBanner
            positionGoal={profile?.positionGoal || 'MOBILE_DEVELOPER'}
            careerGoal={profile?.careerGoal}
            matchScore={85}
            onGoalChange={() => navigate('/onboarding')}
          />
        </section>
      ) : (
        /* Hero Section dành cho khách vãng lai / chưa đăng nhập */
        <section className="relative max-w-6xl mx-auto px-4 pt-6 pb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left Column: Text & CTA */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800 text-xs font-semibold text-brand-700 dark:text-brand-300">
                <span className="w-2 h-2 rounded-full bg-[#F59E0B] animate-pulse" />
                <span>Nền Tảng AI Luyện Phỏng Vấn CNTT Cá Nhân Hóa</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
                Chinh Phục Mọi Phỏng Vấn IT Cùng <span className="text-brand-600 dark:text-brand-400">AI Devie</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Từ tối ưu CV đạt chuẩn ATS, luyện phỏng vấn giả lập giọng nói thời gian thực, đến củng cố kiến thức chuyên sâu với lộ trình may đo riêng cho bạn.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
                <Button
                  size="lg"
                  onClick={() => navigate('/register')}
                  rightIcon={<ArrowRight className="w-5 h-5" />}
                  className="shadow-xl shadow-brand-600/25"
                >
                  Bắt đầu luyện tập miễn phí
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => navigate('/login')}
                >
                  Đăng nhập tài khoản
                </Button>
              </div>

              {/* Feature Points */}
              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-slate-600 dark:text-slate-400 font-medium">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                  Chuẩn ATS Scoring
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                  Mô phỏng phỏng vấn thực tế
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                  Miễn phí cho ứng viên IT
                </span>
              </div>
            </div>

            {/* Right Column: Mascot Devie Illustration */}
            <div className="lg:col-span-5 flex justify-center items-center">
              <div className="relative w-64 sm:w-80 h-72 sm:h-96 flex items-center justify-center">
                {/* Glow background */}
                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-brand-600/20 to-amber-500/20 blur-2xl -z-10" />
                <img
                  src="/devie.svg"
                  alt="AI Devie Mascot"
                  className="w-full h-full object-contain animate-float drop-shadow-2xl"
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

      {/* Feature Grid */}
      <section className="max-w-6xl mx-auto px-4 space-y-10">
        <div className="text-center space-y-3">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Bộ Giải Pháp Toàn Diện Cho Lập Trình Viên
          </h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto text-sm">
            Quy trình chuẩn hóa giúp bạn tự tin vượt qua mọi vòng đánh giá kỹ thuật và phỏng vấn văn hóa doanh nghiệp.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feat, index) => {
            const Icon = feat.icon;
            return (
              <Card key={index} hoverEffect className="relative flex flex-col justify-between group p-6 sm:p-8">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${feat.color} flex items-center justify-center text-white shadow-lg`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <Badge variant="primary">{feat.badge}</Badge>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                    {feat.title}
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                    {feat.description}
                  </p>
                </div>
                <div className="pt-6">
                  <span className="text-xs font-semibold text-brand-600 dark:text-brand-400 inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    Khám phá tính năng <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Tech Stack Badges */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-around gap-6 text-xs text-slate-600 dark:text-slate-400">
          <span className="flex items-center gap-2"><Cpu className="w-4 h-4 text-brand-600" /> Java 21 & Spring Boot 3.3</span>
          <span className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-[#F59E0B]" /> Spring AI & Ollama LLM</span>
          <span className="flex items-center gap-2"><Zap className="w-4 h-4 text-amber-500" /> WebRTC Audio/Video Realtime</span>
          <span className="flex items-center gap-2"><Shield className="w-4 h-4 text-emerald-500" /> Spring Modulith Architecture</span>
        </div>
      </section>

      {/* Call to Action Section (chỉ hiển thị khi chưa đăng nhập) */}
      {!isAuthenticated && (
        <section className="max-w-6xl mx-auto px-4">
          <div className="relative overflow-hidden rounded-3xl p-8 sm:p-12 bg-gradient-to-r from-brand-600 via-blue-700 to-slate-900 text-white text-center space-y-6 shadow-2xl">
            <div className="max-w-2xl mx-auto space-y-4">
              <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight">
                Sẵn Sàng Chinh Phục Mức Thu Nhập Mơ Ước?
              </h2>
              <p className="text-blue-100 text-sm sm:text-base leading-relaxed">
                Tạo tài khoản ngay hôm nay để nhận đánh giá hồ sơ miễn phí và bắt đầu buổi phỏng vấn thử cùng AI Devie.
              </p>
              <div className="pt-2">
                <Button size="lg" variant="secondary" onClick={() => navigate('/register')}>
                  Khởi tạo hồ sơ & Luyện tập ngay
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
