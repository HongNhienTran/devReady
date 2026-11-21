import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { CvAnalysisResult, resumeService } from '@/services/resumeService';
import { CvStructuredContentDto } from '@/types/resumeEditor';
import { ResumeSectionGeneral } from '@/components/resume/editor/ResumeSectionGeneral';
import { ResumeSectionSummary } from '@/components/resume/editor/ResumeSectionSummary';
import { ResumeSectionSkills } from '@/components/resume/editor/ResumeSectionSkills';
import { ResumeSectionProjects } from '@/components/resume/editor/ResumeSectionProjects';
import { ResumeSectionExperience } from '@/components/resume/editor/ResumeSectionExperience';
import { ResumeSectionEducation } from '@/components/resume/editor/ResumeSectionEducation';
import { ResumeAiCopilotPanel } from '@/components/resume/editor/ResumeAiCopilotPanel';
import { ResumePdfPreview } from '@/components/resume/editor/ResumePdfPreview';
import { formatPositionToVietnamese } from '@/utils/positionUtils';
import { ArrowLeft, Save, Eye, Edit3, CheckCircle2, AlertCircle } from 'lucide-react';

export const ResumeEditorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const stateReport = (location.state as any)?.report as CvAnalysisResult | undefined;

  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const [structuredData, setStructuredData] = useState<CvStructuredContentDto>({});
  const [currentAnalysis, setCurrentAnalysis] = useState<CvAnalysisResult | null>(stateReport || null);
  const [cvId, setCvId] = useState<string>(stateReport?.cvId || id || '');

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isReEvaluating, setIsReEvaluating] = useState<boolean>(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    initEditor();
  }, [id]);

  const initEditor = async () => {
    if (!id) return;
    setIsLoading(true);
    setErrorMessage(null);

    let effectiveCvId = stateReport?.cvId || id;

    // Nếu không có stateReport, tìm trong lịch sử phân tích
    if (!stateReport) {
      try {
        const historyRes = await resumeService.getCandidateAnalysisHistory();
        if (historyRes.data) {
          const found = historyRes.data.find((item) => item.id === id || item.cvId === id);
          if (found) {
            setCurrentAnalysis(found);
            effectiveCvId = found.cvId;
            setCvId(found.cvId);
          }
        }
      } catch (err) {
        console.warn('Không thể tìm lịch sử phân tích tương ứng:', err);
      }
    }

    // Tải cấu trúc CV
    try {
      const response = await resumeService.getStructuredCv(effectiveCvId);
      if (response.success && response.data) {
        setStructuredData(response.data);
      }
    } catch (err: any) {
      setErrorMessage('Không thể tải cấu trúc CV: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateSection = (updated: Partial<CvStructuredContentDto>) => {
    setStructuredData((prev) => ({ ...prev, ...updated }));
    setHasUnsavedChanges(true);
  };

  const handleSave = async () => {
    if (!cvId) return;
    setIsSaving(true);
    setSuccessToast(null);
    setErrorMessage(null);
    try {
      const response = await resumeService.updateStructuredCv(cvId, structuredData);
      if (response.success) {
        setHasUnsavedChanges(false);
        setSuccessToast('Đã lưu nội dung CV thành công!');
        setTimeout(() => setSuccessToast(null), 3000);
      }
    } catch (err: any) {
      setErrorMessage('Không thể lưu CV: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddSkillFromAi = (skill: string) => {
    const currentSkills = structuredData.skills || [];
    if (!currentSkills.some((s) => s.toLowerCase() === skill.toLowerCase())) {
      setStructuredData((prev) => ({
        ...prev,
        skills: [...currentSkills, skill],
      }));
      setHasUnsavedChanges(true);
      setSuccessToast(`Đã thêm kỹ năng "${skill}" vào CV!`);
      setTimeout(() => setSuccessToast(null), 2500);
    }
  };

  const handleReplaceBullet = (
    _beforeText: string,
    afterText: string,
    targetSection: 'experience' | 'project' = 'experience',
    targetItemIndex?: number,
    targetBulletIndex?: number
  ): boolean => {
    if (targetSection === 'experience') {
      const experiences = structuredData.experience || [];
      if (experiences.length === 0) {
        setStructuredData((prev) => ({
          ...prev,
          experience: [
            {
              company: 'Doanh Nghiệp / Đơn vị thực tập',
              position: currentAnalysis?.targetPosition || 'Lập trình viên',
              duration: '2023 - Hiện tại',
              location: 'Việt Nam',
              descriptions: [afterText],
            },
          ],
        }));
      } else {
        const clone = [...experiences];
        const itemIdx = targetItemIndex !== undefined && targetItemIndex < clone.length ? targetItemIndex : 0;
        const currentDescs = [...(clone[itemIdx].descriptions || [])];
        const bulletIdx = targetBulletIndex !== undefined && targetBulletIndex < currentDescs.length ? targetBulletIndex : 0;
        
        if (currentDescs.length > 0) {
          currentDescs[bulletIdx] = afterText;
        } else {
          currentDescs.push(afterText);
        }
        clone[itemIdx] = { ...clone[itemIdx], descriptions: currentDescs };
        setStructuredData((prev) => ({ ...prev, experience: clone }));
      }
      setHasUnsavedChanges(true);
      setSuccessToast('Đã thay thế mẫu câu gợi ý vào Kinh nghiệm làm việc!');
      setTimeout(() => setSuccessToast(null), 3000);
      return true;
    }

    const projects = structuredData.projects || [];
    if (projects.length === 0) {
      setStructuredData((prev) => ({
        ...prev,
        projects: [
          {
            name: 'Dự án chính',
            role: 'Developer',
            technologies: structuredData.skills?.slice(0, 3) || [],
            bulletPoints: [afterText],
          },
        ],
      }));
    } else {
      const clone = [...projects];
      const itemIdx = targetItemIndex !== undefined && targetItemIndex < clone.length ? targetItemIndex : 0;
      const currentBullets = [...(clone[itemIdx].bulletPoints || [])];
      const bulletIdx = targetBulletIndex !== undefined && targetBulletIndex < currentBullets.length ? targetBulletIndex : 0;

      if (currentBullets.length > 0) {
        currentBullets[bulletIdx] = afterText;
      } else {
        currentBullets.push(afterText);
      }
      clone[itemIdx] = { ...clone[itemIdx], bulletPoints: currentBullets };
      setStructuredData((prev) => ({ ...prev, projects: clone }));
    }
    setHasUnsavedChanges(true);
    setSuccessToast('Đã thay thế mẫu câu gợi ý vào Dự án thực tế!');
    setTimeout(() => setSuccessToast(null), 3000);
    return true;
  };

  const handleAddBullet = (
    afterText: string,
    targetSection: 'experience' | 'project' = 'experience',
    targetItemIndex: number = 0
  ) => {
    if (targetSection === 'experience') {
      const experiences = structuredData.experience || [];
      if (experiences.length === 0) {
        const newExp = {
          company: 'Doanh Nghiệp / Đơn vị thực tập',
          position: currentAnalysis?.targetPosition || 'Lập trình viên',
          duration: '2023 - Hiện tại',
          location: 'Việt Nam',
          descriptions: [afterText],
        };
        setStructuredData((prev) => ({ ...prev, experience: [newExp] }));
      } else {
        const clone = [...experiences];
        const itemIdx = targetItemIndex < clone.length ? targetItemIndex : 0;
        const currentDescs = clone[itemIdx].descriptions || [];
        clone[itemIdx] = { ...clone[itemIdx], descriptions: [...currentDescs, afterText] };
        setStructuredData((prev) => ({ ...prev, experience: clone }));
      }
      setHasUnsavedChanges(true);
      setSuccessToast('Đã thêm câu gợi ý vào Kinh nghiệm làm việc!');
      setTimeout(() => setSuccessToast(null), 3000);
      return;
    }

    const projects = structuredData.projects || [];
    if (projects.length === 0) {
      const newProj = {
        name: 'Dự án chính',
        role: 'Developer',
        technologies: structuredData.skills?.slice(0, 3) || [],
        bulletPoints: [afterText],
      };
      setStructuredData((prev) => ({ ...prev, projects: [newProj] }));
    } else {
      const clone = [...projects];
      const itemIdx = targetItemIndex < clone.length ? targetItemIndex : 0;
      const currentBullets = clone[itemIdx].bulletPoints || [];
      clone[itemIdx] = { ...clone[itemIdx], bulletPoints: [...currentBullets, afterText] };
      setStructuredData((prev) => ({ ...prev, projects: clone }));
    }
    setHasUnsavedChanges(true);
    setSuccessToast('Đã thêm câu gợi ý vào Dự án thực tế!');
    setTimeout(() => setSuccessToast(null), 3000);
  };

  const handleApplyBulletRewrite = (rewriteText: string, targetSection: 'experience' | 'project' = 'project') => {
    handleAddBullet(rewriteText, targetSection, 0);
  };

  const handleReEvaluate = async () => {
    if (!cvId) return;
    setIsReEvaluating(true);
    setErrorMessage(null);
    try {
      const targetPos = currentAnalysis?.targetPosition || 'BACKEND_DEVELOPER';
      const targetLvl = currentAnalysis?.targetLevel || 'FRESHER';
      const targetTech = currentAnalysis?.matchedSkills || [];

      const response = await resumeService.reEvaluateStructuredCv(cvId, {
        position: targetPos,
        level: targetLvl,
        techStack: targetTech,
        structuredContent: structuredData,
      });

      if (response.success && response.data) {
        setCurrentAnalysis(response.data);
        setSuccessToast(`Đã chấm điểm lại! Điểm đánh giá mới: ${Math.round(response.data.overallScore)}/100`);
        setTimeout(() => setSuccessToast(null), 4000);
      }
    } catch (err: any) {
      setErrorMessage('Chấm điểm lại thất bại: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsReEvaluating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-fadeIn">
      
      {/* Top Navigation Toolbar (Tách riêng bên ngoài component, hỗ trợ back thẳng về trang Đánh Giá CV) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center flex-wrap gap-2 sm:gap-3 text-xs sm:text-sm font-semibold">
          <button
            type="button"
            onClick={() => navigate('/resume')}
            className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại trang Đánh Giá CV</span>
          </button>

          {currentAnalysis && (
            <>
              <span className="text-slate-300 dark:text-slate-700">/</span>
              <button
                type="button"
                onClick={() => navigate(`/resume/report/${currentAnalysis.id}`, { state: { report: currentAnalysis } })}
                className="text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer"
              >
                <span>Xem Báo Cáo ATS</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Top Bar Header Card */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/95 border-b-[3px] border-b-slate-300/90 dark:border-slate-800 p-5 sm:p-7 shadow-[0_12px_28px_-6px_rgba(15,23,42,0.09),0_4px_12px_-3px_rgba(15,23,42,0.05)] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        
        {/* Left: Title & Target Info */}
        <div className="space-y-2.5">
          <div className="flex items-center flex-wrap gap-3">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white uppercase">
              CV Studio — Tối Ưu &amp; Chỉnh Sửa
            </h1>
            {currentAnalysis && (
              <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                {formatPositionToVietnamese(currentAnalysis.targetPosition)} • {currentAnalysis.targetLevel}
              </span>
            )}
          </div>
          <div className="h-1 w-24 rounded-full bg-gradient-to-r from-primary via-violet-500 to-cyan-500" />
          <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">
            Chỉnh sửa nội dung từng phần, áp dụng gợi ý chuẩn Google XYZ và xem trước bản in khổ A4
          </p>
        </div>

        {/* Center & Right Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 shrink-0">
          {/* Tab Switcher */}
          <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 self-start sm:self-auto border border-slate-200/80 dark:border-slate-700/80">
            <button
              type="button"
              onClick={() => setActiveTab('edit')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer ${
                activeTab === 'edit'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Edit3 className="w-4 h-4" />
              <span>Nội Dung &amp; Trợ Lý ATS</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer ${
                activeTab === 'preview'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Eye className="w-4 h-4" />
              <span>Bản In A4</span>
            </button>
          </div>

          {/* Right: Status & Save */}
          <div className="flex items-center gap-3">
            <div className="text-xs font-bold">
              {hasUnsavedChanges ? (
                <span className="text-amber-600 dark:text-amber-400">
                  ● Chưa lưu
                </span>
              ) : (
                <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Đã lưu</span>
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={isSaving}
              onClick={handleSave}
              className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-[0.99] transition flex items-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Đang lưu...' : 'Lưu nội dung'}</span>
            </button>
          </div>
        </div>

      </div>

      {/* Floating Notifications */}
      {successToast && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 dark:bg-emerald-950/80 dark:border-emerald-800 dark:text-emerald-200 text-xs font-medium flex items-center gap-2 animate-fadeIn shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 dark:bg-rose-950/80 dark:border-rose-800 dark:text-rose-200 text-xs font-medium flex items-center gap-2 animate-fadeIn shadow-sm">
          <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main Content Workspace */}
      {isLoading ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-16 text-center space-y-3">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Đang tải dữ liệu cấu trúc CV...
          </p>
        </div>
      ) : activeTab === 'preview' ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/95 border-b-[3px] border-b-slate-300/90 dark:border-slate-800 p-6 sm:p-10 shadow-[0_12px_28px_-6px_rgba(15,23,42,0.09),0_4px_12px_-3px_rgba(15,23,42,0.05)]">
          <ResumePdfPreview data={structuredData} />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Column (7 cols): CV Section Editor Forms */}
          <div className="lg:col-span-7 space-y-6">
            <ResumeSectionGeneral data={structuredData} onChange={handleUpdateSection} />
            <ResumeSectionSummary data={structuredData} onChange={handleUpdateSection} />
            <ResumeSectionSkills
              data={structuredData}
              onChange={handleUpdateSection}
              recommendedSkills={currentAnalysis?.missingSkills || []}
              recommendedSoftSkills={currentAnalysis?.missingSoftSkills || []}
            />
            <ResumeSectionProjects data={structuredData} onChange={handleUpdateSection} />
            <ResumeSectionExperience data={structuredData} onChange={handleUpdateSection} />
            <ResumeSectionEducation data={structuredData} onChange={handleUpdateSection} />
          </div>

          {/* Right Column (5 cols): AI Copilot Panel (Sticky) */}
          <div className="lg:col-span-5 sticky top-24">
            <div className="rounded-2xl border border-slate-200/95 border-b-[3px] border-b-slate-300/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-[0_12px_28px_-6px_rgba(15,23,42,0.09),0_4px_12px_-3px_rgba(15,23,42,0.05)]">
              <ResumeAiCopilotPanel
                analysis={currentAnalysis}
                structuredData={structuredData}
                initialScore={currentAnalysis?.overallScore ? Math.round(currentAnalysis.overallScore) : 75}
                initialMissingSkillsCount={currentAnalysis?.missingSkills?.length || 0}
                onAddSkill={handleAddSkillFromAi}
                onApplyBulletRewrite={handleApplyBulletRewrite}
                onReplaceBullet={handleReplaceBullet}
                onAddBullet={handleAddBullet}
                onReEvaluate={handleReEvaluate}
                isReEvaluating={isReEvaluating}
              />
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
