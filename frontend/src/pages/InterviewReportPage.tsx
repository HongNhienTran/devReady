import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { InterviewReport, InterviewSession } from '@/types';
import { interviewService } from '@/services/interviewService';
import { InterviewReportHeader } from '@/components/interview/report/InterviewReportHeader';
import { InterviewPillarsBreakdown } from '@/components/interview/report/InterviewPillarsBreakdown';
import { InterviewVideoProctoringAssessment } from '@/components/interview/report/InterviewVideoProctoringAssessment';
import { InterviewProgressionTracking } from '@/components/interview/report/InterviewProgressionTracking';
import { InterviewOverallAssessment } from '@/components/interview/report/InterviewOverallAssessment';
import { InterviewCvReferenceCard } from '@/components/interview/report/InterviewCvReferenceCard';
import { InterviewQuestionsTranscript } from '@/components/interview/report/InterviewQuestionsTranscript';

export const InterviewReportPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [report, setReport] = useState<InterviewReport | null>(null);
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Tự động thoát khỏi chế độ toàn màn hình (F11) khi về trang báo cáo
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => { });
    }
  }, []);

  useEffect(() => {
    const fetchReportAndSession = async () => {
      if (!id) return;
      setIsLoading(true);
      setError(null);
      try {
        // 1. Fetch Session Data first
        const sessionData = await interviewService.getInterviewSession(id);
        setSession(sessionData);

        // 2. Fetch Report Data, or auto-generate if session has questions answered
        let reportData: InterviewReport | null = null;
        try {
          reportData = await interviewService.getInterviewReport(id);
        } catch (reportErr: any) {
          // Chỉ tự động hoàn tất nếu phiên phỏng vấn đã được đánh dấu COMPLETED nhưng chưa tổng hợp báo cáo
          if (sessionData && sessionData.status === 'COMPLETED') {
            const isText = sessionData.mode === 'TEXT_CHAT';
            let savedFocus = 95;
            let savedAttire = 96;
            try {
              const f = sessionStorage.getItem(`devready_focus_${id}`);
              const kf = sessionStorage.getItem(`devready_kiosk_focus_${id}`);
              const a = sessionStorage.getItem(`devready_attire_${id}`);
              const numF = f ? parseFloat(f) : 100;
              const numKf = kf ? parseFloat(kf) : 100;
              savedFocus = Math.min(numF, numKf);
              if (a) savedAttire = parseFloat(a);
            } catch (e) { }

            reportData = await interviewService.finishInterview(
              id,
              isText
                ? { focusScore: 0, attireScore: 0 }
                : { focusScore: Math.round(savedFocus), attireScore: Math.round(savedAttire) }
            );
          } else if (sessionData && sessionData.status !== 'COMPLETED') {
            // Nếu phiên vẫn đang trong quá trình thực hiện, chuyển về phòng phỏng vấn
            navigate(`/interview/room/${id}`, { replace: true });
            return;
          }
        }

        if (reportData) {
          setReport(reportData);
        }
      } catch (err: any) {
        setError(err?.response?.data?.message || 'Chưa thể tải báo cáo đánh giá.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchReportAndSession();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 animate-fadeIn">
        <Loader2 className="w-7 h-7 text-[#2563EB] animate-spin" />
        <div className="text-center space-y-1">
          <h2 className="text-base font-bold text-[#10233F] dark:text-white">
            Đang tổng hợp báo cáo đánh giá phỏng vấn...
          </h2>
          <p className="text-xs text-[#556D8C] dark:text-slate-400">
            Vui lòng đợi giây lát trong khi hệ thống hoàn tất các phân tích năng lực
          </p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="max-w-md mx-auto my-16 p-6 rounded-2xl bg-[#F9FBFF] dark:bg-slate-900 border border-[#D8E4F3] dark:border-slate-800 text-center space-y-4 animate-scaleUp">
        <div className="space-y-1.5">
          <h3 className="text-base font-bold text-[#10233F] dark:text-white">Chưa có dữ liệu báo cáo</h3>
          <p className="text-sm text-[#556D8C] dark:text-slate-400 leading-relaxed">
            {error || 'Vui lòng hoàn thành phiên phỏng vấn trước khi xem báo cáo.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/interview')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E8F0FC] hover:bg-[#DCE8FA] dark:bg-slate-800 text-xs font-semibold text-[#1B4B99] dark:text-slate-200 border border-[#CFE0F6] dark:border-slate-700 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Về trang chủ phỏng vấn</span>
        </button>
      </div>
    );
  }

  const isVideo =
    session?.mode === 'VIDEO_CALL' ||
    Boolean(report && report.focusScore && report.focusScore > 0) ||
    Boolean(report && report.attireScore && report.attireScore > 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5 animate-fadeIn">
      {/* 1. Header & Điểm tổng thể */}
      <InterviewReportHeader report={report} session={session} />

      {/* 2. Nhận xét chung + Điểm mạnh / Cần hoàn thiện */}
      <InterviewOverallAssessment report={report} session={session} />

      {/* 3. Đánh giá chi tiết các trụ cột năng lực */}
      <InterviewPillarsBreakdown report={report} session={session} />
      {isVideo && <InterviewVideoProctoringAssessment report={report} session={session} />}

      {/* 4. Chi tiết từng câu hỏi & Khung STAR */}
      <InterviewQuestionsTranscript
        sessionId={session?.id}
        position={session?.position}
        level={session?.level}
        questions={session?.questions}
      />

      {/* 5. Tiến trình qua các buổi luyện tập */}
      <InterviewProgressionTracking session={session} currentScore={report.overallScore} />

      {/* 6. Hồ sơ CV tham chiếu */}
      <InterviewCvReferenceCard report={report} session={session} />
    </div>
  );
};
