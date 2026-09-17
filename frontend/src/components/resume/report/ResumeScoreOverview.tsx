import React from 'react';
import { CvAnalysisResult } from '@/services/resumeService';

interface ResumeScoreOverviewProps {
  report: CvAnalysisResult;
}

export const ResumeScoreOverview: React.FC<ResumeScoreOverviewProps> = ({ report }) => {
  const formatScore = report.formatScore || 85;
  const skillsScore = report.skillsScore || 80;
  const experienceScore = report.experienceScore || 78;
  const impactScore = report.impactScore || 70;

  const getScoreStatusText = (score: number) => {
    if (score >= 85) return 'Rất Tốt - Đạt Chuẩn ATS Cao';
    if (score >= 70) return 'Khá - Cần Tối Ưu Thêm Một Số Mục';
    return 'Cần Cải Thiện - Có Nguy Cơ Bị ATS Loại';
  };

  const getScoreColorClass = (score: number) => {
    if (score >= 85) return 'text-emerald-600 dark:text-emerald-400';
    if (score >= 70) return 'text-blue-600 dark:text-blue-400';
    return 'text-amber-600 dark:text-amber-400';
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            Tổng Quan Điểm Đánh Giá ATS
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Điểm số đối soát dựa trên tiêu chí tuyển dụng vị trí <span className="font-semibold text-slate-800 dark:text-slate-200">{report.targetPosition}</span>
          </p>
        </div>

        {report.suggestedJob && (
          <div className="flex items-center gap-2 text-xs sm:text-sm bg-slate-100/80 dark:bg-slate-800 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700">
            <span className="text-slate-600 dark:text-slate-400">Vị trí phù hợp nhất:</span>
            <span className="font-bold text-blue-600 dark:text-blue-400">{report.suggestedJob}</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        
        {/* Overall Score Box (4 cols) */}
        <div className="md:col-span-4 p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 text-center flex flex-col items-center justify-center space-y-2">
          <span className="text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
            Điểm Tổng Thể
          </span>
          <div className="flex items-baseline justify-center gap-1">
            <span className={`text-5xl sm:text-6xl font-black ${getScoreColorClass(report.overallScore)}`}>
              {report.overallScore}
            </span>
            <span className="text-lg text-slate-400 font-semibold">/100</span>
          </div>
          <span className="text-sm font-bold text-slate-800 dark:text-slate-100 pt-1">
            {getScoreStatusText(report.overallScore)}
          </span>
        </div>

        {/* 4 Sub-scores with progress bars (8 cols) */}
        <div className="md:col-span-8 space-y-4">
          
          {/* Format Score */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm sm:text-base">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Định dạng & Bố cục hồ sơ <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-normal">(Trọng số 20%)</span>
              </span>
              <span className="font-bold text-slate-900 dark:text-white">{formatScore}/100</span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-500"
                style={{ width: `${formatScore}%` }}
              />
            </div>
          </div>

          {/* Skills Score */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm sm:text-base">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Độ tương thích kỹ năng chuyên môn <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-normal">(Trọng số 35%)</span>
              </span>
              <span className="font-bold text-slate-900 dark:text-white">{skillsScore}/100</span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                style={{ width: `${skillsScore}%` }}
              />
            </div>
          </div>

          {/* Experience Score */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm sm:text-base">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Kinh nghiệm & Dự án thực tế <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-normal">(Trọng số 30%)</span>
              </span>
              <span className="font-bold text-slate-900 dark:text-white">{experienceScore}/100</span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-teal-600 rounded-full transition-all duration-500"
                style={{ width: `${experienceScore}%` }}
              />
            </div>
          </div>

          {/* Impact Score */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm sm:text-base">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Động từ hành động & Số liệu đo lường Google XYZ <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-normal">(Trọng số 15%)</span>
              </span>
              <span className="font-bold text-slate-900 dark:text-white">{impactScore}/100</span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                style={{ width: `${impactScore}%` }}
              />
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
