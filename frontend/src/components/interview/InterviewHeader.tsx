import React from 'react';

export const InterviewHeader: React.FC = () => {
  return (
    <div className="relative w-full max-w-5xl mx-auto py-4 sm:py-6 transition-all duration-300">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Text Content */}
        <div className="md:col-span-7 space-y-4 text-center md:text-left">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Chế độ phỏng vấn chuyên sâu
          </h1>

          <p className="text-base sm:text-lg font-semibold text-brand-600">
            Chinh phục phòng phỏng vấn thực tế cùng Devie
          </p>

          <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto md:mx-0 leading-relaxed font-normal">
            Trải nghiệm không gian phỏng vấn giả lập 1:1 với AI. Sẵn sàng đối mặt với chuỗi câu hỏi đào sâu chuyên môn, rèn luyện phản xạ thực chiến và nhận báo cáo đánh giá chi tiết ngay sau buổi học.
          </p>
        </div>

        {/* Right Mascot Robot / Banner */}
        <div className="md:col-span-5 flex justify-center items-center">
          <div className="relative w-full max-w-xs sm:max-w-sm flex items-center justify-center">
            <img
              src="/Devie_Interview_Banner.PNG"
              alt="AI Devie Interview Banner"
              className="relative w-full h-auto max-h-52 sm:max-h-60 object-contain drop-shadow-xl hover:scale-105 transition-transform duration-300"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
