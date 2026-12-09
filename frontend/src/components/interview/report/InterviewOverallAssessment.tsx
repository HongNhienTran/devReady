import React from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle } from 'lucide-react';
import { InterviewReport, InterviewSession } from '@/types';

interface InterviewOverallAssessmentProps {
  report: InterviewReport;
  session?: InterviewSession | null;
}

export const InterviewOverallAssessment: React.FC<InterviewOverallAssessmentProps> = ({
  report,
}) => {
  const getScoreVerdict = (score: number) => {
    if (score >= 85) {
      return {
        label: 'Xuất sắc',
        title: 'Đáp ứng xuất sắc tiêu chí vị trí ứng tuyển',
        description:
          'Tiếp tục phát huy thế mạnh chuyên môn, chủ động tìm hiểu các bài toán kiến trúc hệ thống quy mô lớn hơn.',
        isPass: true,
        badgeClass:
          'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
      };
    }
    if (score >= 70) {
      return {
        label: 'Khá / Đạt chuẩn',
        title: 'Đáp ứng tốt yêu cầu cơ bản của vị trí',
        description:
          'Rèn luyện thêm kỹ năng giao tiếp có cấu trúc (STAR) và đào sâu các case-study thực tế để tạo sự bứt phá.',
        isPass: true,
        badgeClass:
          'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
      };
    }
    return {
      label: 'Cần củng cố thêm',
      title: 'Chưa đáp ứng yêu cầu cho vị trí hiện tại',
      description:
        'Ưu tiên củng cố nền tảng kiến thức cốt lõi, luyện tập các bài tập thực hành và rèn luyện kỹ năng phân tích giải quyết vấn đề.',
      isPass: false,
      badgeClass:
        'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
    };
  };

  const isZeroScoreSession = (report.overallScore ?? 0) <= 0;
  const verdict = getScoreVerdict(report.overallScore);

  const summaryContent =
    report.overallSummary && report.overallSummary.trim().length > 0
      ? report.overallSummary
      : 'Chưa có dữ liệu câu trả lời thực tế để tổng hợp nhận xét chung cho phiên phỏng vấn này.';

  const strengths = isZeroScoreSession ? [] : (report.strengths || []).slice(0, 2);
  const weaknesses = isZeroScoreSession ? [] : (report.weaknesses || []).slice(0, 2);
  const maxRows = Math.max(strengths.length, weaknesses.length);

  return (
    <section className="rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 border-b-[3px] border-b-slate-400/90 dark:border-slate-800 p-5 sm:p-6 shadow-[0_12px_28px_-6px_rgba(15,23,42,0.09),0_4px_12px_-3px_rgba(15,23,42,0.05)] hover:shadow-[0_18px_36px_-6px_rgba(15,23,42,0.13),0_8px_16px_-4px_rgba(15,23,42,0.07)] dark:shadow-none transition-all duration-200 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3.5">
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          Nhận Xét Chung
        </h2>
        <span
          className={`px-3 py-1 rounded-full text-xs font-bold border shrink-0 ${verdict.badgeClass}`}
        >
          {verdict.label}
        </span>
      </div>

      {/* Khung tóm tắt đánh giá (Đồng bộ ResumeGeneralAssessment) */}
      <div
        className={`rounded-xl p-4 sm:p-5 space-y-3 border ${
          verdict.isPass
            ? 'bg-blue-50/40 dark:bg-blue-950/20 border-2 border-blue-300/90 dark:border-blue-800/60'
            : 'bg-rose-50/40 dark:bg-rose-950/20 border-2 border-rose-300/90 dark:border-rose-800/60'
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
              verdict.isPass
                ? 'text-blue-800 dark:text-blue-300'
                : 'text-rose-800 dark:text-rose-300'
            }`}
          >
            {verdict.title}
          </h3>
        </div>

        <p className="text-sm sm:text-[15px] font-medium text-slate-800 dark:text-slate-100 leading-relaxed pl-7 whitespace-pre-wrap">
          {summaryContent}
        </p>
      </div>

      {/* Bảng Điểm mạnh & Điểm cần hoàn thiện (Đồng bộ ResumeGeneralAssessment) */}
      {maxRows > 0 ? (
        <div className="overflow-hidden rounded-xl border-2 border-slate-300 dark:border-slate-700">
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
                <tr
                  key={idx}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                >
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
      ) : (
        <div className="rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border-2 border-slate-300 dark:border-slate-700 px-4 py-3 text-sm text-slate-500 dark:text-slate-400 italic">
          Chưa ghi nhận điểm mạnh và điểm cần hoàn thiện cụ thể.
        </div>
      )}
    </section>
  );
};
