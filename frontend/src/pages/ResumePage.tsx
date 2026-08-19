import React, { useState } from 'react';
import { Position, CandidateLevel, CvAnalysisItem } from '@/types';
import { ResumeHeader } from '@/components/resume/ResumeHeader';
import { DevieGuidanceBar } from '@/components/interview/DevieGuidanceBar';
import { ResumeStep1TargetInfo } from '@/components/resume/ResumeStep1TargetInfo';
import { ResumeStep2Upload } from '@/components/resume/ResumeStep2Upload';
import { ResumeHistorySidebar } from '@/components/resume/ResumeHistorySidebar';
import { Sparkles, FileSearch, Award, CheckCircle2, AlertTriangle, Lightbulb, X } from 'lucide-react';

const MOCK_DETAIL_REPORTS: Record<string, CvAnalysisItem> = {
  'analysis-1': {
    id: 'analysis-1',
    fileName: 'CV_Mobile_Developer_2026.pdf',
    position: 'Mobile Developer',
    level: 'INTERN',
    score: 88,
    date: '01/01/2026',
    strengths: [
      'Cấu trúc trình bày phân mục rõ ràng, chuẩn ATS quốc tế (Contact, Summary, Skills, Experience, Education).',
      'Liệt kê đầy đủ từ khóa chuyên môn: React Native, Expo, Redux Toolkit, REST API, TypeScript.',
      'Kinh nghiệm dự án có định lượng số liệu thực tế (Metrics & Impact).'
    ],
    weaknesses: [
      'Thiếu chứng chỉ Cloud liên quan (AWS Certified Cloud Practitioner hoặc Firebase Certification).',
      'Mô tả kinh nghiệm viết Unit Test (Jest, React Native Testing Library) còn sơ sài.'
    ],
    suggestions: [
      'Bổ sung các từ khóa ATS quan trọng: CI/CD Fastlane, Mobile Performance Optimization, Memory Leak Debugging.',
      'Gắn liên kết GitHub hoặc Demo App Live trên App Store / Google Play để tăng độ tin cậy.'
    ]
  },
  'analysis-2': {
    id: 'analysis-2',
    fileName: 'CV_Frontend_Intern.pdf',
    position: 'Frontend Developer',
    level: 'INTERN',
    score: 76,
    date: '25/12/2025',
    strengths: [
      'Bố cục súc tích, dễ nhìn cho nhà tuyển dụng.',
      'Thể hiện tốt nền tảng HTML5, CSS3, JavaScript ES6 và React.'
    ],
    weaknesses: [
      'Chưa làm nổi bật kỹ năng CSS nâng cao và tối ưu Bundle Size (Vite/Webpack).',
      'Phần tóm tắt chuyên môn còn chung chung.'
    ],
    suggestions: [
      'Sử dụng các động từ hành động mạnh mẽ (Action Verbs) ở đầu mỗi gạch đầu dòng mô tả kinh nghiệm.'
    ]
  }
};

export const ResumePage: React.FC = () => {
  // Form State
  const [position, setPosition] = useState<Position>('MOBILE_DEVELOPER');
  const [level, setLevel] = useState<CandidateLevel>('INTERN');
  const [techStack, setTechStack] = useState<string[]>(['React Native']);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [useExistingCv, setUseExistingCv] = useState<boolean>(true);
  
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [selectedReport, setSelectedReport] = useState<CvAnalysisItem | null>(null);

  const handleStartAnalysis = () => {
    setIsAnalyzing(true);

    // Simulate AI ATS evaluation
    setTimeout(() => {
      setIsAnalyzing(false);
      setSelectedReport(MOCK_DETAIL_REPORTS['analysis-1']);
    }, 1200);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 animate-fadeIn">
      {/* 1. Header Banner & Mascot CV */}
      <ResumeHeader />

      {/* 2. Devie Guidance Bar */}
      <DevieGuidanceBar message="Bạn hãy thực hiện đầy đủ các bước theo hướng dẫn nhé!" />

      {/* 3. Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: 2-Step Configuration Form (70%) */}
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
                <ResumeStep1TargetInfo
                  position={position}
                  onPositionChange={setPosition}
                  level={level}
                  onLevelChange={setLevel}
                  techStack={techStack}
                  onTechStackChange={setTechStack}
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
                <ResumeStep2Upload
                  selectedFile={selectedFile}
                  onFileSelect={setSelectedFile}
                  existingCvName="CV_UngVien_MobileDeveloper.pdf"
                  useExistingCv={useExistingCv}
                  onToggleUseExistingCv={setUseExistingCv}
                />
              </div>
            </div>

          </div>

          {/* Large CTA Start Analysis Button (Matching wireframe design) */}
          <div className="pt-4 flex items-center justify-center">
            <button
              type="button"
              onClick={handleStartAnalysis}
              disabled={isAnalyzing}
              className="relative inline-flex items-center justify-center gap-3 px-10 sm:px-14 py-3.5 sm:py-4 rounded-2xl text-base sm:text-lg font-bold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-brand-600 hover:from-blue-500 hover:to-indigo-500 active:scale-98 transition-all duration-300 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed group overflow-hidden"
            >
              {/* Shimmer Effect */}
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-1000 ease-in-out pointer-events-none" />

              {isAnalyzing ? (
                <>
                  <span className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin" />
                  <span>AI Devie đang đọc và đối soát CV...</span>
                </>
              ) : (
                <>
                  <FileSearch className="w-5 h-5 transition-transform group-hover:scale-110" />
                  <span>Bắt đầu đánh giá</span>
                  <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: History Sidebar (30%) */}
        <div className="lg:col-span-4 sticky top-24 space-y-6">
          <ResumeHistorySidebar
            onViewReport={(id) => setSelectedReport(MOCK_DETAIL_REPORTS[id] || MOCK_DETAIL_REPORTS['analysis-1'])}
          />
        </div>

      </div>

      {/* Detailed ATS Evaluation Modal (Khi ấn "Xem lại" hoặc khi vừa đánh giá xong) */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-7 space-y-6 max-h-[90vh] overflow-y-auto custom-scrollbar animate-scaleUp">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-200 dark:border-blue-800/80">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Báo Cáo Đánh Giá Tương Thích ATS
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Hồ sơ: {selectedReport.fileName} • {selectedReport.position} ({selectedReport.level})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Score Banner */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-purple-500/10 border border-blue-200/80 dark:border-blue-800/50">
              <div>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Điểm phù hợp tổng quan
                </span>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Khả năng vượt qua bộ lọc ATS của doanh nghiệp
                </p>
              </div>
              <div className="text-right">
                <span className="text-3xl font-black text-blue-600 dark:text-blue-400">
                  {selectedReport.score}
                </span>
                <span className="text-sm text-slate-400 font-bold">/100</span>
              </div>
            </div>

            {/* Strengths */}
            <div className="space-y-2.5">
              <h4 className="text-sm font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Điểm mạnh nổi bật trong CV:
              </h4>
              <ul className="space-y-1.5 pl-6 list-disc text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {selectedReport.strengths?.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            {/* Weaknesses */}
            <div className="space-y-2.5">
              <h4 className="text-sm font-bold text-amber-700 dark:text-amber-400 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> Các điểm còn thiếu sót / Cần bổ sung:
              </h4>
              <ul className="space-y-1.5 pl-6 list-disc text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {selectedReport.weaknesses?.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            {/* Actionable Suggestions */}
            <div className="space-y-2.5 p-4 rounded-xl bg-blue-50/70 dark:bg-slate-800/80 border border-blue-200 dark:border-slate-700">
              <h4 className="text-sm font-bold text-blue-700 dark:text-blue-300 flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-500" /> Gợi ý hành động từ AI Devie:
              </h4>
              <ul className="space-y-1.5 pl-5 list-disc text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {selectedReport.suggestions?.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            {/* Modal Footer */}
            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="px-5 py-2 text-sm font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition cursor-pointer"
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
