import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, RefreshCw } from 'lucide-react';
import { InterviewReport, InterviewSession } from '@/types';
import { interviewService } from '@/services/interviewService';
import { InterviewReportHeader } from '@/components/interview/report/InterviewReportHeader';
import { InterviewPillarsBreakdown } from '@/components/interview/report/InterviewPillarsBreakdown';
import { InterviewProgressionTracking } from '@/components/interview/report/InterviewProgressionTracking';
import { InterviewOverallAssessment } from '@/components/interview/report/InterviewOverallAssessment';
import { InterviewStrengthsWeaknesses } from '@/components/interview/report/InterviewStrengthsWeaknesses';
import { InterviewRecommendedResources } from '@/components/interview/report/InterviewRecommendedResources';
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
      document.exitFullscreen().catch(() => {});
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
            } catch (e) {}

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
        <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
        <div className="text-center space-y-1">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Đang tổng hợp báo cáo đánh giá phỏng vấn...
          </h2>
          <p className="text-xs text-slate-500">
            Vui lòng đợi giây lát trong khi hệ thống hoàn tất các phân tích năng lực
          </p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="max-w-md mx-auto my-16 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-black dark:border-slate-600 text-center space-y-4 animate-scaleUp">
        <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 mx-auto flex items-center justify-center">
          <AlertCircle className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Chưa có dữ liệu báo cáo</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {error || 'Vui lòng hoàn thành phiên phỏng vấn trước khi xem báo cáo.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/interview')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Về trang chủ phỏng vấn</span>
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      {/* 1. Header & Hero Scorecard Banner */}
      <InterviewReportHeader report={report} session={session} />

      {/* 2. Pillars Breakdown (100% Trọng số phỏng vấn & Tham chiếu CV) */}
      <InterviewPillarsBreakdown report={report} session={session} />

      {/* 3. Theo Dõi Tiến Bộ & Lịch Sử Luyện Tập (Progression Analytics) */}
      <InterviewProgressionTracking session={session} currentScore={report.overallScore} />

      {/* 4. Overall General Assessment */}
      <InterviewOverallAssessment report={report} session={session} />

      {/* 5. Điểm Mạnh Nổi Bật & Điểm Cần Hoàn Thiện */}
      <InterviewStrengthsWeaknesses
        strengths={report.strengths}
        weaknesses={report.weaknesses}
      />

      {/* 6. Gợi Ý Ôn Luyện Kiến Thức Chuyên Môn (Flashcards & Quizzes) */}
      <InterviewRecommendedResources session={session} />

      {/* 7. Question-by-Question Transcript (Chi Tiết Từng Câu Hỏi & Nhận Xét) */}
      <InterviewQuestionsTranscript questions={session?.questions} />
    </div>
  );
};
