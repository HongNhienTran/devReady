import React from 'react';

export const ResumeHeader: React.FC = () => {
  return (
    <div className="relative w-full max-w-5xl mx-auto py-4 sm:py-6 transition-all duration-300">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Content */}
        <div className="md:col-span-7 space-y-4 text-center md:text-left">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Chế độ đánh giá CV
          </h1>

          <p className="text-base sm:text-lg font-semibold text-brand-600">
            Cùng Devie chuẩn bị tốt CV trước khi phỏng vấn nhé
          </p>

          <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto md:mx-0 leading-relaxed font-normal">
            Hiểu rõ mức độ phù hợp của CV với vị trí ứng tuyển. Tự tin chỉnh sửa hồ sơ dựa trên dữ liệu phân tích khách quan để tăng cơ hội vượt qua vòng sàng lọc.
          </p>
        </div>

        {/* Right CV Mascot / Banner */}
        <div className="md:col-span-5 flex justify-center items-center">
          <div className="relative w-full max-w-xs sm:max-w-sm flex items-center justify-center">
            <img
              src="/Devie_CV_Banner.png"
              alt="AI Devie CV Optimization Banner"
              className="relative w-full h-auto max-h-52 sm:max-h-60 object-contain drop-shadow-xl hover:scale-105 transition-transform duration-300"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
