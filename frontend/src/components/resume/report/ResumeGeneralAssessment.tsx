import React from 'react';
import { CvAnalysisResult } from '@/services/resumeService';
import { Sparkles, Compass } from 'lucide-react';

interface ResumeGeneralAssessmentProps {
  report: CvAnalysisResult;
}

export const ResumeGeneralAssessment: React.FC<ResumeGeneralAssessmentProps> = ({ report }) => {
  const overallScore = Math.round(Number(report?.overallScore) || 0);
  const targetPosition = String(report?.targetPosition || 'Vị trí chuyên môn');
  const targetLevel = String(report?.targetLevel || 'Fresher');
  const suggestedJob = typeof report?.suggestedJob === 'string' ? report.suggestedJob.trim() : '';

  // Chuẩn hóa tên vị trí sang danh mục Position chính thức của hệ thống
  const normalizePosition = (pos: string) => {
    if (!pos) return '';
    const upper = pos.trim().toUpperCase().replace(/_/g, ' ');
    if (upper.includes('FULLSTACK') || upper.includes('FULL STACK')) return 'Fullstack Developer';
    if (upper.includes('FRONTEND') || upper.includes('FRONT END')) return 'Frontend Developer';
    if (upper.includes('MOBILE') || upper.includes('ANDROID') || upper.includes('IOS') || upper.includes('FLUTTER')) return 'Mobile Developer';
    if (upper.includes('DEVOPS') || upper.includes('CLOUD')) return 'DevOps Engineer';
    if (upper.includes('DATA') || upper.includes('ANALYST')) return 'Data Engineer';
    if (upper.includes('AI') || upper.includes('MACHINE LEARNING')) return 'AI Engineer';
    if (upper.includes('QA') || upper.includes('QC') || upper.includes('TEST')) return 'QA Automation';
    if (upper.includes('BACKEND') || upper.includes('BACK END') || upper.includes('JAVA')) return 'Backend Developer';
    return pos;
  };

  const displayTargetPosition = normalizePosition(targetPosition);
  const displaySuggestedJob = normalizePosition(suggestedJob);

  // Kiểm tra độ tương thích giữa vị trí ứng tuyển mục tiêu và vị trí AI phân loại phù hợp nhất
  const cleanStr = (s: any) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const isCareerAligned = displaySuggestedJob
    ? cleanStr(displaySuggestedJob).includes(cleanStr(displayTargetPosition)) ||
      cleanStr(displayTargetPosition).includes(cleanStr(displaySuggestedJob))
    : true;

  const missingSkillsArr = Array.isArray(report?.missingSkills)
    ? report.missingSkills
    : typeof report?.missingSkills === 'string'
      ? [report.missingSkills]
      : [];

  const missingSkillsSnippet =
    missingSkillsArr.length > 0
      ? ` (${missingSkillsArr.slice(0, 3).join(', ')})`
      : '';

  // Phân tích chuyên sâu về năng lực tổng thể theo chuẩn thang điểm >=85, 70-84, <70 & Cấp bậc
  const getCoreAssessment = () => {
    if (overallScore >= 85) {
      return `Hồ sơ của bạn thể hiện nền tảng kỹ thuật rất vững chắc và độ tương thích cao với vị trí ${displayTargetPosition} ở cấp độ ${targetLevel}. Cấu trúc bố cục chuẩn mực, mật độ từ khóa chuyên ngành phong phú và các dự án có minh chứng thực tế rõ ràng, giúp hồ sơ có tính cạnh tranh vượt trội và sẵn sàng chinh phục các nhà tuyển dụng công nghệ hàng đầu.`;
    } else if (overallScore >= 70) {
      return `Hồ sơ có nền tảng tốt và đáp ứng được phần lớn yêu cầu cốt lõi của vị trí ${displayTargetPosition} (${targetLevel}). Tuy nhiên, để tối đa hóa tính cạnh tranh và gây ấn tượng mạnh mẽ với Hiring Manager, bạn cần gia tăng thêm chiều sâu thực chiến, làm nổi bật rõ vai trò cá nhân và trau dồi các kỹ năng công nghệ còn thiếu.`;
    } else {
      return `Hồ sơ hiện tại đang đối mặt với rủi ro cao bị các bộ lọc tự động loại bỏ trước khi đến tay hội đồng tuyển dụng. Nguyên nhân chính là do độ phủ từ khóa công nghệ trọng tâm còn hạn chế, các gạch đầu dòng mô tả dự án còn chung chung và chưa phản ánh đủ chiều sâu kỹ thuật theo chuẩn cấp bậc ${targetLevel}.`;
    }
  };

  // Phân tích định vị nghề nghiệp: Luôn đưa ra nhận định vị trí phù hợp dựa theo kỹ năng có trong CV
  const getCareerFitAnalysis = () => {
    if (!displaySuggestedJob) {
      return null;
    }

    if (!isCareerAligned) {
      return `Gợi ý định hướng nghề nghiệp: Qua phân tích toàn diện các kỹ năng và kinh nghiệm thực tế trong CV, hệ thống nhận định năng lực của bạn đang thể hiện thế mạnh nổi trội và phù hợp hơn với vị trí ${displaySuggestedJob} (các kỹ năng và dự án đã tích lũy chủ yếu xoay quanh mảng này). Nếu bạn vẫn mong muốn theo đuổi vị trí mục tiêu ${displayTargetPosition}, bạn nên chủ động trang bị thêm các công nghệ trọng tâm còn thiếu${missingSkillsSnippet} và bổ sung các dự án thực tế theo đúng định hướng này để tăng sức cạnh tranh trước nhà tuyển dụng.`;
    }

    return `Định hướng nghề nghiệp phù hợp: Dựa trên phân tích các kỹ năng công nghệ và kinh nghiệm thực tế có trong CV, hồ sơ của bạn thể hiện thế mạnh rõ nét và rất phù hợp với vị trí ${displaySuggestedJob}. Bộ kỹ năng hiện tại là điểm tựa vững chắc để bạn tự tin ứng tuyển vị trí này.`;
  };

  const coreText = getCoreAssessment();
  const careerFitText = getCareerFitAnalysis();

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-5">
      {/* Header */}
      <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40 shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              Nhận Xét & Đánh Giá Tổng Quan Hồ Sơ
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Phân tích chuyên sâu về tính cạnh tranh và mức độ sẵn sàng ứng tuyển thực tế
            </p>
          </div>
        </div>
      </div>

      {/* Main Commentary */}
      <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-4">
        {/* Core Readiness & Competitive Analysis */}
        <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed font-normal">
          {coreText}
        </p>

        {/* In-depth Career Fit & Position Alignment */}
        {careerFitText && (
          <div className="pt-3 border-t border-slate-200/70 dark:border-slate-700/70 flex items-start gap-2.5 text-sm sm:text-base text-slate-800 dark:text-slate-200">
            <Compass className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-1" />
            <p className="leading-relaxed">
              {careerFitText}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
