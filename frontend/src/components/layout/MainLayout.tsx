import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { ScrollProgressAndTop } from './ScrollProgressAndTop';
import { initSmoothScroll, destroySmoothScroll, scrollToTop } from '@/utils/smoothScroll';

export const MainLayout: React.FC = () => {
  const location = useLocation();
  const isInterviewRoom = location.pathname.startsWith('/interview/room/');
  const isFlashcardStudy = location.pathname.includes('/flashcards/') && location.pathname.includes('/study');
  const isQuizTake = location.pathname.startsWith('/quizzes/') && location.pathname.includes('/take');
  const isFullscreenRoom = isInterviewRoom || isFlashcardStudy || isQuizTake;
  const isInterviewReport = location.pathname.startsWith('/interview/report/');

  // Quản lý hệ thống cuộn mượt (Smooth Momentum Scrolling)
  useEffect(() => {
    if (isFullscreenRoom) {
      destroySmoothScroll();
      return;
    }

    // Khởi tạo Lenis trên toàn bộ ứng dụng
    initSmoothScroll();

    // Reset vị trí cuộn lên đầu trang tức thì khi chuyển route
    scrollToTop(true);
  }, [location.pathname, isFullscreenRoom]);

  // Clean up khi component unmount
  useEffect(() => {
    return () => {
      destroySmoothScroll();
    };
  }, []);

  // Khi đang ở trong phòng phỏng vấn, phòng học flashcard hoặc làm quiz, loại bỏ hoàn toàn Header và Footer để giải phóng toàn bộ màn hình
  if (isFullscreenRoom) {
    return (
      // overflow-x-clip (thay cho overflow-x-hidden) để không tạo scroll container mới,
      // giữ cho position: sticky của header / đồng hồ / palette trong các trang con hoạt động.
      <div className="min-h-[100dvh] w-full overflow-x-clip bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-slate-100 relative selection:bg-brand-500 selection:text-white">
        <main className="w-full min-h-[100dvh] p-0 m-0 overflow-x-clip">
          <Outlet />
        </main>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen flex flex-col ${
        isInterviewReport
          ? 'bg-[#EEF4FB]'
          : 'bg-white'
      } dark:bg-[#0b0f19] text-slate-900 dark:text-slate-100 relative selection:bg-brand-500 selection:text-white transition-colors`}
    >
      {/* Subtle Background Ambient Lights */}
      {!isInterviewReport && (
        <>
          <div className="fixed top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-brand-500/5 dark:bg-brand-600/10 blur-[120px] pointer-events-none" />
          <div className="fixed bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-amber-500/5 dark:bg-devie-purple/10 blur-[140px] pointer-events-none" />
        </>
      )}

      {/* Top Navbar */}
      <Navbar />

      {/* Hiệu ứng tiến trình cuộn trang & Nút cuộn nhanh lên đầu trang */}
      <ScrollProgressAndTop />

      {/* Main Body (Full Width Container) */}
      <main className="flex-1 w-full max-w-7xl 2xl:max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <Outlet />
      </main>

      {/* Footer (Hiển thị đồng bộ trên toàn bộ các trang) */}
      <Footer />
    </div>
  );
};
