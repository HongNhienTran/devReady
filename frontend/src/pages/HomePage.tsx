import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { TargetGoalBanner } from '@/components/shared/TargetGoalBanner';
import { CandidateOverviewSection } from '@/components/dashboard/CandidateOverviewSection';
import { DashboardReadinessCard } from '@/components/dashboard/DashboardReadinessCard';
import { ModeSelectorSection } from '@/components/shared/ModeSelectorSection';
import { useAuthStore } from '@/store/authStore';
import { candidateService, CandidateProfile } from '@/services/candidateService';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuthStore();
  const [profile, setProfile] = useState<CandidateProfile | null>(() => {
    const updatedGoal = (location.state as any)?.updatedGoal;
    if (updatedGoal) {
      return {
        id: '',
        email: '',
        fullName: '',
        positionGoal: updatedGoal,
      };
    }
    return null;
  });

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
      image: '/icons/feature_interview_ai.png',
      title: 'Phỏng Vấn Giả Lập AI Devie',
      description: 'Trợ lý ảo AI thông minh đặt câu hỏi đào sâu theo ngữ cảnh thực tế, hỗ trợ Voice/Video Call thời gian thực với độ trễ thấp.',
    },
    {
      image: '/icons/feature_cv_ats.png',
      title: 'Phân Tích & Chấm Điểm CV Chuẩn ATS',
      description: 'Bóc tách thông tin tự động, phát hiện lỗ hổng kỹ năng, so khớp độ tương thích với vị trí mục tiêu và gợi ý tối ưu vượt qua các bộ lọc tự động.',
    },
    {
      image: '/icons/feature_flashcard_quiz.png',
      title: 'Rèn Luyện Flashcard & Quizzes',
      description: 'Hệ thống thẻ ghi nhớ thông minh theo thuật toán lặp lại ngắt quãng (Spaced Repetition), bộ câu hỏi trắc nghiệm bấm giờ kèm giải thích cặn kẽ.',
    },
    {
      image: '/icons/feature_roadmap_eval.png',
      title: 'Lộ Trình Cá Nhân Hóa & Đánh Giá',
      description: 'Đánh giá chi tiết điểm kiến thức, phong thái giao tiếp và gợi ý câu trả lời mẫu tối ưu từ các chuyên gia tuyển dụng.',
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
          {/* 1. Hero Banner */}
          <section className="max-w-6xl mx-auto px-4 sm:px-6">
            <TargetGoalBanner onGoalChange={() => navigate('/interview')} />
          </section>

          {/* 2. Candidate Overview Section (Thống kê hoạt động, Phỏng vấn gần đây, Thử thách) */}
          <section className="max-w-6xl mx-auto px-4 sm:px-6">
            <CandidateOverviewSection profile={profile} />
          </section>

          {/* 3. Trợ lý Lộ trình Hôm nay & Mức độ sẵn sàng ứng tuyển */}
          <section className="max-w-6xl mx-auto px-4 sm:px-6">
            <DashboardReadinessCard />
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

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 leading-[1.42] sm:leading-[1.45] lg:leading-[1.48] tracking-normal pb-1">
                Chinh Phục Mọi Phỏng Vấn IT Cùng{' '}
                <span className="bg-gradient-to-r from-brand-600 via-indigo-600 to-amber-500 bg-clip-text text-transparent">
                  AI Devie
                </span>{' '}
                <button
                  type="button"
                  onClick={() => navigate('/register')}
                  className="inline-flex items-center gap-2 px-6 py-2.5 sm:px-7 sm:py-3 rounded-full text-sm sm:text-base font-bold text-white bg-slate-900 hover:bg-slate-800 transition-all duration-200 shadow-md cursor-pointer group align-middle ml-2 whitespace-nowrap"
                >
                  <span>Bắt đầu miễn phí</span>
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed sm:leading-[1.8] font-normal max-w-xl mx-auto lg:mx-0">
                Từ tối ưu CV đạt chuẩn ATS, luyện phỏng vấn giả lập giọng nói thời gian thực, đến củng cố kiến thức chuyên sâu với lộ trình may đo riêng cho bạn.
              </p>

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
      <section className="max-w-6xl mx-auto px-4 space-y-12 pt-12 sm:pt-20 pb-16 sm:pb-28">
        <div className="text-center space-y-3">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            Bộ Giải Pháp Tuyển Dụng & Đào Tạo Toàn Diện
          </h2>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
            Kết hợp trí tuệ nhân tạo và phương pháp học hiện đại hỗ trợ ứng viên IT
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {features.map((feature, index) => (
            <Card
              key={index}
              className="relative overflow-hidden group transition-all duration-300 border border-slate-200/90 bg-white/95 p-6 sm:p-7 flex flex-col justify-between hover:-translate-y-1 hover:border-devie-gold hover:ring-2 hover:ring-devie-amber/50 hover:shadow-xl hover:shadow-amber-500/10 cursor-pointer"
            >
              <div>
                {/* Tiêu đề nằm cùng hàng với ảnh icon */}
                <div className="flex items-center gap-4 sm:gap-5">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 group-hover:scale-105 transition-transform duration-300 drop-shadow-sm">
                    <img
                      src={feature.image}
                      alt={feature.title}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 group-hover:text-brand-600 transition-colors leading-snug">
                    {feature.title}
                  </h3>
                </div>

                {/* Dưới là dòng chú thích / mô tả */}
                <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                  {feature.description}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
};
