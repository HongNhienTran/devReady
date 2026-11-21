import React from 'react';
import { CvAnalysisResult } from '@/services/resumeService';
import { CheckCircle2, AlertCircle, AlertTriangle, Compass } from 'lucide-react';

interface ResumeGeneralAssessmentProps {
  report: CvAnalysisResult;
}

export const ResumeGeneralAssessment: React.FC<ResumeGeneralAssessmentProps> = ({ report }) => {
  const overallScore = Math.round(Number(report?.overallScore) || 0);
  const targetPosition = String(report?.targetPosition || 'Vị trí chuyên môn');
  const targetLevel = String(report?.targetLevel || 'Fresher');
  const suggestedJob = typeof report?.suggestedJob === 'string' ? report.suggestedJob.trim() : '';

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

  const getVerdict = () => {
    if (overallScore >= 85) {
      return {
        title: 'Hồ sơ đạt chuẩn ATS cao và rất cạnh tranh',
        isPass: true,
        text: `Hồ sơ của bạn thể hiện nền tảng kỹ thuật vững chắc và độ tương thích cao với vị trí ${displayTargetPosition} ở cấp độ ${targetLevel}. Cấu trúc bố cục chuẩn mực, mật độ từ khóa chuyên ngành phong phú và các dự án có minh chứng thực tế rõ ràng.`,
      };
    }
    if (overallScore >= 70) {
      return {
        title: 'Hồ sơ đạt nền tảng tốt, có thể tối ưu thêm để nổi bật',
        isPass: true,
        text: `Hồ sơ đáp ứng phần lớn yêu cầu cốt lõi của vị trí ${displayTargetPosition} (${targetLevel}). Để tăng tỷ lệ qua vòng lọc hồ sơ, bạn nên bổ sung thêm số liệu kết quả đo lường cho từng dự án và các từ khóa kỹ năng còn thiếu.`,
      };
    }
    return {
      title: 'Hồ sơ cần cải thiện để vượt qua bộ lọc ATS',
      isPass: false,
      text: `Hồ sơ hiện có nguy cơ bị bộ lọc ATS đánh giá thấp do độ phủ từ khóa chuyên môn còn hạn chế hoặc các gạch đầu dòng mô tả dự án chưa làm rõ đóng góp kỹ thuật theo cấp bậc ${targetLevel}.`,
    };
  };

  const getCareerFitAnalysis = () => {
    if (!displaySuggestedJob) return null;
    if (!isCareerAligned) {
      return `Gợi ý định hướng nghề nghiệp: Qua phân tích kỹ năng và dự án trong CV, hồ sơ của bạn hiện đang nghiêng nhiều hơn về hướng ${displaySuggestedJob}. Nếu tiếp tục ứng tuyển ${displayTargetPosition}, bạn nên bổ sung thêm các kỹ năng trọng tâm còn thiếu${missingSkillsSnippet}.`;
    }
    return `Định hướng nghề nghiệp phù hợp: Bộ kỹ năng và dự án thực tế trong CV hoàn toàn tương thích với vị trí ${displaySuggestedJob}.`;
  };

  const verdict = getVerdict();
  const careerFitText = getCareerFitAnalysis();

  const strengths = (Array.isArray(report?.strengths) ? report.strengths : []).filter(Boolean).slice(0, 4);
  const weaknesses = (Array.isArray(report?.weaknesses) ? report.weaknesses : []).filter(Boolean).slice(0, 4);
  const maxRows = Math.max(strengths.length, weaknesses.length);

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/95 border-b-[3px] border-b-slate-300/90 dark:border-slate-800 p-5 sm:p-6 shadow-[0_12px_28px_-6px_rgba(15,23,42,0.09),0_4px_12px_-3px_rgba(15,23,42,0.05)] hover:shadow-[0_18px_36px_-6px_rgba(15,23,42,0.13),0_8px_16px_-4px_rgba(15,23,42,0.07)] dark:shadow-none transition-all duration-200 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3.5">
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          Nhận Xét Chung
        </h2>
      </div>

      {/* Khung Nhận xét & Định hướng nghề nghiệp */}
      <div
        className={`rounded-xl p-4 sm:p-5 space-y-3 border ${
          verdict.isPass
            ? 'bg-blue-50/40 dark:bg-blue-950/20 border-blue-200/80 dark:border-blue-900/40'
            : 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-200/80 dark:border-rose-900/40'
        }`}
      >
        <div className="flex items-center gap-2">
          {verdict.isPass ? (
            <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          )}
          <h3
            className={`text-base sm:text-lg font-extrabold ${
              verdict.isPass ? 'text-blue-800 dark:text-blue-300' : 'text-rose-800 dark:text-rose-300'
            }`}
          >
            {verdict.title}
          </h3>
        </div>

        <p className="text-sm sm:text-[15px] font-semibold text-slate-800 dark:text-slate-100 leading-relaxed pl-7">
          {verdict.text}
        </p>

        {careerFitText && (
          <div className="pt-3 mt-1 border-t border-slate-200/70 dark:border-slate-700/60 flex items-start gap-2 pl-7 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
            <Compass className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed font-medium">{careerFitText}</p>
          </div>
        )}
      </div>

      {/* Bảng Điểm mạnh & Điểm cần hoàn thiện (Đồng bộ InterviewOverallAssessment) */}
      {maxRows > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60">
                <th className="w-1/2 px-4 py-3 text-sm sm:text-base font-bold text-emerald-800 dark:text-emerald-300 border-r border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Điểm mạnh nổi bật</span>
                  </div>
                </th>
                <th className="w-1/2 px-4 py-3 text-sm sm:text-base font-bold text-amber-800 dark:text-amber-300">
                  <div className="flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Cần hoàn thiện thêm</span>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900 text-xs sm:text-sm">
              {Array.from({ length: maxRows }).map((_, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="w-1/2 px-4 py-3 align-top border-r border-slate-200 dark:border-slate-800">
                    {strengths[idx] ? (
                      <div className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-2" />
                        <span className="font-semibold text-slate-800 dark:text-slate-200 leading-relaxed">
                          {strengths[idx]}
                        </span>
                      </div>
                    ) : (
                      <span className="text-slate-400 text-xs italic">—</span>
                    )}
                  </td>
                  <td className="w-1/2 px-4 py-3 align-top">
                    {weaknesses[idx] ? (
                      <div className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-2" />
                        <span className="font-semibold text-slate-800 dark:text-slate-200 leading-relaxed">
                          {weaknesses[idx]}
                        </span>
                      </div>
                    ) : (
                      <span className="text-slate-400 text-xs italic">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
