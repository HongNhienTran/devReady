import React from 'react';
import { Bot, FileCheck, GraduationCap, CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { CandidateDetailItem } from '@/types';

interface CandidateDetailStatsSectionProps {
  candidate: CandidateDetailItem;
  onOpenReengageModal: () => void;
}

export const CandidateDetailStatsSection: React.FC<CandidateDetailStatsSectionProps> = ({
  candidate,
  onOpenReengageModal,
}) => {
  const stats = candidate.stats || {
    totalInterviews: candidate.totalInterviews || candidate.interviews?.length || 0,
    completedInterviews:
      candidate.interviews?.filter((i) => i.status === 'COMPLETED').length || 0,
    avgInterviewScore: null,
    totalCvEvaluations: candidate.totalCvEvaluations || candidate.cvs?.length || 0,
    bestAtsScore:
      candidate.cvs && candidate.cvs.length > 0
        ? Math.max(...candidate.cvs.map((c) => c.matchScore || 0))
        : null,
    completedQuizzes: 0,
    avgQuizScore: null,
    masteredFlashcards: 0,
  };

  // Tài khoản đã xác thực email (tồn tại trong auth_accounts hoặc status khác INACTIVE)
  const isActivated =
    candidate.emailVerified ??
    (candidate.status !== 'INACTIVE');

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
      {/* Stat 1: AI Mock Interviews */}
      <div className="bg-blue-50 rounded-2xl border-2 border-blue-300 p-6 shadow-xs hover:border-blue-200 transition flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Phiên phỏng vấn AI
            </span>
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 border">
              <Bot className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-3.5 flex items-baseline justify-between">
            <span className="text-3xl font-black text-slate-900 tracking-tight">
              {stats.totalInterviews}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold">
              {stats.completedInterviews} hoàn thành
            </span>
          </div>
        </div>
        <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="font-medium text-slate-600">Điểm AI trung bình:</span>
          <span className="font-bold text-slate-900">
            {stats.avgInterviewScore !== null && stats.avgInterviewScore !== undefined
              ? `${Math.round(stats.avgInterviewScore * 10) / 10} / 100`
              : 'Chưa có điểm'}
          </span>
        </div>
      </div>

      {/* Stat 2: CV ATS Evaluations */}
      <div className="rounded-2xl bg-orange-50 border-2 border-orange-300 p-6 shadow-xs hover:border-blue-200 transition flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Lượt phân tích CV (ATS)
            </span>
            <div className="p-2.5 rounded-xl bg-orange-50 text-orange-600 ">
              <FileCheck className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-3.5 flex items-baseline justify-between">
            <span className="text-3xl font-black text-slate-900 tracking-tight">
              {stats.totalCvEvaluations}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200 text-xs font-bold">
              {stats.bestAtsScore !== null && stats.bestAtsScore !== undefined
                ? `Cao nhất: ${stats.bestAtsScore}%`
                : '0 hồ sơ'}
            </span>
          </div>
        </div>
        <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="font-medium text-slate-600">Độ khớp JD mục tiêu:</span>
          <span className="font-bold text-slate-900">
            {stats.bestAtsScore !== null && stats.bestAtsScore !== undefined
              ? stats.bestAtsScore >= 70
                ? 'Đạt chuẩn ứng tuyển'
                : 'Cần tối ưu thêm'
              : 'Chưa tải CV lên'}
          </span>
        </div>
      </div>

      {/* Stat 3: Learning Activity (Quiz & Flashcards) */}
      <div className="bg-purple-50 rounded-2xl border-2 border-purple-300 p-6 shadow-xs hover:border-blue-200 transition flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Học tập & Ôn luyện
            </span>
            <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 ">
              <GraduationCap className="w-4.5 h-4.5" />
            </div>
          </div>

          <div className="mt-3.5 space-y-3">
            {/* Quiz Attempt Summary */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-700">Bộ đề Quiz đã làm</p>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                  {stats.avgQuizScore !== null && stats.avgQuizScore !== undefined
                    ? `Điểm TB: ${Math.round(stats.avgQuizScore * 10) / 10}%`
                    : 'Chưa làm bài'}
                </p>
              </div>
              <span className="text-2xl font-black text-slate-900 tracking-tight">
                {stats.completedQuizzes}
              </span>
            </div>

            <div className="border-t border-slate-100" />

            {/* Flashcard Mastered Summary */}
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-700">Flashcard đã thành thạo</p>
              <span className="text-2xl font-black text-slate-900 tracking-tight">
                {stats.masteredFlashcards}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stat 4: Account Activation Status (Email Verification) & Email Trigger */}
      <div className="bg-emerald-50 rounded-2xl border-2 border-emerald-300 p-6 shadow-xs hover:border-blue-200 transition flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Trạng thái xác thực tài khoản
            </span>
            <div
              className={`p-2.5 ${isActivated
                ? 'bg-emerald-50 text-emerald-600 '
                : 'bg-amber-50 text-amber-600 '
                }`}
            >
              {isActivated ? (
                <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600" />
              ) : (
                <AlertCircle className="w-4.5 h-4.5 text-amber-600" />
              )}
            </div>
          </div>

          <div className="mt-3.5">
            <span
              className={`text-xl sm:text-2xl font-black tracking-tight ${isActivated ? 'text-emerald-700' : 'text-amber-700'
                }`}
            >
              {isActivated ? 'Đã kích hoạt' : 'Chưa kích hoạt'}
            </span>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              {isActivated
                ? 'Tài khoản đã xác thực email thành công và đang hoạt động.'
                : 'Tài khoản chưa hoàn tất xác thực email đăng ký.'}
            </p>
          </div>
        </div>

        {/* Action Button to Send Intro/Reminder Email */}
        {!isActivated && <div className="mt-4 pt-3.5 border-t border-slate-100">
          <button
            type="button"
            onClick={onOpenReengageModal}
            className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition shadow-xs cursor-pointer ${!isActivated
              ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 border-amber-600'
              : 'bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200'
              }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Gửi email kích hoạt tài khoản</span>
          </button>
        </div>}
      </div>
    </section>
  );
};
