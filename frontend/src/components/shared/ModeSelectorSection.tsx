import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';

type ModeType = 'interview' | 'practice';

export const ModeSelectorSection: React.FC = () => {
  const [activeMode, setActiveMode] = useState<ModeType>('interview');
  const navigate = useNavigate();

  const modeData = {
    interview: {
      title: '[ Chế độ phỏng vấn chuyên sâu ]',
      descLines: [
        'Giả lập phòng phỏng vấn thực tế với AI đóng vai Nhà tuyển dụng',
        'Hệ thống sẽ liên tục đặt các câu hỏi đào sâu dựa trên câu trả lời của bạn, giúp đánh giá toàn diện chuyên môn, tư duy xử lý tình huống và xuất báo cáo nhận xét chi tiết sau buổi học',
      ],
      icon: '/interview_mode.svg',
      btnText: 'Bắt đầu phỏng vấn AI ngay',
      btnLink: '/interview',
    },
    practice: {
      title: '[ Chế độ Rèn luyện kỹ năng ]',
      descLines: [
        'Tại chế độ rèn luyện kỹ năng như bước đệm giúp bạn củng cố kiến thức qua các hoạt động như học tập bằng flashcard, phản xạ nhanh qua các câu trắc nghiệm tổng hợp',
        'Từ đó giúp bạn tự tin hơn về kiến thức chuyên môn trước khi bước vào cuộc phỏng vấn',
      ],
      icon: '/practice_mode.svg',
      btnText: 'Bắt đầu rèn luyện Flashcard & Quiz',
      btnLink: '/learning',
    },
  };

  const current = modeData[activeMode];

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 my-10">
      
      {/* 1. Main Display Box (Hộp hiển thị thông tin chi tiết của chế độ đang chọn) */}
      <div className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl p-6 sm:p-10 shadow-sm transition-all duration-300">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          
          {/* Cột trái: Hình minh họa Vector */}
          <div className="md:col-span-5 flex justify-center items-center">
            <img
              src={current.icon}
              alt={current.title}
              className="w-48 sm:w-60 h-auto max-h-48 object-contain text-slate-900 dark:text-white transition-all duration-300"
            />
          </div>

          {/* Cột phải: Tiêu đề & Mô tả */}
          <div className="md:col-span-7 space-y-4 text-left">
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {current.title}
            </h3>

            <div className="space-y-2 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
              {current.descLines.map((line, idx) => (
                <p key={idx}>{line}</p>
              ))}
            </div>

            <div className="pt-2">
              <Button
                size="md"
                onClick={() => navigate(current.btnLink)}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                {current.btnText}
              </Button>
            </div>
          </div>

        </div>
      </div>

      {/* 2. Tiêu đề "Chọn chế độ" */}
      <div className="text-left pt-2">
        <h4 className="text-lg font-bold text-slate-900 dark:text-white">
          Chọn chế độ
        </h4>
      </div>

      {/* 3. Selector Buttons / Cards (2 Card bấm qua lại) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        
        {/* Nút Chế độ 1: Phỏng vấn chuyên sâu */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setActiveMode('interview')}
            className={`w-full bg-white dark:bg-slate-900 border rounded-xl p-5 flex flex-col items-center justify-center gap-3 transition-all duration-200 cursor-pointer shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
              activeMode === 'interview'
                ? 'border-slate-800 dark:border-slate-200'
                : 'border-slate-300 dark:border-slate-800 opacity-75 hover:opacity-100'
            }`}
          >
            <img
              src="/interview_mode.svg"
              alt="Phỏng vấn chuyên sâu"
              className="w-24 h-20 object-contain text-slate-900 dark:text-white"
            />
            <span className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white">
              [ Phỏng vấn chuyên sâu ]
            </span>
          </button>
          
          {/* Thanh gạch dưới khi Active */}
          <div
            className={`h-1 rounded-full transition-all duration-300 ${
              activeMode === 'interview'
                ? 'bg-slate-900 dark:bg-white w-full'
                : 'bg-transparent w-full'
            }`}
          />
        </div>

        {/* Nút Chế độ 2: Rèn luyện kỹ năng */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setActiveMode('practice')}
            className={`w-full bg-white dark:bg-slate-900 border rounded-xl p-5 flex flex-col items-center justify-center gap-3 transition-all duration-200 cursor-pointer shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
              activeMode === 'practice'
                ? 'border-slate-800 dark:border-slate-200'
                : 'border-slate-300 dark:border-slate-800 opacity-75 hover:opacity-100'
            }`}
          >
            <img
              src="/practice_mode.svg"
              alt="Rèn luyện kỹ năng"
              className="w-24 h-20 object-contain text-slate-900 dark:text-white"
            />
            <span className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white">
              [ Rèn luyện kỹ năng ]
            </span>
          </button>
          
          {/* Thanh gạch dưới khi Active */}
          <div
            className={`h-1 rounded-full transition-all duration-300 ${
              activeMode === 'practice'
                ? 'bg-slate-900 dark:bg-white w-full'
                : 'bg-transparent w-full'
            }`}
          />
        </div>

      </div>

    </div>
  );
};
