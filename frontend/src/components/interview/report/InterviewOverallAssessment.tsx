import React from 'react';
import { Sparkles, MessageSquareQuote, Award, CheckCircle2, TrendingUp, Lightbulb } from 'lucide-react';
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
        label: 'Tốt / Đạt chuẩn',
        color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800',
        description: 'Ứng viên đáp ứng tốt các yêu cầu kỹ thuật trọng tâm cho vị trí ứng tuyển.',
      };
    }
    if (score >= 50) {
      return {
        label: 'Tiềm năng - Cần rèn luyện thêm',
        color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800',
        description: 'Ứng viên hiểu kiến thức căn bản nhưng cần trau dồi thêm kinh nghiệm thực chiến và bẫy kỹ thuật.',
      };
    }
    return {
      label: 'Cần củng cố kiến thức',
      color: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800',
      description: 'Ứng viên cần bổ sung nền tảng chuyên môn vững chắc trước khi tham gia phỏng vấn thực tế.',
    };
  };

  const verdict = getScoreVerdict(report.overallScore);

  // Nhận xét chi tiết tổng hợp
  const summaryContent =
    report.overallSummary && report.overallSummary.trim().length > 0
      ? report.overallSummary
      : `Ứng viên đã hoàn thành buổi phỏng vấn đánh giá năng lực cho vị trí ${session?.position || 'Kỹ sư phần mềm'} (${session?.level || 'Junior'}). Nhìn chung, ứng viên thể hiện tinh thần cầu tiến, lắng nghe và có sự chuẩn bị. Cần tiếp tục đào sâu nguyên lý vận hành ngầm và thực hành giải thích phương án kỹ thuật theo cấu trúc rõ ràng để gia tăng sức thuyết phục trong các vòng phỏng vấn tiếp theo.`;

  const isVideo = session?.mode === 'VIDEO_CALL';
  const hasCv = report.cvScore !== undefined && report.cvScore !== null;
  const gridColsClass = isVideo || hasCv ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2';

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

      {/* Key Highlights Grid */}
      <div className={`grid ${gridColsClass} gap-4 pt-1`}>
        {/* Highlight 1: Chuyên môn kỹ thuật */}
        <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
            <Award className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Năng lực Chuyên môn</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {report.technicalScore || 0}
            </span>
            <span className="text-xs text-slate-400 font-medium">/100</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
            Độ chuẩn xác kiến thức nền tảng và cách áp dụng công nghệ thực tế.
          </p>
        </div>

        {/* Highlight 2: Tư duy giải quyết vấn đề */}
        <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
            <TrendingUp className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Tư duy Xử lý Tình huống</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {report.problemSolvingScore || 0}
            </span>
            <span className="text-xs text-slate-400 font-medium">/100</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
            Khả năng bóc tách vấn đề, nhận diện rủi ro và đề xuất giải pháp tối ưu.
          </p>
        </div>

        {/* Highlight 3: Phân theo chế độ Video hoặc Chat */}
        {isVideo ? (
          <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Giao tiếp & Tác phong</span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {report.communicationScore || 0}
              </span>
              <span className="text-xs text-slate-400 font-medium">/100</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
              Tính mạch lạc, thái độ tự tin, tác phong chuyên nghiệp trong suốt buổi phỏng vấn.
            </p>
          </div>
        ) : hasCv ? (
          <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Độ tương thích CV (ATS)</span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {Math.round(report.cvScore || 80)}
              </span>
              <span className="text-xs text-slate-400 font-medium">/100</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
              Độ khớp kỹ năng, kinh nghiệm và tính xác thực giữa hồ sơ CV và nội dung phỏng vấn.
            </p>
          </div>
        ) : null}
      </div>

      {/* Advice / Career Orientation Note */}
      <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-800/40 text-amber-800 dark:text-amber-300 text-xs sm:text-sm">
        <Lightbulb className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <strong className="font-bold">Định hướng cải thiện: </strong>
          <span>
            {verdict.description} Hãy tiếp tục luyện tập các câu hỏi phản biện chuyên sâu và củng cố giải thích nguyên lý theo cấu trúc bài bản để tự tin chinh phục nhà tuyển dụng.
          </span>
        </div>
      </div>
    </div>
  );
};
