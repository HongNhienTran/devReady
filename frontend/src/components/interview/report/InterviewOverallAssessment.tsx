import React from 'react';
import { Link } from 'react-router-dom';
import { InterviewReport, InterviewSession } from '@/types';
import {
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';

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
      label: 'Chưa Đạt Yêu Cầu',
      title: 'Chưa đáp ứng yêu cầu cho vị trí hiện tại',
      description:
        'Ưu tiên củng cố nền tảng kiến thức cốt lõi, luyện tập các bài tập thực hành và rèn luyện kỹ năng phân tích giải quyết vấn đề.',
      isPass: false,
    };
  };

  const verdict = getScoreVerdict(report.overallScore);

  const summaryContent =
    report.overallSummary && report.overallSummary.trim().length > 0
      ? report.overallSummary
      : `Ứng viên có hồ sơ phù hợp với vị trí ${session?.position || 'Kỹ sư phần mềm'} (${session?.level || 'Junior'}) nhưng kiến thức nền tảng và kỹ năng giải quyết vấn đề còn hạn chế. Cần thêm thời gian đào tạo và thực hành để đáp ứng yêu cầu công việc.`;

  const learningUrl = session?.position
    ? `/flashcards?search=${encodeURIComponent(session.position)}`
    : '/flashcards';

  const strengths = report.strengths || [];
  const weaknesses = report.weaknesses || [];
  const maxRows = Math.max(strengths.length, weaknesses.length);

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3.5">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Nhận Xét Chung
          </h2>
        </div>

        {/* Verdict Badge */}
        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300 border border-blue-100/80 dark:border-blue-900/40">
          Kết luận
        </span>
      </div>

      {/* Khung Nhận xét & Khuyến nghị (Kết hợp chung) */}
      <div
        className={`rounded-xl p-4 sm:p-5 space-y-3 border ${
          verdict.isPass
            ? 'bg-blue-50/40 dark:bg-blue-950/20 border-blue-200/80 dark:border-blue-900/40'
            : 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-200/80 dark:border-rose-900/40'
        }`}
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            {verdict.isPass ? (
              <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <h3
              className={`text-sm sm:text-base font-extrabold ${
                verdict.isPass ? 'text-blue-800 dark:text-blue-300' : 'text-rose-800 dark:text-rose-300'
              }`}
            >
              {verdict.title}
            </h3>
          </div>

          <Link
            to={learningUrl}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-blue-600 dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer shadow-xs"
          >
            <span>Xem lộ trình ôn tập</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Lời nhận xét */}
        <p className="text-sm sm:text-[15px] font-semibold text-slate-800 dark:text-slate-100 leading-relaxed whitespace-pre-wrap pl-7">
          {summaryContent}
        </p>

        {/* Khuyến nghị đưa vào chung với lời nhận xét */}
        <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800/80 pl-7 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-start gap-2">
          <span className="font-extrabold text-blue-700 dark:text-blue-400 shrink-0">
            Khuyến nghị:
          </span>
          <span className="leading-relaxed">{verdict.description}</span>
        </div>
      </div>

      {/* Bảng Điểm mạnh & Điểm yếu (Bảng 2 cột gọn gàng, không cầu kỳ) */}
      <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60">
              <th className="w-1/2 px-4 py-2.5 text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300 border-r border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Điểm mạnh ({strengths.length})</span>
                </div>
              </th>
              <th className="w-1/2 px-4 py-2.5 text-xs sm:text-sm font-bold text-amber-800 dark:text-amber-300">
                <div className="flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Điểm yếu / Cần hoàn thiện ({weaknesses.length})</span>
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900 text-xs sm:text-sm">
            {maxRows > 0 ? (
              Array.from({ length: maxRows }).map((_, idx) => (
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
              ))
            ) : (
              <tr>
                <td colSpan={2} className="px-4 py-4 text-center text-xs text-slate-500 italic">
                  Chưa ghi nhận điểm mạnh và điểm yếu cụ thể.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
