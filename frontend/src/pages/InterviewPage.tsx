import React, { useState } from 'react';
import { Position, CandidateLevel, InterviewType } from '@/types';
import { InterviewHeader } from '@/components/interview/InterviewHeader';
import { DevieGuidanceBar } from '@/components/interview/DevieGuidanceBar';
import { Step1BasicInfo } from '@/components/interview/Step1BasicInfo';
import { Step2CvUpload } from '@/components/interview/Step2CvUpload';
import { Step3ModeConfig } from '@/components/interview/Step3ModeConfig';
import { InterviewHistorySidebar } from '@/components/interview/InterviewHistorySidebar';
import { Sparkles, Play, Award, X } from 'lucide-react';

export const InterviewPage: React.FC = () => {

  // Form State
  const [position, setPosition] = useState<Position>('MOBILE_DEVELOPER');
  const [level, setLevel] = useState<CandidateLevel>('INTERN');
  const [techStack, setTechStack] = useState<string[]>(['React Native']);
  const [jobDescription, setJobDescription] = useState<string>('');
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [useExistingCv, setUseExistingCv] = useState<boolean>(true);
  
  const [interviewType, setInterviewType] = useState<InterviewType>('VIDEO_CALL');
  const [isStarting, setIsStarting] = useState<boolean>(false);

  // Report Modal State
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);

  const handleStartInterview = () => {
    setIsStarting(true);

    // Simulate preparation & navigation
    setTimeout(() => {
      setIsStarting(false);
      // In upcoming Phase 4, navigates to /interview/room/:id
      alert(`🎉 Đang chuẩn bị phòng phỏng vấn [${interviewType === 'VIDEO_CALL' ? 'Video Call' : 'Chat Text'}] cho vị trí: ${position} (${level}) cùng AI Devie!`);
    }, 800);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 animate-fadeIn">
      {/* 1. Header Banner & Mascot Devie */}
      <InterviewHeader />

      {/* 2. Devie Guidance Bar */}
      <DevieGuidanceBar message="Bạn hãy thực hiện đầy đủ các bước theo hướng dẫn nhé!" />

      {/* 3. Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: 3-Step Stepper Configuration Form (70%) */}
        <div className="lg:col-span-8 space-y-8">
          <div className="relative pl-6 sm:pl-10 space-y-10">
            
            {/* Vertical Connecting Stepper Line */}
            <div className="absolute left-[17px] sm:left-[21px] top-6 bottom-6 w-0.5 bg-slate-300 dark:bg-slate-700/80 -z-10" />

            {/* ================= STEP 1 ================= */}
            <div className="relative group">
              {/* Step Circle Badge */}
              <div className="absolute -left-[30px] sm:-left-[34px] top-0 w-8 h-8 rounded-full bg-white dark:bg-slate-900 border-2 border-brand-500 text-brand-600 dark:text-brand-400 font-bold text-xs flex items-center justify-center shadow-md ring-4 ring-slate-50 dark:ring-slate-950">
                1
              </div>

              {/* Step Card Content */}
              <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800/80 shadow-sm transition hover:shadow-md">
                <Step1BasicInfo
                  position={position}
                  onPositionChange={setPosition}
                  level={level}
                  onLevelChange={setLevel}
                  techStack={techStack}
                  onTechStackChange={setTechStack}
                  jobDescription={jobDescription}
                  onJobDescriptionChange={setJobDescription}
                />
              </div>
            </div>

            {/* ================= STEP 2 ================= */}
            <div className="relative group">
              {/* Step Circle Badge */}
              <div className="absolute -left-[30px] sm:-left-[34px] top-0 w-8 h-8 rounded-full bg-white dark:bg-slate-900 border-2 border-brand-500 text-brand-600 dark:text-brand-400 font-bold text-xs flex items-center justify-center shadow-md ring-4 ring-slate-50 dark:ring-slate-950">
                2
              </div>

              {/* Step Card Content */}
              <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800/80 shadow-sm transition hover:shadow-md">
                <Step2CvUpload
                  selectedFile={selectedFile}
                  onFileSelect={setSelectedFile}
                  existingCvName="CV_UngVien_MobileDeveloper.pdf"
                  useExistingCv={useExistingCv}
                  onToggleUseExistingCv={setUseExistingCv}
                />
              </div>
            </div>

            {/* ================= STEP 3 ================= */}
            <div className="relative group">
              {/* Step Circle Badge */}
              <div className="absolute -left-[30px] sm:-left-[34px] top-0 w-8 h-8 rounded-full bg-white dark:bg-slate-900 border-2 border-brand-500 text-brand-600 dark:text-brand-400 font-bold text-xs flex items-center justify-center shadow-md ring-4 ring-slate-50 dark:ring-slate-950">
                3
              </div>

              {/* Step Card Content */}
              <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800/80 shadow-sm transition hover:shadow-md">
                <Step3ModeConfig
                  interviewType={interviewType}
                  onInterviewTypeChange={setInterviewType}
                />
              </div>
            </div>

          </div>

          {/* Large CTA Start Button (Matching wireframe design) */}
          <div className="pt-4 flex items-center justify-center">
            <button
              type="button"
              onClick={handleStartInterview}
              disabled={isStarting}
              className="relative inline-flex items-center justify-center gap-3 px-10 sm:px-14 py-3.5 sm:py-4 rounded-2xl text-base sm:text-lg font-bold text-white bg-gradient-to-r from-brand-600 via-indigo-600 to-blue-600 hover:from-brand-500 hover:to-indigo-500 active:scale-98 transition-all duration-300 shadow-lg shadow-brand-500/25 hover:shadow-brand-500/40 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed group overflow-hidden"
            >
              {/* Shimmer Effect */}
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-1000 ease-in-out pointer-events-none" />

              {isStarting ? (
                <>
                  <span className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Đang khởi tạo phòng phỏng vấn...</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-current transition-transform group-hover:scale-110" />
                  <span>Bắt đầu phỏng vấn</span>
                  <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: History Sidebar (30%) */}
        <div className="lg:col-span-4 sticky top-24 space-y-6">
          <InterviewHistorySidebar
            onViewReport={(id) => setSelectedReportId(id)}
          />
        </div>

      </div>

      {/* Quick Preview Report Modal (Khi ấn "Xem lại") */}
      {selectedReportId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Báo Cáo Năng Lực Phỏng Vấn
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReportId(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80">
                <span className="text-slate-600 dark:text-slate-400">Điểm tổng kết AI:</span>
                <span className="text-xl font-extrabold text-brand-600 dark:text-brand-400">85/100</span>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-slate-800 dark:text-slate-200">Đánh giá chuyên môn:</p>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Ứng viên nắm chắc kiến trúc React Native, React Lifecycle và kiến thức State Management (Redux/Zustand). Phản xạ giải quyết bài toán tối ưu hiệu năng tốt.
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-slate-800 dark:text-slate-200">Góp ý cải thiện từ AI Devie:</p>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Cần bổ sung thêm ví dụ thực tế về Native Modules (Bridge / JSI) khi giải thích sâu về luồng giao tiếp với iOS/Android.
                </p>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedReportId(null)}
                className="px-5 py-2 text-sm font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
