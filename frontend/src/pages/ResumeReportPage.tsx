import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { resumeService, CvAnalysisResult } from '@/services/resumeService';
import { ResumeReportHeader } from '@/components/resume/report/ResumeReportHeader';
import { ResumeScoreOverview } from '@/components/resume/report/ResumeScoreOverview';
import { ResumeSkillsComparison } from '@/components/resume/report/ResumeSkillsComparison';
import { ResumeActionPlan } from '@/components/resume/report/ResumeActionPlan';
import { ResumeGeneralAssessment } from '@/components/resume/report/ResumeGeneralAssessment';
import { ResumeSuggestedQuestions } from '@/components/resume/report/ResumeSuggestedQuestions';
import { ArrowLeft } from 'lucide-react';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';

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
    const stateReport = (location.state as any)?.report;
    if (stateReport && (stateReport.id === id || stateReport.cvId === id)) {
      setReport(stateReport);
      setIsLoading(false);
      setError(null);
    } else if (id) {
      loadReport(id);
    }
  }, [id, location.state]);

  const loadReport = async (analysisId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await resumeService.getCandidateAnalysisHistory();
      const list = res?.data || (Array.isArray(res) ? (res as any) : []);
      if (list && list.length > 0) {
        const found = list.find((item: any) => item.id === analysisId || item.cvId === analysisId);
        if (found) {
          setReport(found);
          return;
        }
      }

      // Thử tìm theo danh sách phân tích của CV nếu param truyền vào là cvId
      try {
        const cvAnalyses = await resumeService.getCvAnalyses(analysisId);
        const cvList = cvAnalyses?.data || (Array.isArray(cvAnalyses) ? (cvAnalyses as any) : []);
        if (cvList && cvList.length > 0) {
          setReport(cvList[0]);
          return;
        }
      } catch {
        // bỏ qua nếu analysisId không phải cvId
      }

      setError('Không tìm thấy báo cáo đánh giá CV này hoặc bạn không có quyền truy cập.');
    } catch (err: any) {
      console.error('Lỗi khi tải báo cáo CV:', err);
      setError('Có lỗi xảy ra khi tải dữ liệu báo cáo đánh giá CV.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-4">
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

  const locationJd = (location.state as any)?.jobDescription || (location.state as any)?.report?.jobDescription || '';

  // Chuẩn hóa dữ liệu an toàn tuyệt đối tránh mọi runtime exception
  const safeReport: CvAnalysisResult = {
    ...report,
    jobDescription: locationJd || report.jobDescription || '',
    targetPosition: String(report.targetPosition || 'Vị trí chuyên môn'),
    targetLevel: String(report.targetLevel || 'Fresher'),
    targetTechStack: String(report.targetTechStack || ''),
    suggestedJob: typeof report.suggestedJob === 'string' ? report.suggestedJob : '',
    overallScore: Math.min(100, Math.max(0, Math.round(Number(report.overallScore) || 0))),
    formatScore: Math.min(100, Math.max(0, Math.round(Number(report.formatScore) || 85))),
    skillsScore: report.skillsScore !== null && report.skillsScore !== undefined
      ? Math.min(100, Math.max(0, Math.round(Number(report.skillsScore))))
      : null,
    experienceScore: Math.min(100, Math.max(0, Math.round(Number(report.experienceScore) || 75))),
    impactScore: Math.min(100, Math.max(0, Math.round(Number(report.impactScore) || 70))),
    matchedSkills: Array.isArray(report.matchedSkills) ? report.matchedSkills : (typeof report.matchedSkills === 'string' ? [report.matchedSkills] : []),
    missingSkills: Array.isArray(report.missingSkills) ? report.missingSkills : (typeof report.missingSkills === 'string' ? [report.missingSkills] : []),
    matchedSoftSkills: Array.isArray(report.matchedSoftSkills) ? report.matchedSoftSkills : (typeof report.matchedSoftSkills === 'string' ? [report.matchedSoftSkills] : []),
    missingSoftSkills: Array.isArray(report.missingSoftSkills) ? report.missingSoftSkills : (typeof report.missingSoftSkills === 'string' ? [report.missingSoftSkills] : []),
    strengths: Array.isArray(report.strengths) ? report.strengths : (typeof report.strengths === 'string' ? [report.strengths] : []),
    weaknesses: Array.isArray(report.weaknesses) ? report.weaknesses : (typeof report.weaknesses === 'string' ? [report.weaknesses] : []),
    suggestions: Array.isArray(report.suggestions) ? report.suggestions : (typeof report.suggestions === 'string' ? [report.suggestions] : []),
    bulletPointRewrites: Array.isArray(report.bulletPointRewrites) ? report.bulletPointRewrites : (typeof report.bulletPointRewrites === 'string' ? [report.bulletPointRewrites] : []),
    suggestedQuestions: Array.isArray(report.suggestedQuestions) ? report.suggestedQuestions : (typeof report.suggestedQuestions === 'string' ? [report.suggestedQuestions] : []),
  };

  return (
    <ErrorBoundary fallbackTitle="Không thể hiển thị báo cáo đánh giá CV">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
        
        {/* Top Breadcrumb & Back Action */}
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
          report={safeReport}
          onOpenStudio={handleOpenStudio}
        />

        {/* 2. ATS Score Overview & Breakdown */}
        <ResumeScoreOverview report={safeReport} />

        {/* 3. General AI ATS Assessment & Executive Summary */}
        <ResumeGeneralAssessment report={safeReport} />

        {/* 4. Skills & Competencies Comparison (Technical & Soft Skills) - Chỉ hiển thị khi có đánh giá điểm kỹ năng (có JD) */}
        {safeReport.skillsScore !== null && safeReport.skillsScore !== undefined && (
          <ResumeSkillsComparison
            hasJd={true}
            matchedSkills={safeReport.matchedSkills}
            missingSkills={safeReport.missingSkills}
            matchedSoftSkills={safeReport.matchedSoftSkills}
            missingSoftSkills={safeReport.missingSoftSkills}
            jobDescription={safeReport.jobDescription}
          />
        )}


        {/* 6. Google XYZ Rewrites: Tối ưu mô tả dự án / kinh nghiệm */}
        <ResumeActionPlan
          bulletPointRewrites={safeReport.bulletPointRewrites}
        />

        {/* 7. Suggested Interview Questions: Gợi ý câu hỏi phỏng vấn */}
        <ResumeSuggestedQuestions
          questions={safeReport.suggestedQuestions}
          report={safeReport}
        />
      </div>
    </ErrorBoundary>
  );
};
