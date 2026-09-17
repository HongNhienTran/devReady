import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Position, CandidateLevel } from '@/types';
import { ResumeHeader } from '@/components/resume/ResumeHeader';
import { DevieGuidanceBar } from '@/components/interview/DevieGuidanceBar';
import { ResumeStep1TargetInfo } from '@/components/resume/ResumeStep1TargetInfo';
import { ResumeStep2Upload } from '@/components/resume/ResumeStep2Upload';
import { ResumeHistorySidebar } from '@/components/resume/ResumeHistorySidebar';
import { resumeService, CvItem, CvAnalysisResult } from '@/services/resumeService';
import { candidateService } from '@/services/candidateService';
import { ResumeValidationModal, MissingFieldItem } from '@/components/resume/ResumeValidationModal';
import { ResumeInvalidCvModal } from '@/components/resume/ResumeInvalidCvModal';
import { FileSearch, AlertTriangle, X } from 'lucide-react';

export const ResumePage: React.FC = () => {
  const navigate = useNavigate();

  // Form State - Không chọn sẵn, tự chọn hoặc tải từ Profile
  const [position, setPosition] = useState<Position | ''>('');
  const [level, setLevel] = useState<CandidateLevel | ''>('');
  const [techStack, setTechStack] = useState<string[]>([]);
  const [jobDescription, setJobDescription] = useState<string>('');

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedCvId, setSelectedCvId] = useState<string | null>(null);

  // Data State
  const [resumes, setResumes] = useState<CvItem[]>([]);
  const [historyAnalyses, setHistoryAnalyses] = useState<CvAnalysisResult[]>([]);
  
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modal cảnh báo thiếu thông tin & CV
  const [isValidationModalOpen, setIsValidationModalOpen] = useState<boolean>(false);
  const [missingFields, setMissingFields] = useState<MissingFieldItem[]>([]);

  // Modal cảnh báo tệp không phải là CV hợp lệ
  const [isInvalidCvModalOpen, setIsInvalidCvModalOpen] = useState<boolean>(false);
  const [invalidCvError, setInvalidCvError] = useState<string | null>(null);
  const [invalidCvFileName, setInvalidCvFileName] = useState<string | null>(null);

  // Fetch candidate resumes & analyses on mount
  useEffect(() => {
    loadResumeData();
  }, []);

  const loadResumeData = async () => {
    setIsLoadingData(true);
    setErrorMessage(null);
    try {
      const [cvRes, historyRes, profileRes] = await Promise.allSettled([
        resumeService.getCandidateResumes(),
        resumeService.getCandidateAnalysisHistory(),
        candidateService.getProfile()
      ]);

      if (profileRes.status === 'fulfilled' && profileRes.value?.data) {
        const prof = profileRes.value.data;
        if (prof.positionGoal) {
          setPosition(prof.positionGoal);
        }
      }

      if (cvRes.status === 'fulfilled') {
        const cvList = cvRes.value.data || [];
        setResumes(cvList);
        const foundDefault = cvList.find(c => c.isDefault);
        if (foundDefault) {
          setSelectedCvId(foundDefault.id);
        } else if (cvList.length > 0) {
          setSelectedCvId(cvList[0].id);
        } else {
          setSelectedCvId(null);
        }
      }

      if (historyRes.status === 'fulfilled') {
        setHistoryAnalyses(historyRes.value.data || []);
      }
    } catch (err: any) {
      console.warn('Không thể tải danh sách CV hoặc lịch sử:', err);
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleGoToStep = (step: 1 | 2) => {
    const el = document.getElementById(step === 1 ? 'resume-step-1' : 'resume-step-2');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleStartAnalysis = async () => {
    setErrorMessage(null);

    // Validation các trường bắt buộc
    const missing: MissingFieldItem[] = [];
    if (!position) {
      missing.push({
        id: 'position',
        step: 1,
        title: 'Vị trí ứng tuyển mục tiêu',
        hint: 'Chọn vị trí mục tiêu (Frontend, Backend, Mobile, Fullstack...) tại Bước 1 để AI đối soát tiêu chí',
      });
    }
    if (!level) {
      missing.push({
        id: 'level',
        step: 1,
        title: 'Cấp bậc mong muốn',
        hint: 'Chọn cấp bậc mong muốn (Intern hoặc Fresher) tại Bước 1',
      });
    }
    if (!selectedFile && !selectedCvId) {
      missing.push({
        id: 'resume',
        step: 2,
        title: 'Tệp CV để đối soát',
        hint: 'Chọn 1 CV có sẵn trong kho lưu trữ hoặc tải lên tệp mới (.pdf, .docx) tại Bước 2',
      });
    }

    if (missing.length > 0) {
      setMissingFields(missing);
      setIsValidationModalOpen(true);
      return;
    }

    setIsAnalyzing(true);
    try {
      let targetCvId: string;

      // 1. Tải tệp CV mới lên nếu người dùng chọn file từ máy
      if (selectedFile) {
        const uploadRes = await resumeService.uploadResume(selectedFile);
        if (!uploadRes.data?.id) {
          throw new Error('Không thể tải lên tệp CV.');
        }
        targetCvId = uploadRes.data.id;
        setSelectedFile(null);
      } else if (selectedCvId) {
        targetCvId = selectedCvId;
      } else {
        throw new Error('Vui lòng chọn CV để phân tích.');
      }

      // 2. Gọi API đánh giá điểm ATS
      const evalRes = await resumeService.evaluateResume(targetCvId, {
        targetPosition: position.replace('_', ' '),
        targetLevel: level,
        targetTechStack: techStack.join(', '),
        jobDescriptionText: jobDescription.trim() || undefined,
      });

      if (evalRes.data) {
        // Cập nhật lại danh sách CV để đồng bộ điểm mới nhất
        loadResumeData();
        // Chuyển hướng sang trang báo cáo kết quả đánh giá chuyên biệt
        navigate(`/resume/report/${evalRes.data.id}`, { state: { report: evalRes.data } });
      }
    } catch (err: any) {
      console.error('Lỗi khi phân tích CV:', err);
      const statusCode = err?.status || err?.code || err?.response?.data?.status || err?.response?.status;
      const msg = err?.message || err?.response?.data?.message || (typeof err === 'string' ? err : 'Có lỗi xảy ra trong quá trình phân tích CV.');
      const lowerMsg = String(msg).toLowerCase();
      
      // Bắt lỗi Gatekeeper: tệp không đạt tiêu chuẩn CV (mã lỗi 3004 hoặc thông báo đặc trưng)
      const isInvalidCv = statusCode === 3004 || 
        lowerMsg.includes('không đạt chuẩn') ||
        lowerMsg.includes('không đủ tiêu chuẩn') || 
        lowerMsg.includes('thiếu danh mục') || 
        lowerMsg.includes('số lượng từ') || 
        lowerMsg.includes('hồ sơ ứng tuyển') ||
        lowerMsg.includes('không phải là một bản cv') ||
        lowerMsg.includes('chi tiết lỗi') ||
        lowerMsg.includes('chuẩn ats') ||
        lowerMsg.includes('gatekeeper') ||
        lowerMsg.includes('invalid_resume_content');

      if (isInvalidCv) {
        setInvalidCvError(msg);
        setInvalidCvFileName(selectedFile?.name || 'Hồ sơ đã tải lên');
        setIsInvalidCvModalOpen(true);
        setSelectedFile(null);
      } else {
        setErrorMessage(msg);
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectAnotherFile = () => {
    setIsInvalidCvModalOpen(false);
    setSelectedFile(null);
    handleGoToStep(2);
    setTimeout(() => {
      const fileInput = document.querySelector('#resume-step-2 input[type="file"]') as HTMLInputElement;
      if (fileInput) {
        fileInput.value = '';
        fileInput.click();
      }
    }, 150);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 animate-fadeIn">
      {/* 1. Header Banner & Mascot CV */}
      <ResumeHeader />

      {/* 2. Devie Guidance Bar */}
      <DevieGuidanceBar message="Chào bạn! Bạn hãy thiết lập vị trí mục tiêu và tải lên CV của mình để AI đối soát và phân tích nhé!" />

      {/* Error Alert Banner (chỉ hiển thị khi có lỗi API backend thực tế) */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/70 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button onClick={() => setErrorMessage(null)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-lg cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 3. Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: 2-Step Configuration Form (70%) */}
        <div className="lg:col-span-8 space-y-8">
          <div className="relative pl-6 sm:pl-10 space-y-10">
            
            {/* Vertical Connecting Stepper Line */}
            <div className="absolute left-[17px] sm:left-[21px] top-6 bottom-6 w-0.5 bg-slate-300 dark:bg-slate-700/80 -z-10" />

            {/* ================= STEP 1: TARGET INFO ================= */}
            <div id="resume-step-1" className="relative group scroll-mt-24">
              {/* Step Circle Badge */}
              <div className="absolute -left-[30px] sm:-left-[34px] top-0 w-8 h-8 rounded-full bg-white dark:bg-slate-900 border-2 border-brand-500 text-brand-600 dark:text-brand-400 font-bold text-xs flex items-center justify-center shadow-md ring-4 ring-slate-50 dark:ring-slate-950">
                1
              </div>

              {/* Step Card Content */}
              <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800/80 shadow-sm transition hover:shadow-md">
                <ResumeStep1TargetInfo
                  position={position}
                  onPositionChange={setPosition}
                  level={level}
                  onLevelChange={setLevel}
                  techStack={techStack}
                  onTechStackChange={setTechStack}
                  jobDescription={jobDescription}
                  onJobDescriptionChange={setJobDescription}
                />
              </div>
            </div>

            {/* ================= STEP 2: REAL UPLOAD CV ================= */}
            <div id="resume-step-2" className="relative group scroll-mt-24">
              {/* Step Circle Badge */}
              <div className="absolute -left-[30px] sm:-left-[34px] top-0 w-8 h-8 rounded-full bg-white dark:bg-slate-900 border-2 border-brand-500 text-brand-600 dark:text-brand-400 font-bold text-xs flex items-center justify-center shadow-md ring-4 ring-slate-50 dark:ring-slate-950">
                2
              </div>

              {/* Step Card Content */}
              <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800/80 shadow-sm transition hover:shadow-md">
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

          {/* Large CTA Start Analysis Button */}
          <div className="pt-4 flex items-center justify-center">
            <button
              type="button"
              onClick={handleStartAnalysis}
              disabled={isAnalyzing}
              className="inline-flex items-center justify-center gap-2.5 px-10 sm:px-12 py-3.5 sm:py-4 rounded-2xl text-base sm:text-lg font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-98 transition-all duration-200 shadow-sm hover:shadow-md cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isAnalyzing ? (
                <>
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Đang đọc và đối soát hồ sơ...</span>
                </>
              ) : (
                <>
                  <FileSearch className="w-5 h-5" />
                  <span>Bắt đầu đánh giá CV</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Real History Sidebar (30%) */}
        <div className="lg:col-span-4 sticky top-24 space-y-6">
          <ResumeHistorySidebar
            historyItems={historyAnalyses}
            isLoading={isLoadingData}
            onViewReport={(report) => navigate(`/resume/report/${report.id}`, { state: { report } })}
          />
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
