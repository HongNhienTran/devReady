import React from 'react';
import { Sparkles, MessageSquareQuote } from 'lucide-react';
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
        color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800',
        description: 'Ứng viên nắm rất vững các nguyên lý cốt lõi và có tư duy giải quyết vấn đề mạch lạc.',
      };
    }
    if (score >= 70) {
      return {
        label: 'Khá / Đạt chuẩn',
        color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800',
        description: 'Ứng viên đáp ứng tốt các yêu cầu kỹ thuật trọng tâm cho vị trí ứng tuyển.',
      };
    }
    return {
      label: 'Cần rèn luyện thêm',
      color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800',
      description: 'Ứng viên cần củng cố thêm kiến thức chuyên môn cốt lõi và rèn luyện kỹ năng thực chiến trước khi phỏng vấn chính thức.',
    };
  };

  const verdict = getScoreVerdict(report.overallScore);

  // Nhận xét chi tiết tổng hợp
  const summaryContent =
    report.overallSummary && report.overallSummary.trim().length > 0
      ? report.overallSummary
      : `Ứng viên đã hoàn thành buổi phỏng vấn đánh giá năng lực cho vị trí ${session?.position || 'Kỹ sư phần mềm'} (${session?.level || 'Junior'}). Nhìn chung, ứng viên thể hiện tinh thần cầu tiến, lắng nghe và có sự chuẩn bị. Cần tiếp tục đào sâu nguyên lý vận hành ngầm và thực hành giải thích phương án kỹ thuật theo cấu trúc rõ ràng để gia tăng sức thuyết phục trong các vòng phỏng vấn tiếp theo.`;

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            <Sparkles className="w-4 h-4" />
            <span>Đánh Giá Chuyên Sâu</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            Nhận Xét Chung Tổng Quát
          </h3>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Tổng hợp nhận định từ AI Interviewer về biểu hiện, năng lực và tiềm năng của ứng viên
          </p>
        </div>

        {/* Verdict Badge */}
        <div className="flex items-center gap-2">
          <span className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold border ${verdict.color}`}>
            Đánh giá: {verdict.label}
          </span>
        </div>
      </div>

      {/* Main Commentary Block */}
      <div className="relative rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
            <MessageSquareQuote className="w-5 h-5" />
          </div>
          <div className="space-y-2 flex-1">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
              Lời nhận xét từ Hội Đồng Tuyển Dụng AI:
            </h4>
            <p className="text-sm sm:text-base font-medium text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
              {summaryContent}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
