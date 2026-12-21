import React from 'react';

interface ResumeHeaderProps {
  title?: string;
  subtitle?: string;
}

export const ResumeHeader: React.FC<ResumeHeaderProps> = ({
  title = 'Phân tích CV',
  subtitle,
}) => {
  return (
    <div className="relative w-full max-w-5xl mx-auto py-4 sm:py-6 transition-all duration-300">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Content */}
        <div className="md:col-span-7 space-y-4 text-center md:text-left">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 font-medium max-w-xl mx-auto md:mx-0">
              {subtitle}
            </p>
          )}
        </div>

        {/* Right CV Mascot / Banner */}
        <div className="md:col-span-5 flex justify-center items-center">
          <div className="relative w-full max-w-xs sm:max-w-sm flex items-center justify-center">
            <img
              src="/Devie_CV_Banner.png"
              alt="AI Devie CV Optimization Banner"
              className="relative w-full h-auto max-h-52 sm:max-h-60 object-contain drop-shadow-xl"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
