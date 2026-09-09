import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { resumeService, CvAnalysisResult } from '@/services/resumeService';
import { ResumeReportHeader } from '@/components/resume/report/ResumeReportHeader';
import { ResumeScoreOverview } from '@/components/resume/report/ResumeScoreOverview';
import { ResumeSkillsComparison } from '@/components/resume/report/ResumeSkillsComparison';
import { ResumeStrengthsWeaknesses } from '@/components/resume/report/ResumeStrengthsWeaknesses';
import { ResumeActionPlan } from '@/components/resume/report/ResumeActionPlan';
import { ResumeSuggestedQuestions } from '@/components/resume/report/ResumeSuggestedQuestions';
import { ArrowLeft } from 'lucide-react';

export const ResumeReportPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const [report, setReport] = useState<CvAnalysisResult | null>(
    (location.state as any)?.report || null
  );
  const [isLoading, setIsLoading] = useState<boolean>(!report);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Nếu chưa có report trong state (truy cập trực tiếp qua URL hoặc F5), tải từ API
    if (!report && id) {
      loadReport(id);
    }
  }, [id]);

  const loadReport = async (analysisId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await resumeService.getCandidateAnalysisHistory();
      if (res.data) {
        const found = res.data.find((item) => item.id === analysisId);
        if (found) {
          setReport(found);
        } else {
          setError('Không tìm thấy báo cáo đánh giá CV này hoặc bạn không có quyền truy cập.');
        }
      }
    } catch (err: any) {
      console.error('Lỗi khi tải báo cáo CV:', err);
      setError('Có lỗi xảy ra khi tải dữ liệu báo cáo đánh giá CV.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-10 h-10 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
          Đang tải chi tiết báo cáo đánh giá CV...
        </p>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-5">
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {error || 'Không tìm thấy báo cáo'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Báo cáo này có thể đã bị xóa hoặc đường dẫn không hợp lệ.
          </p>
          <button
            type="button"
            onClick={() => navigate('/resume')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại trang Đánh Giá CV</span>
          </button>
        </div>
      </div>
    );
  }

  const handleOpenStudio = () => {
    if (!report) return;
    navigate(`/resume/editor/${report.cvId || report.id}`, { state: { report } });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 animate-fadeIn">
      
      {/* Top Breadcrumb & Back Action (Tách riêng ngoài component tương tự InterviewReportPage) */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('/resume')}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại trang Đánh Giá CV</span>
        </button>
      </div>

      {/* 1. Header with Title & Actions */}
      <ResumeReportHeader
        report={report}
        onOpenStudio={handleOpenStudio}
      />

      {/* 2. ATS Score Overview & Breakdown */}
      <ResumeScoreOverview report={report} />

      {/* 3. Skills Gap Analysis */}
      <ResumeSkillsComparison
        matchedSkills={report.matchedSkills}
        missingSkills={report.missingSkills}
      />

      {/* 4. Strengths & Weaknesses */}
      <ResumeStrengthsWeaknesses
        strengths={report.strengths}
        weaknesses={report.weaknesses}
      />

      {/* 5. Suggestions & Google XYZ Rewrites */}
      <ResumeActionPlan
        suggestions={report.suggestions}
        bulletPointRewrites={report.bulletPointRewrites}
        onOpenStudio={handleOpenStudio}
      />

      {/* 6. Interview Questions Derived from CV */}
      <ResumeSuggestedQuestions
        questions={report.suggestedQuestions}
      />
    </div>
  );
};
