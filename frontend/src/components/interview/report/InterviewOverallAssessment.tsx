import React from 'react';
import { InterviewReport, InterviewSession } from '@/types';

interface InterviewOverallAssessmentProps {
  report: InterviewReport;
  session?: InterviewSession | null;
}

export const InterviewOverallAssessment: React.FC<InterviewOverallAssessmentProps> = ({
  report,
  session,
}) => {
  const getScoreVerdict = (score: number) => {
    if (score >= 85) {
      return {
        label: 'Xuất sắc',
        badgeClass: 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800',
        title: 'Mức độ sẵn sàng: Rất cao',
        description:
          'Ứng viên nắm rất vững các nguyên lý cốt lõi, phản xạ tư duy mạch lạc và đáp ứng vượt trội các tiêu chí chuyên môn của vị trí.',
      };
    }
    if (score >= 70) {
      return {
        label: 'Khá / Đạt chuẩn',
        badgeClass: 'text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800',
        title: 'Mức độ sẵn sàng: Đạt yêu cầu cơ bản',
        description:
          'Ứng viên đáp ứng tốt các yêu cầu kỹ thuật trọng tâm cho vị trí ứng tuyển. Cần rèn luyện thêm cách diễn đạt có cấu trúc để tạo ấn tượng tốt hơn.',
      };
    }
    return {
      label: 'Cần rèn luyện thêm',
      badgeClass: 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800',
      title: 'Mức độ sẵn sàng: Cần củng cố kiến thức',
      description:
        'Ứng viên cần củng cố thêm kiến thức chuyên môn cốt lõi và rèn luyện kỹ năng giải quyết tình huống kỹ thuật trước khi bước vào các đợt phỏng vấn chính thức.',
    };
  };

  const verdict = getScoreVerdict(report.overallScore);

  const summaryContent =
    report.overallSummary && report.overallSummary.trim().length > 0
      ? report.overallSummary
      : `Ứng viên đã hoàn thành buổi phỏng vấn đánh giá năng lực cho vị trí ${session?.position || 'Kỹ sư phần mềm'} (${session?.level || 'Junior'}). Nhìn chung, ứng viên thể hiện tinh thần cầu tiến, lắng nghe và có sự chuẩn bị. Cần tiếp tục đào sâu nguyên lý vận hành ngầm và thực hành giải thích phương án kỹ thuật theo cấu trúc rõ ràng để gia tăng sức thuyết phục trong các vòng phỏng vấn tiếp theo.`;

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-black dark:border-slate-600 p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-700 pb-5">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Nhận Xét Chung Tổng Quát
        </h2>

        {/* Verdict Badge */}
        <div className="shrink-0">
          <span className={`inline-flex items-center px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border ${verdict.badgeClass}`}>
            Xếp loại: {verdict.label}
          </span>
        </div>
      </div>

      {/* Unified Feedback Frame */}
      <div className="rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-700 p-5 sm:p-6 space-y-3.5">
        <p className="text-sm sm:text-base font-medium text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
          {summaryContent}
        </p>

        <div className="pt-3 border-t border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
          <strong className="text-slate-900 dark:text-white font-bold">{verdict.title}: </strong>
          {verdict.description}
        </div>
      </div>
    </div>
  );
};

