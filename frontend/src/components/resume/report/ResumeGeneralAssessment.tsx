import React from 'react';
import { CvAnalysisResult } from '@/services/resumeService';
import { CheckCircle2, AlertTriangle, Info, Sparkles, Target, Award, ArrowUpRight } from 'lucide-react';

interface ResumeGeneralAssessmentProps {
  report: CvAnalysisResult;
}

export const ResumeGeneralAssessment: React.FC<ResumeGeneralAssessmentProps> = ({ report }) => {
  const overallScore = report.overallScore || 0;
  const targetPosition = report.targetPosition || 'Vị trí chuyên môn';
  const targetLevel = report.targetLevel || 'Fresher';
  const suggestedJob = report.suggestedJob || targetPosition;

  // Đánh giá mức độ sẵn sàng ứng tuyển
  const getReadinessInfo = () => {
    if (overallScore >= 80) {
      return {
        badgeText: 'Hồ Sơ Xuất Sắc - Sẵn Sàng Ứng Tuyển',
        badgeClass: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
        summary: `Hồ sơ của bạn thể hiện năng lực kỹ thuật rất vững chắc và độ tương thích cao với vị trí ${targetPosition} (${targetLevel}). Bố cục chuẩn ATS, mật độ từ khóa chuyên môn phong phú và có minh chứng dự án rõ ràng. Bạn hoàn toàn có thể tự tin nộp hồ sơ vào các doanh nghiệp mục tiêu.`,
        actionAdvice: 'Nên rà soát lại lần cuối các liên kết Demo / GitHub và chuẩn bị sẵn sàng cho các câu hỏi đào sâu về kiến trúc dự án khi phỏng vấn.',
        icon: CheckCircle2,
        iconColor: 'text-emerald-600 dark:text-emerald-400',
      };
    } else if (overallScore >= 65) {
      return {
        badgeText: 'Hồ Sơ Tiềm Năng - Cần Tối Ưu Thêm',
        badgeClass: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-800',
        summary: `Hồ sơ có nền tảng tốt và đáp ứng được phần lớn yêu cầu cốt lõi của vị trí ${targetPosition}. Tuy nhiên, để tối đa hóa tỷ lệ vượt qua hệ thống quét tự động ATS và gây ấn tượng mạnh với Hiring Manager, bạn cần bổ sung thêm các số liệu định lượng thành tựu và hoàn thiện các từ khóa công nghệ còn thiếu.`,
        actionAdvice: `Tập trung viết lại các gạch đầu dòng mô tả dự án theo công thức Google XYZ và bổ sung thêm các kỹ năng còn thiếu: ${report.missingSkills && report.missingSkills.length > 0 ? report.missingSkills.slice(0, 3).join(', ') : 'công nghệ phụ trợ'}.`,
        icon: Info,
        iconColor: 'text-blue-600 dark:text-blue-400',
      };
    } else {
      return {
        badgeText: 'Hồ Sơ Cần Cải Thiện Toàn Diện',
        badgeClass: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
        summary: `Hồ sơ hiện tại có nguy cơ cao bị bộ lọc tự động ATS loại bỏ trước khi đến tay nhà tuyển dụng do thiếu hụt từ khóa công nghệ trọng tâm hoặc cấu trúc mô tả dự án chưa thể hiện rõ chiều sâu thực chiến so với chuẩn cấp bậc ${targetLevel}.`,
        actionAdvice: 'Cần tái cấu trúc lại hồ sơ trong Live CV Studio, bổ sung dự án hoàn chỉnh End-to-End và cập nhật các công nghệ bắt buộc theo khuyến nghị bên dưới.',
        icon: AlertTriangle,
        iconColor: 'text-amber-600 dark:text-amber-400',
      };
    }
  };

  const readiness = getReadinessInfo();
  const ReadinessIcon = readiness.icon;

  const isPositionAligned = suggestedJob.toLowerCase().includes(targetPosition.toLowerCase()) || 
                            targetPosition.toLowerCase().includes(suggestedJob.toLowerCase());

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Nhận Xét & Đánh Giá Tổng Quan Từ Hệ Thống ATS
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Phân tích chuyên sâu về tính cạnh tranh và mức độ sẵn sàng ứng tuyển thực tế
            </p>
          </div>
        </div>

        {/* Readiness Badge */}
        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border self-start sm:self-auto ${readiness.badgeClass}`}>
          <ReadinessIcon className="w-3.5 h-3.5" />
          <span>{readiness.badgeText}</span>
        </span>
      </div>

      {/* Main Commentary */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 space-y-3">
        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
          {readiness.summary}
        </p>

        <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-start gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          <ArrowUpRight className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-slate-800 dark:text-slate-200">Định hướng ưu tiên: </span>
            <span>{readiness.actionAdvice}</span>
          </div>
        </div>
      </div>

      {/* 3 Pillar Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
        {/* Pillar 1: Profile-Job Alignment */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/70 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
            <Target className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Độ Phù Hợp Vị Trí</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {isPositionAligned ? (
              <>Kỹ năng trong CV <span className="font-semibold text-emerald-600 dark:text-emerald-400">hoàn toàn đồng nhất</span> với hướng phát triển {targetPosition}.</>
            ) : (
              <>Kỹ năng trong CV đang thiên về <span className="font-semibold text-blue-600 dark:text-blue-400">{suggestedJob}</span> so với mục tiêu {targetPosition}.</>
            )}
          </p>
        </div>

        {/* Pillar 2: Technical Coverage */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/70 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
            <Award className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Độ Phủ Công Nghệ</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Đạt <span className="font-bold text-indigo-600 dark:text-indigo-400">{Math.round(report.techMatchPercentage || 0)}%</span> từ khóa công nghệ yêu cầu ({report.matchedSkills?.length || 0} kỹ năng đã khớp).
          </p>
        </div>

        {/* Pillar 3: Formatting & ATS Parsability */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/70 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <span>Khả Năng Đọc Quét ATS</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Điểm định dạng đạt <span className="font-bold text-teal-600 dark:text-teal-400">{Math.round(report.formatScore || 85)}/100</span>, cấu trúc phân mục phân tách rõ ràng và chuẩn mực.
          </p>
        </div>
      </div>
    </div>
  );
};
