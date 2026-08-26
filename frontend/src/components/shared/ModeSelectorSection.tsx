import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

type ModeType = 'interview' | 'practice';

export const ModeSelectorSection: React.FC = () => {
  const [activeMode, setActiveMode] = useState<ModeType>('interview');
  const navigate = useNavigate();

  const modeData = {
    interview: {
      title: 'Chế độ Phỏng vấn chuyên sâu',
      descLines: [
        'Giả lập phòng phỏng vấn thực tế với AI đóng vai Nhà tuyển dụng',
        'Hệ thống sẽ liên tục đặt các câu hỏi đào sâu dựa trên câu trả lời của bạn, giúp đánh giá toàn diện chuyên môn, tư duy xử lý tình huống và xuất báo cáo nhận xét chi tiết sau buổi học',
      ],
      icon: '/Devie_Interview_Banner.PNG',
      btnText: 'Bắt đầu phỏng vấn AI ngay',
      btnLink: '/interview',
    },
    practice: {
      title: 'Chế độ Rèn luyện kỹ năng',
      descLines: [
        'Chế độ rèn luyện kỹ năng là bước đệm giúp bạn củng cố kiến thức qua các hoạt động như học tập bằng flashcard, trắc nghiệm tổng hợp',
        'Giúp bạn tự tin hơn về kiến thức chuyên môn trước khi bước vào cuộc phỏng vấn',
      ],
      icon: '/Devie_Learning_Banner.png',
      btnText: 'Bắt đầu rèn luyện Flashcard & Quiz',
      btnLink: '/learning',
    },
  };

  const current = modeData[activeMode];

  return (
    <div className="w-full max-w-5xl mx-auto space-y-12 my-6">

      {/* 1. Centered Section Header with Dotted Subtitle (CreativeStudio Style) */}
      <div className="text-center space-y-3">
        <div className="flex items-center justify-center gap-1.5 text-amber-500 text-xs font-bold tracking-widest uppercase">
          <span>• • • • •</span>
        </div>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Chọn Chế Độ Luyện Tập
        </h2>
        <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
          Linh hoạt chuyển đổi giữa môi trường phòng thi áp lực cao và chế độ củng cố kiến thức theo nhu cầu của bạn.
        </p>
      </div>

      {/* 2. Main Display Showcase Box */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-slate-50/60 to-amber-50/30 dark:from-slate-900 dark:via-slate-900/90 dark:to-slate-800/80 border border-slate-200/80 dark:border-slate-800 p-8 sm:p-12 shadow-xl shadow-slate-900/5 transition-all duration-300">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center">

          {/* Cột trái: Hình minh họa Banner */}
          <div className="md:col-span-5 flex justify-center items-center">
            <div className="relative w-full max-w-xs flex justify-center items-center">
              <div className="absolute inset-0 bg-gradient-to-tr from-amber-200/30 to-blue-200/30 dark:from-slate-800 dark:to-slate-700/50 rounded-3xl transform rotate-2 blur-xs -z-10" />
              <img
                src={current.icon}
                alt={current.title}
                className="w-48 sm:w-60 h-auto max-h-52 object-contain drop-shadow-lg transition-transform duration-300 hover:scale-105"
              />
            </div>
          </div>

          {/* Cột phải: Tiêu đề & Mô tả */}
          <div className="md:col-span-7 space-y-4 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold bg-brand-50 dark:bg-brand-950/80 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800/60">
              <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
              {activeMode === 'interview' ? 'Mô phỏng 1:1 Nhà tuyển dụng' : 'Active Recall & Ôn luyện'}
            </div>

            <h3 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {current.title}
            </h3>

            <div className="space-y-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
              {current.descLines.map((line, idx) => (
                <p key={idx}>{line}</p>
              ))}
            </div>

            <div className="pt-3 flex justify-center md:justify-start">
              <button
                type="button"
                onClick={() => navigate(current.btnLink)}
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 text-sm sm:text-base font-bold rounded-full bg-[#FBBF24] hover:bg-[#F59E0B] text-slate-950 active:scale-95 transition-all duration-200 shadow-lg shadow-amber-400/25 hover:shadow-amber-400/40 cursor-pointer"
              >
                <span>{current.btnText}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* 3. Selector Buttons / Cards (2 Card bấm qua lại) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 lg:gap-8">

        {/* Nút Chế độ 1: Phỏng vấn chuyên sâu */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setActiveMode('interview')}
            className={`w-full bg-white dark:bg-slate-900 border rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center gap-4 transition-all duration-300 cursor-pointer shadow-sm hover:shadow-xl hover:bg-slate-50/80 dark:hover:bg-slate-800/60 ${activeMode === 'interview'
              ? 'border-brand-600 dark:border-brand-400 ring-4 ring-brand-500/15 shadow-brand-500/10 scale-[1.02]'
              : 'border-slate-200 dark:border-slate-800 opacity-75 hover:opacity-100'
              }`}
          >
            <div className="w-32 h-28 sm:w-36 sm:h-32 flex items-center justify-center">
              <img
                src="/Devie_Interview_Banner.PNG"
                alt="Phỏng vấn chuyên sâu"
                className="w-full h-full object-contain drop-shadow-md transition-transform duration-200 hover:scale-105"
              />
            </div>
            <div className="text-center">
              <span className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white block">
                Phỏng Vấn Chuyên Sâu
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 block">
                Video Call / Voice AI Proctoring
              </span>
            </div>
          </button>

          {/* Thanh gạch dưới khi Active */}
          <div
            className={`h-1.5 rounded-full transition-all duration-300 ${activeMode === 'interview'
              ? 'bg-brand-600 dark:bg-brand-400 w-full'
              : 'bg-transparent w-full'
              }`}
          />
        </div>

        {/* Nút Chế độ 2: Rèn luyện kỹ năng */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setActiveMode('practice')}
            className={`w-full bg-white dark:bg-slate-900 border rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center gap-4 transition-all duration-300 cursor-pointer shadow-sm hover:shadow-xl hover:bg-slate-50/80 dark:hover:bg-slate-800/60 ${activeMode === 'practice'
              ? 'border-brand-600 dark:border-brand-400 ring-4 ring-brand-500/15 shadow-brand-500/10 scale-[1.02]'
              : 'border-slate-200 dark:border-slate-800 opacity-75 hover:opacity-100'
              }`}
          >
            <div className="w-32 h-28 sm:w-36 sm:h-32 flex items-center justify-center">
              <img
                src="/Devie_Learning_Banner.png"
                alt="Rèn luyện kỹ năng"
                className="w-full h-full object-contain drop-shadow-md transition-transform duration-200 hover:scale-105"
              />
            </div>
            <div className="text-center">
              <span className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white block">
                Rèn Luyện Kỹ Năng
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 block">
                Flashcard & Quiz Trắc Nghiệm
              </span>
            </div>
          </button>

          {/* Thanh gạch dưới khi Active */}
          <div
            className={`h-1.5 rounded-full transition-all duration-300 ${activeMode === 'practice'
              ? 'bg-brand-600 dark:bg-brand-400 w-full'
              : 'bg-transparent w-full'
              }`}
          />
        </div>

      </div>

    </div>
  );
};

