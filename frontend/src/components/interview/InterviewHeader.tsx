import React from 'react';

export const InterviewHeader: React.FC = () => {
  return (
    <div className="relative w-full max-w-5xl mx-auto py-4 sm:py-6 transition-all duration-300">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Text Content */}
        <div className="md:col-span-7 space-y-4 text-center md:text-left">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight">
            Luyện tập phỏng vấn
          </h1>
        </div>

        {/* Right Mascot Robot / Banner */}
        <div className="md:col-span-5 flex justify-center items-center">
          <div className="relative w-full max-w-xs sm:max-w-sm flex items-center justify-center">
            <img
              src="/Devie_Interview_Banner.PNG"
              alt="AI Devie Interview Banner"
              className="relative w-full h-auto max-h-52 sm:max-h-60 object-contain drop-shadow-xl"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
