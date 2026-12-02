import React from 'react';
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
      };
    }
    if (score >= 70) {
      return {
        label: 'Khá / Đạt chuẩn',
        title: 'Đáp ứng tốt yêu cầu cơ bản của vị trí',
        description:
          'Rèn luyện thêm kỹ năng giao tiếp có cấu trúc (STAR) và đào sâu các case-study thực tế để tạo sự bứt phá.',
        isPass: true,
      };
    }
    return {
      label: 'Cần củng cố thêm',
      title: 'Chưa đáp ứng yêu cầu cho vị trí hiện tại',
      description:
        'Ưu tiên củng cố nền tảng kiến thức cốt lõi, luyện tập các bài tập thực hành và rèn luyện kỹ năng phân tích giải quyết vấn đề.',
      isPass: false,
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
  const hasFeedbackItems = strengths.length > 0 || weaknesses.length > 0;

  return (
    <section className="rounded-2xl bg-[#F9FBFF] dark:bg-slate-900 border-2 border-[#ADCCF0]  dark:border-slate-800 p-5 sm:p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg sm:text-xl font-bold text-[#10233F] dark:text-slate-100 tracking-tight">
          Nhận xét chung
        </h2>
        <span
          className={`px-2.5 py-0.5 rounded-md text-xs font-semibold border ${verdict.isPass
            ? 'bg-[#E6EFFB] dark:bg-blue-950/50 text-[#1D4B94] dark:text-blue-300 border-[#CFE0F6] dark:border-blue-800'
            : 'bg-[#F5F1E4] dark:bg-amber-950/40 text-[#6E561B] dark:text-amber-300 border-[#E5DCC4] dark:border-amber-800'
            }`}
        >
          {verdict.label}
        </span>
      </div>

      {/* Khung tóm tắt đánh giá */}
      <div
        className={`rounded-xl p-4 sm:p-5 space-y-2.5 border ${verdict.isPass
          ? 'bg-[#EDF4FC] dark:bg-blue-950/20 border-[#D5E4F7] dark:border-blue-900/40'
          : 'bg-[#F7F3EB] dark:bg-amber-950/20 border-[#E6DEC8] dark:border-amber-900/40'
          }`}
      >
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className={`w-1 h-4 rounded-full shrink-0 ${verdict.isPass ? 'bg-[#2563EB]' : 'bg-[#B5892E]'
              }`}
          />
          <h3
            className={`text-base font-bold ${verdict.isPass
              ? 'text-[#163F82] dark:text-blue-300'
              : 'text-[#6B5319] dark:text-amber-300'
              }`}
          >
            {verdict.title}
          </h3>
        </div>

        <p className="text-[15px] sm:text-base font-normal text-[#1F3352] dark:text-slate-200 leading-7 whitespace-pre-wrap">
          {summaryContent}
        </p>
      </div>

      {/* Lưới 2 cột Điểm mạnh / Cần hoàn thiện (Tự động xếp 1 cột trên mobile) */}
      {hasFeedbackItems ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Điểm mạnh */}
          <div className="rounded-xl bg-[#D0E4FB] dark:bg-slate-800/50 border border-[#A5C2E4] dark:border-slate-800 p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="w-1 h-3.5 rounded-full bg-[#2563EB] shrink-0" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C4B8F] dark:text-blue-300">
                Điểm mạnh
              </h3>
            </div>
            {strengths.length > 0 ? (
              <ul className="space-y-2">
                {strengths.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-[15px] font-normal text-[#1F3352] dark:text-slate-200 leading-7"
                  >
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-[#2563EB] shrink-0 mt-2.5"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm italic text-[#556D8C] dark:text-slate-400">
                Chưa ghi nhận điểm mạnh nổi bật.
              </p>
            )}
          </div>

          {/* Cần hoàn thiện */}
          <div className="rounded-xl bg-[#F4EFD7] dark:bg-slate-800/50 border border-[#E3DFD1] dark:border-slate-800 p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="w-1 h-3.5 rounded-full bg-[#B5892E] shrink-0" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B5722] dark:text-amber-300">
                Cần hoàn thiện
              </h3>
            </div>
            {weaknesses.length > 0 ? (
              <ul className="space-y-2">
                {weaknesses.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-[15px] font-normal text-[#1F3352] dark:text-slate-200 leading-7"
                  >
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-[#B5892E] shrink-0 mt-2.5"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm italic text-[#556D8C] dark:text-slate-400">
                Không có điểm hạn chế lớn được ghi nhận.
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-xl bg-[#F2F6FC] dark:bg-slate-800/40 border border-[#DCE7F5] dark:border-slate-800 px-4 py-3 text-sm text-[#556D8C] dark:text-slate-400 italic">
          Chưa ghi nhận điểm mạnh và điểm cần hoàn thiện cụ thể.
        </div>
      )}
    </section>
  );
};
