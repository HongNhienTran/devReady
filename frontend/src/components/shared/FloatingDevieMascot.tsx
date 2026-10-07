import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { X, RefreshCw, Mic, FileText, BookOpen } from 'lucide-react';

const DEVIE_TIPS = [
  'Hôm nay bạn đã luyện phỏng vấn chưa? Dành 15 phút cùng Devie nhé!',
  'Mẹo phỏng vấn: Hãy áp dụng công thức STAR (Tình huống, Nhiệm vụ, Hành động, Kết quả) khi trả lời!',
  'Đừng quên ôn lại các thuật ngữ Flashcard để duy trì phản xạ tiếng Anh chuyên ngành.',
  'Tối ưu CV đạt chuẩn ATS trước khi ứng tuyển sẽ tăng 80% cơ hội qua vòng hồ sơ!',
  'Tự tin lên nào! AI Devie luôn đồng hành cùng bạn trên con đường chinh phục việc làm IT.',
];

export const FloatingDevieMascot: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);

  // Không hiển thị Mascot khi đang ở trong phòng phỏng vấn thực tế (để tránh phân tâm)
  const isInterviewRoom = location.pathname.includes('/interview/room');

  // Tự động bật bóng thoại chào sau 3 giây lần đầu
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!hasInteracted) {
        setIsOpen(true);
      }
    }, 3000);
    return () => clearTimeout(timer);
  }, [hasInteracted]);

  const handleNextTip = (e: React.MouseEvent) => {
    e.stopPropagation();
    setTipIndex((prev) => (prev + 1) % DEVIE_TIPS.length);
  };

  const handleToggle = () => {
    setIsOpen((prev) => !prev);
    setHasInteracted(true);
  };

  const handleNavigate = (path: string) => {
    navigate(path);
    setIsOpen(false);
    setHasInteracted(true);
  };

  if (isInterviewRoom) return null;

  return (
    <aside
      aria-label="Trợ lý ảo Devie"
      className="fixed bottom-6 right-6 z-40 select-none flex flex-col items-end"
    >
      {/* 1. Interactive Speech Bubble Popover */}
      {isOpen && (
        <div className="mb-3 w-72 sm:w-80 p-4 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-2xl shadow-slate-900/15 text-slate-800 animate-fadeIn relative transition-all">
          {/* Header */}
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold text-slate-900 tracking-tight">
                AI Devie Đồng Hành
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleNextTip}
                title="Xem mẹo khác"
                className="p-1 rounded-lg text-slate-400 hover:text-[#1D4ED8] hover:bg-slate-100 transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Thu nhỏ"
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Tip / Message Content */}
          <div className="py-2.5">
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
              "{DEVIE_TIPS[tipIndex]}"
            </p>
          </div>

          {/* Quick Action Shortcuts */}
          <div className="pt-2 border-t border-slate-100 grid grid-cols-3 gap-1.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => handleNavigate('/interview')}
              className="px-2 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1D4ED8] transition flex flex-col items-center justify-center gap-1 text-center cursor-pointer"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Phỏng vấn</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('/resume')}
              className="px-2 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-[#D97706] transition flex flex-col items-center justify-center gap-1 text-center cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Đánh giá CV</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('/flashcards')}
              className="px-2 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-600 transition flex flex-col items-center justify-center gap-1 text-center cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Flashcard</span>
            </button>
          </div>

          {/* Tail Arrow pointing to Devie */}
          <div className="absolute -bottom-2 right-9 w-4 h-4 bg-white/95 border-r border-b border-slate-200/90 rotate-45" />
        </div>
      )}

      {/* 2. Floating Mascot Avatar Body */}
      <div
        onClick={handleToggle}
        className="relative group cursor-pointer flex flex-col items-center"
      >
        {/* Unread hint ping dot */}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 z-10">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-amber-500 border-2 border-white" />
          </span>
        )}

        {/* Mascot Image with Float Levitation Animation */}
        <div className="w-24 h-24 sm:w-28 sm:h-28 transition-all duration-300 transform group-hover:scale-110 active:scale-95 animate-devieFloat flex items-center justify-center">
          <img
            src="/devie_mascot_floating.svg"
            alt="Devie AI Mascot"
            className="w-full h-full object-contain pointer-events-none select-none drop-shadow-[0_8px_16px_rgba(15,23,42,0.12)]"
          />
        </div>

        {/* Dynamic Shadow underneath */}
        <div className="w-14 h-3 sm:w-16 sm:h-3.5 rounded-full bg-slate-900/15 filter blur-xs animate-devieShadow mt-1" />
      </div>

      {/* CSS Keyframes for Gentle Floating & Shadow Pulsing */}
      <style>{`
        @keyframes devieFloat {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-9px) rotate(2deg);
          }
        }
        @keyframes devieShadow {
          0%, 100% {
            transform: scale(1);
            opacity: 0.2;
          }
          50% {
            transform: scale(0.75);
            opacity: 0.1;
          }
        }
        .animate-devieFloat {
          animation: devieFloat 3.2s ease-in-out infinite;
        }
        .animate-devieShadow {
          animation: devieShadow 3.2s ease-in-out infinite;
        }
      `}</style>
    </aside>
  );
};
