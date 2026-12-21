import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Position, CandidateLevel } from '@/types';
import { ResumeHeader } from '@/components/resume/ResumeHeader';
import { DevieGuidanceBar } from '@/components/interview/DevieGuidanceBar';
import { ResumeStep1TargetInfo } from '@/components/resume/ResumeStep1TargetInfo';
import { ResumeStep2Upload } from '@/components/resume/ResumeStep2Upload';
import { resumeService, CvItem } from '@/services/resumeService';
import { candidateService } from '@/services/candidateService';
import { ResumeValidationModal, MissingFieldItem } from '@/components/resume/ResumeValidationModal';
import { ResumeInvalidCvModal } from '@/components/resume/ResumeInvalidCvModal';
import { Compass, AlertTriangle, X, Check } from 'lucide-react';

export const RoadmapPage: React.FC = () => {
  const navigate = useNavigate();

  const [position, setPosition] = useState<Position | ''>('');
  const [level, setLevel] = useState<CandidateLevel | ''>('');
  const [jobDescription, setJobDescription] = useState<string>('');

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedCvId, setSelectedCvId] = useState<string | null>(null);

  const isStep1Done = Boolean(position && level && jobDescription.trim().length > 0);
  const isStep2Done = Boolean(selectedFile || selectedCvId);

  const [resumes, setResumes] = useState<CvItem[]>([]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [isValidationModalOpen, setIsValidationModalOpen] = useState<boolean>(false);
  const [missingFields, setMissingFields] = useState<MissingFieldItem[]>([]);

  const [isInvalidCvModalOpen, setIsInvalidCvModalOpen] = useState<boolean>(false);
  const [invalidCvError, setInvalidCvError] = useState<string | null>(null);
  const [invalidCvFileName, setInvalidCvFileName] = useState<string | null>(null);

  useEffect(() => {
    const loadResumes = async () => {
      try {
        const cvRes = await resumeService.getCandidateResumes();
        if (cvRes?.data) {
          setResumes(cvRes.data);
        }
      } catch (err) {
        console.error('Lỗi tải danh sách CV:', err);
      }
    };
    loadResumes();
  }, []);

  const handleGoToStep = (stepNumber: 1 | 2) => {
    const el = document.getElementById(`roadmap-step-${stepNumber}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleGenerateRoadmap = async () => {
    const missing: MissingFieldItem[] = [];
    if (!position) {
      missing.push({
        id: 'position',
        step: 1,
        title: 'Vị trí ứng tuyển mục tiêu',
        hint: 'Chọn vai trò bạn đang hướng tới (VD: Frontend, Backend, AI...)',
      });
    }
    if (!level) {
      missing.push({
        id: 'level',
        step: 1,
        title: 'Cấp bậc mong muốn',
        hint: 'Chọn cấp bậc phù hợp với bạn (Intern hoặc Fresher)',
      });
    }
    if (!jobDescription.trim()) {
      missing.push({
        id: 'jobDescription',
        step: 1,
        title: 'Bản mô tả công việc (JD)',
        hint: 'JD là bắt buộc để Devie đối chiếu kỹ năng và lập lộ trình cá nhân hóa',
      });
    }
    if (!selectedFile && !selectedCvId) {
      missing.push({
        id: 'cv',
        step: 2,
        title: 'Hồ sơ CV',
        hint: 'Tải lên tệp CV mới hoặc chọn CV có sẵn trong thư viện của bạn',
      });
    }

    if (missing.length > 0) {
      setMissingFields(missing);
      setIsValidationModalOpen(true);
      return;
    }

    setErrorMessage(null);
    setIsGenerating(true);

    try {
      let targetCvId = selectedCvId;

      if (selectedFile) {
        const uploadRes = await resumeService.uploadResume(selectedFile);
        if (uploadRes.data?.id) {
          targetCvId = uploadRes.data.id;
          setResumes((prev) => [uploadRes.data!, ...prev]);
        } else {
          throw new Error('Không thể tải lên hồ sơ CV.');
        }
      }

      if (!targetCvId) {
        throw new Error('Chưa xác định được ID hồ sơ CV.');
      }

      const roadmapRes = await candidateService.generateRoadmap({
        targetPosition: position as Position,
        targetLevel: level as CandidateLevel,
        jobDescription: jobDescription.trim(),
        cvId: targetCvId,
      });

      if (roadmapRes.data) {
        navigate('/roadmap/report', {
          state: {
            roadmap: roadmapRes.data,
          },
        });
      } else {
        throw new Error('Không nhận được kết quả lộ trình từ máy chủ.');
      }
    } catch (err: any) {
      console.error('Lỗi khi gợi ý lộ trình:', err);
      const statusCode = err?.status || err?.code || err?.response?.data?.status || err?.response?.status;
      const msg =
        err?.message ||
        err?.response?.data?.message ||
        (typeof err === 'string' ? err : 'Có lỗi xảy ra trong quá trình tạo lộ trình học tập.');
      const lowerMsg = String(msg).toLowerCase();

      const isInvalidCv =
        statusCode === 3004 ||
        statusCode === 3005 ||
        lowerMsg.includes('không đạt chuẩn') ||
        lowerMsg.includes('không đủ tiêu chuẩn') ||
        lowerMsg.includes('thiếu danh mục') ||
        lowerMsg.includes('số lượng từ') ||
        lowerMsg.includes('hồ sơ ứng tuyển') ||
        lowerMsg.includes('không phải là một bản cv') ||
        lowerMsg.includes('chi tiết lỗi') ||
        lowerMsg.includes('chuẩn ats') ||
        lowerMsg.includes('gatekeeper') ||
        lowerMsg.includes('hình ảnh') ||
        lowerMsg.includes('file scan') ||
        lowerMsg.includes('text layer') ||
        lowerMsg.includes('tử huyệt ats') ||
        lowerMsg.includes('invalid_resume_content') ||
        lowerMsg.includes('resume_scanned_or_image_only');

      if (isInvalidCv) {
        setInvalidCvError(msg);
        setInvalidCvFileName(selectedFile?.name || 'Hồ sơ đã tải lên');
        setIsInvalidCvModalOpen(true);
        setSelectedFile(null);
      } else {
        setErrorMessage(msg);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectAnotherFile = () => {
    setIsInvalidCvModalOpen(false);
    setSelectedFile(null);
    handleGoToStep(2);
    setTimeout(() => {
      const fileInput = document.querySelector('#roadmap-step-2 input[type="file"]') as HTMLInputElement;
      if (fileInput) {
        fileInput.value = '';
        fileInput.click();
      }
    }, 150);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 animate-fadeIn">
      {/* 1. Header Banner & Mascot CV */}
      <ResumeHeader
        title="Gợi ý lộ trình"
        subtitle="Công cụ gợi ý nhanh lộ trình học tập & luyện phỏng vấn cá nhân hóa theo JD mục tiêu (không lưu trữ dữ liệu)."
      />

      {/* 2. Devie Guidance Bar */}
      <DevieGuidanceBar message="Chào bạn! Hãy chọn vị trí, nhập JD mong muốn và chọn CV để Devie gợi ý lộ trình học tập phù hợp nhất nhé!" />

      {/* Error Alert Banner */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/70 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            onClick={() => setErrorMessage(null)}
            className="p-1 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 3. Main 2-Step Configuration Form (No History Sidebar) */}
      <div className="space-y-8">
        <div className="relative pl-6 sm:pl-10 space-y-10">
          {/* ================= STEP 1: TARGET INFO & REQUIRED JD ================= */}
          <div id="roadmap-step-1" className="relative group scroll-mt-24">
            <div
              className={`absolute -left-[15px] sm:-left-[19px] top-7 -bottom-10 w-0.5 rounded-full transition-colors duration-300 z-0 ${
                isStep1Done ? 'bg-brand-600 dark:bg-brand-500' : 'bg-slate-200 dark:bg-slate-800'
              }`}
            />

            <div
              className={`absolute -left-[28px] sm:-left-[32px] top-0 w-7 h-7 rounded-full font-semibold text-xs flex items-center justify-center transition-colors z-10 ${
                isStep1Done
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 border-2 border-brand-600 text-brand-600'
              }`}
            >
              {isStep1Done ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : '1'}
            </div>

            <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-sm transition">
              <ResumeStep1TargetInfo
                position={position}
                onPositionChange={setPosition}
                level={level}
                onLevelChange={setLevel}
                jobDescription={jobDescription}
                onJobDescriptionChange={setJobDescription}
                isJdRequired
              />
            </div>
          </div>

          {/* ================= STEP 2: UPLOAD / SELECT CV ================= */}
          <div id="roadmap-step-2" className="relative group scroll-mt-24">
            <div
              className={`absolute -left-[28px] sm:-left-[32px] top-0 w-7 h-7 rounded-full font-semibold text-xs flex items-center justify-center transition-colors z-10 ${
                isStep2Done
                  ? 'bg-brand-600 text-white shadow-xs'
                  : isStep1Done
                  ? 'bg-white dark:bg-slate-900 border-2 border-brand-600 text-brand-600 shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-400'
              }`}
            >
              {isStep2Done ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : '2'}
            </div>

            <div
              className={`p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-900/90 border transition shadow-xs hover:shadow-sm ${
                isStep1Done && !isStep2Done
                  ? 'border-brand-500/50 dark:border-brand-500/40'
                  : 'border-slate-200/80 dark:border-slate-800'
              }`}
            >
              <ResumeStep2Upload
                selectedFile={selectedFile}
                onFileSelect={setSelectedFile}
                resumes={resumes}
                selectedCvId={selectedCvId}
                onSelectCvId={setSelectedCvId}
              />
            </div>
          </div>
        </div>

        {/* CTA Button */}
        <div className="pt-4 flex items-center justify-center">
          <button
            type="button"
            onClick={handleGenerateRoadmap}
            disabled={isGenerating}
            className="inline-flex items-center justify-center gap-2.5 px-10 sm:px-12 py-3.5 sm:py-4 rounded-2xl text-base sm:text-lg font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-98 transition-all duration-200 shadow-sm hover:shadow-md cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Đang đối chiếu CV & JD để lập lộ trình...</span>
              </>
            ) : (
              <>
                <Compass className="w-5 h-5" />
                <span>Phân tích & Gợi ý lộ trình</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Missing Information Validation Pop-up Modal */}
      <ResumeValidationModal
        isOpen={isValidationModalOpen}
        onClose={() => setIsValidationModalOpen(false)}
        missingFields={missingFields}
        onGoToStep={handleGoToStep}
      />

      {/* Invalid CV Gatekeeper Pop-up Modal */}
      <ResumeInvalidCvModal
        isOpen={isInvalidCvModalOpen}
        onClose={() => setIsInvalidCvModalOpen(false)}
        errorMessage={invalidCvError}
        fileName={invalidCvFileName}
        onSelectAnotherFile={handleSelectAnotherFile}
      />
    </div>
  );
};
