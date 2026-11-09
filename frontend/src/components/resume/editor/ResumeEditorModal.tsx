import React, { useState, useEffect } from 'react';
import { CvAnalysisResult, resumeService } from '@/services/resumeService';
import { CvStructuredContentDto } from '@/types/resumeEditor';
import { ResumeSectionGeneral } from './ResumeSectionGeneral';
import { ResumeSectionSummary } from './ResumeSectionSummary';
import { ResumeSectionSkills } from './ResumeSectionSkills';
import { ResumeSectionProjects } from './ResumeSectionProjects';
import { ResumeSectionExperience } from './ResumeSectionExperience';
import { ResumeSectionEducation } from './ResumeSectionEducation';
import { ResumeAiCopilotPanel } from './ResumeAiCopilotPanel';
import { ResumePdfPreview } from './ResumePdfPreview';
import { X, Save, Sparkles, Eye, Edit3, CheckCircle2, AlertCircle } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  cvId: string;
  initialAnalysis: CvAnalysisResult | null;
  targetPosition: string;
  targetLevel: string;
  targetTechStack: string[];
  onAnalysisUpdated: (newAnalysis: CvAnalysisResult) => void;
}

export const ResumeEditorModal: React.FC<Props> = ({
  isOpen,
  onClose,
  cvId,
  initialAnalysis,
  targetPosition,
  targetLevel,
  targetTechStack,
  onAnalysisUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const [structuredData, setStructuredData] = useState<CvStructuredContentDto>({});
  const [currentAnalysis, setCurrentAnalysis] = useState<CvAnalysisResult | null>(initialAnalysis);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isReEvaluating, setIsReEvaluating] = useState<boolean>(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && cvId) {
      loadStructuredCv();
      setCurrentAnalysis(initialAnalysis);
      setHasUnsavedChanges(false);
    }
  }, [isOpen, cvId, initialAnalysis]);

  const loadStructuredCv = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const response = await resumeService.getStructuredCv(cvId);
      if (response.success && response.data) {
        setStructuredData(response.data);
      }
    } catch (err: any) {
      setErrorMessage('Không thể tải dữ liệu cấu trúc CV: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateSection = (updated: Partial<CvStructuredContentDto>) => {
    setStructuredData((prev) => ({ ...prev, ...updated }));
    setHasUnsavedChanges(true);
  };

  const handleSave = async () => {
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
              position: targetPosition || 'Lập trình viên',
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
          position: targetPosition || 'Lập trình viên',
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

  const handleApplyBulletRewrite = (rewriteText: string) => {
    handleAddBullet(rewriteText, 'project', 0);
  };

  const handleReEvaluate = async () => {
    setIsReEvaluating(true);
    setErrorMessage(null);
    try {
      const response = await resumeService.reEvaluateStructuredCv(cvId, {
        position: targetPosition || 'BACKEND_DEVELOPER',
        level: targetLevel || 'JUNIOR',
        techStack: targetTechStack || [],
        structuredContent: structuredData,
      });

      if (response.success && response.data) {
        setCurrentAnalysis(response.data);
        onAnalysisUpdated(response.data);
        setSuccessToast(`🎉 Đã chấm điểm lại! Điểm đánh giá mới: ${Math.round(response.data.overallScore)}/100`);
        setTimeout(() => setSuccessToast(null), 4000);
      }
    } catch (err: any) {
      setErrorMessage('Chấm điểm lại thất bại: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsReEvaluating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-fadeIn">
      <div className="relative w-full max-w-[1640px] xl:max-w-[1720px] h-[95vh] bg-slate-100/90 dark:bg-slate-950 rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800 flex flex-col overflow-hidden">
        
        {/* TOP APP BAR */}
        <div className="px-6 py-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-amber-500 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                  Trình Tối Ưu & Chỉnh Sửa CV AI Studio
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
                  Live AI Copilot
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Chỉnh sửa trực tiếp, áp dụng gợi ý chuẩn Google XYZ và theo dõi điểm đánh giá tăng trưởng
              </p>
            </div>
          </div>

          {/* Center Tab Switcher */}
          <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setActiveTab('edit')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'edit'
                  ? 'bg-white dark:bg-slate-900 text-brand-600 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Chỉnh Sửa & AI Copilot</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'preview'
                  ? 'bg-white dark:bg-slate-900 text-brand-600 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Bản In Chuẩn ATS (A4)</span>
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center">
              {hasUnsavedChanges ? (
                <span className="text-xs text-amber-500 font-medium flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping inline-block" />
                  <span>Có thay đổi chưa lưu</span>
                </span>
              ) : (
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Đã lưu</span>
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={isSaving}
              onClick={handleSave}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Đang lưu...' : 'Lưu CV'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* TOAST ALERTS */}
        {successToast && (
          <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-2xl bg-emerald-600 text-white font-bold text-xs shadow-xl flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4" />
            <span>{successToast}</span>
          </div>
        )}
        {errorMessage && (
          <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-2xl bg-rose-600 text-white font-bold text-xs shadow-xl flex items-center gap-2 animate-fadeIn">
            <AlertCircle className="w-4 h-4" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* MAIN STUDIO CONTENT */}
        <div className="flex-1 overflow-hidden">
          {isLoading ? (
            <div className="w-full h-full flex flex-col items-center justify-center space-y-3">
              <div className="w-10 h-10 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                Đang cấu trúc hóa nội dung CV của bạn...
              </p>
            </div>
          ) : activeTab === 'preview' ? (
            <div className="w-full h-full overflow-y-auto p-6 sm:p-8">
              <ResumePdfPreview data={structuredData} />
            </div>
          ) : (
            <div className="w-full h-full grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800 overflow-hidden">
              
              {/* LEFT 8 COLS: FORM SECTION EDITOR */}
              <div className="lg:col-span-8 h-full overflow-y-auto p-5 sm:p-8 xl:p-10 space-y-7 xl:space-y-8 bg-slate-100/70 dark:bg-slate-950">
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

              {/* RIGHT 4 COLS: AI COPILOT PANEL */}
              <div className="lg:col-span-4 h-full overflow-y-auto p-5 sm:p-6 bg-white dark:bg-slate-900/60">
                <ResumeAiCopilotPanel
                  analysis={currentAnalysis}
                  structuredData={structuredData}
                  initialScore={initialAnalysis?.overallScore ? Math.round(initialAnalysis.overallScore) : 75}
                  initialMissingSkillsCount={initialAnalysis?.missingSkills?.length || 0}
                  onAddSkill={handleAddSkillFromAi}
                  onApplyBulletRewrite={handleApplyBulletRewrite}
                  onReplaceBullet={handleReplaceBullet}
                  onAddBullet={handleAddBullet}
                  onReEvaluate={handleReEvaluate}
                  isReEvaluating={isReEvaluating}
                />
              </div>

            </div>
          )}
        </div>

      </div>
    </div>
  );
};
