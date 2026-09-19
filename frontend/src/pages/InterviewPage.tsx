import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Position, CandidateLevel, InterviewSession } from '@/types';
import { InterviewHeader } from '@/components/interview/InterviewHeader';
import { DevieGuidanceBar } from '@/components/interview/DevieGuidanceBar';
import { Step1BasicInfo } from '@/components/interview/Step1BasicInfo';
import { Step2CvUpload } from '@/components/interview/Step2CvUpload';
import { Step3ModeConfig } from '@/components/interview/Step3ModeConfig';
import { InterviewHistorySidebar } from '@/components/interview/InterviewHistorySidebar';
import { PreFlightModal } from '@/components/interview/PreFlightModal';
import { InterviewValidationModal, MissingFieldItem } from '@/components/interview/InterviewValidationModal';
import { InterviewErrorModal } from '@/components/interview/InterviewErrorModal';
import { interviewService } from '@/services/interviewService';
import { resumeService, CvItem } from '@/services/resumeService';
import { candidateService } from '@/services/candidateService';
import { Play, Check } from 'lucide-react';

export const InterviewPage: React.FC = () => {
  const navigate = useNavigate();

  // Form State - Không chọn sẵn, tự chọn hoặc tải từ Profile
  const [position, setPosition] = useState<Position | ''>('');
  const [level, setLevel] = useState<CandidateLevel | ''>('');
  const [techStack, setTechStack] = useState<string[]>([]);
  const [jobDescription, setJobDescription] = useState<string>('');

  const [resumes, setResumes] = useState<CvItem[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [useExistingCv, setUseExistingCv] = useState<boolean>(false);
  const [selectedCvId, setSelectedCvId] = useState<string | undefined>(undefined);

  const [interviewType, setInterviewType] = useState<'VIDEO_CALL' | 'TEXT_CHAT' | ''>('VIDEO_CALL');
  const [isPreFlightOpen, setIsPreFlightOpen] = useState<boolean>(false);
  const [isStarting, setIsStarting] = useState<boolean>(false);

  // Trạng thái hoàn thành từng bước để kết nối đường line và đánh dấu nhắc nhở
  const isStep1Done = Boolean(position && level);
  const isStep2Done = Boolean(selectedFile || (useExistingCv && selectedCvId));
  const isStep3Done = Boolean(interviewType);

  // Modal thông báo lỗi khởi tạo phỏng vấn
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modal cảnh báo thiếu thông tin trước phỏng vấn
  const [isValidationModalOpen, setIsValidationModalOpen] = useState<boolean>(false);
  const [missingFields, setMissingFields] = useState<MissingFieldItem[]>([]);

  // History State
  const [historySessions, setHistorySessions] = useState<InterviewSession[]>([]);

  // Load existing CVs, profile and interview history
  useEffect(() => {
    const loadData = async () => {
      try {
        const [cvsRes, history, profileRes] = await Promise.allSettled([
          resumeService.getCandidateResumes(),
          interviewService.getCandidateInterviewHistory(),
          candidateService.getProfile(),
        ]);

        if (profileRes.status === 'fulfilled' && profileRes.value?.data) {
          const prof = profileRes.value.data;
          if (prof.positionGoal) {
            setPosition(prof.positionGoal);
          }
        }

        if (cvsRes.status === 'fulfilled') {
          const cvPayload = (cvsRes.value as any)?.data ?? cvsRes.value;
          if (Array.isArray(cvPayload)) {
            setResumes(cvPayload);
            if (cvPayload.length > 0) {
              const foundDefault = cvPayload.find((c: CvItem) => c.isDefault);
              if (foundDefault) {
                setSelectedCvId(foundDefault.id);
                setUseExistingCv(true);
              } else {
                setSelectedCvId(cvPayload[0].id);
                setUseExistingCv(true);
              }
            }
          }
        }

        if (history.status === 'fulfilled') {
          const historyPayload = (history.value as any)?.data ?? history.value;
          if (Array.isArray(historyPayload)) {
            setHistorySessions(historyPayload);
          }
        }
      } catch (e) {
        console.debug('Failed to load initial interview page data:', e);
      }
    };

    loadData();
  }, []);

  const handleGoToStep = (step: 1 | 2 | 3) => {
    const el = document.getElementById(`interview-step-${step}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleStartClick = () => {
    const missing: MissingFieldItem[] = [];
    if (!position) {
      missing.push({
        id: 'position',
        step: 1,
        title: 'Vị trí ứng tuyển mục tiêu',
        hint: 'Vui lòng chọn vị trí mục tiêu (Frontend, Backend, Mobile, Fullstack...) tại Bước 1',
      });
    }
    if (!level) {
      missing.push({
        id: 'level',
        step: 1,
        title: 'Cấp bậc mong muốn',
        hint: 'Vui lòng chọn cấp bậc mong muốn (Intern hoặc Fresher) tại Bước 1',
      });
    }
    if (!interviewType) {
      missing.push({
        id: 'interviewType',
        step: 3,
        title: 'Hình thức phỏng vấn',
        hint: 'Vui lòng chọn hình thức phỏng vấn (Phỏng vấn Video hoặc Trò chuyện Văn bản) tại Bước 3',
      });
    }

    if (missing.length > 0) {
      setMissingFields(missing);
      setIsValidationModalOpen(true);
      return;
    }

    setIsPreFlightOpen(true);
  };

  const handleConfirmStart = async () => {
    setIsStarting(true);
    try {
      // Chuẩn hóa và kiểm tra UUID CV hợp lệ (36 ký tự)
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      let finalCvId: string | undefined = undefined;

      if (useExistingCv && selectedCvId && uuidRegex.test(selectedCvId)) {
        finalCvId = selectedCvId;
      } else if (!useExistingCv && selectedFile) {
        try {
          const uploadRes = await resumeService.uploadResume(selectedFile);
          const uploadedId = (uploadRes as any)?.data?.id || (uploadRes as any)?.id;
          if (uploadedId && uuidRegex.test(uploadedId)) {
            finalCvId = uploadedId;
          }
        } catch (uploadErr) {
          console.warn('>>> Upload CV thất bại, tiếp tục phỏng vấn không dùng CV:', uploadErr);
        }
      }

      // Chuyển đổi mã vị trí sang tên hiển thị chuẩn
      const positionLabel =
        position === 'BACKEND_DEVELOPER'
          ? 'Backend Developer'
          : position === 'FRONTEND_DEVELOPER'
          ? 'Frontend Developer'
          : position === 'FULLSTACK_DEVELOPER'
          ? 'Fullstack Developer'
          : position === 'MOBILE_DEVELOPER'
          ? 'Mobile Developer'
          : position === 'DEVOPS_ENGINEER'
          ? 'DevOps Engineer'
          : position === 'DATA_ENGINEER'
          ? 'Data Engineer'
          : position === 'AI_ENGINEER'
          ? 'AI Engineer'
          : 'Software Engineer';

      const rawTopic = techStack.length > 0 ? techStack.join(', ') : jobDescription;
      // Giới hạn độ dài topic an toàn tối đa 240 ký tự (tránh vượt quá column topic varchar(255))
      const safeTopic = (rawTopic || 'Kiến thức cốt lõi & Tình huống thực tế').slice(0, 240);

      const payload: any = {
        position: positionLabel,
        level: level,
        topic: safeTopic,
        mode: interviewType === 'TEXT_CHAT' ? 'TEXT_CHAT' : 'VIDEO_CALL',
        type: 'FULL',
      };

      // Chỉ gửi cvId khi có UUID hợp lệ
      if (finalCvId) {
        payload.cvId = finalCvId;
      }

      console.info('>>> [InterviewPage] Gửi yêu cầu startInterview:', JSON.stringify(payload, null, 2));
      const session = await interviewService.startInterview(payload);

      setIsPreFlightOpen(false);
      navigate(`/interview/room/${session.id}`);
    } catch (err: any) {
      console.error('>>> [InterviewPage] startInterview error details:', JSON.stringify(err, null, 2));
      let errorMsg = '';
      if (err?.message) {
        errorMsg = err.message;
      } else if (err?.response?.data?.message) {
        errorMsg = err.response.data.message;
      } else if (typeof err === 'object') {
        errorMsg = JSON.stringify(err);
      } else {
        errorMsg = String(err);
      }

      if (err?.data && typeof err.data === 'object') {
        const details = Object.entries(err.data)
          .map(([k, v]) => `${k}: ${v}`)
          .join(', ');
        if (details) errorMsg += ` (${details})`;
      }

      setIsPreFlightOpen(false);
      setErrorMessage(errorMsg || 'Lỗi hệ thống máy chủ, vui lòng thử lại sau.');
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 animate-fadeIn">
      {/* 1. Header Banner & Mascot Devie */}
      <InterviewHeader />

      {/* 2. Devie Guidance Bar */}
      <DevieGuidanceBar message="Chào bạn! Hãy cấu hình vị trí ứng tuyển, tải CV và thực hiện kiểm tra thiết bị để bắt đầu buổi phỏng vấn cùng AI Devie nhé!" />

      {/* 3. Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: 3-Step Stepper Configuration Form (70%) */}
        <div className="lg:col-span-8 space-y-8">
          <div className="relative pl-6 sm:pl-10 space-y-10">
            {/* ================= STEP 1 ================= */}
            <div id="interview-step-1" className="relative group scroll-mt-24">
              {/* Connecting line từ Step 1 xuống Step 2 */}
              <div 
                className={`absolute -left-[16px] sm:-left-[20px] top-8 -bottom-10 w-1 rounded-full transition-all duration-500 z-0 ${
                  isStep1Done 
                    ? 'bg-gradient-to-b from-blue-600 via-brand-600 to-indigo-600 shadow-[0_0_12px_rgba(37,99,235,0.45)]' 
                    : 'bg-slate-200 dark:bg-slate-800'
                }`} 
              />

              {/* Step 1 Badge */}
              <div 
                className={`absolute -left-[30px] sm:-left-[34px] top-0 w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center transition-all duration-300 z-10 ${
                  isStep1Done
                    ? 'bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/35 ring-4 ring-blue-100 dark:ring-blue-950/70 scale-105'
                    : 'bg-white dark:bg-slate-900 border-2 border-brand-500 text-brand-600 dark:text-brand-400 shadow-md ring-4 ring-brand-500/20'
                }`}
              >
                {isStep1Done ? <Check className="w-4 h-4 stroke-[3]" /> : '1'}
              </div>

              {/* Step 1 Card Container */}
              <div 
                className={`p-6 sm:p-7 rounded-3xl bg-white dark:bg-slate-900/95 transition-all duration-300 ${
                  isStep1Done
                    ? 'border-2 border-emerald-500/40 dark:border-emerald-500/30 shadow-[0_8px_30px_rgba(16,185,129,0.06)]'
                    : 'border-2 border-slate-200/90 dark:border-slate-800 shadow-[0_10px_32px_rgba(0,0,0,0.06)] hover:shadow-[0_16px_40px_rgba(0,0,0,0.09)]'
                }`}
              >
                <Step1BasicInfo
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

            {/* ================= STEP 2 ================= */}
            <div id="interview-step-2" className="relative group scroll-mt-24">
              {/* Connecting line từ Step 2 xuống Step 3 */}
              <div 
                className={`absolute -left-[16px] sm:-left-[20px] top-8 -bottom-10 w-1 rounded-full transition-all duration-500 z-0 ${
                  isStep2Done 
                    ? 'bg-gradient-to-b from-indigo-600 via-brand-600 to-blue-600 shadow-[0_0_12px_rgba(99,102,241,0.45)]' 
                    : 'bg-slate-200 dark:bg-slate-800'
                }`} 
              />

              {/* Step 2 Badge */}
              <div 
                className={`absolute -left-[30px] sm:-left-[34px] top-0 w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center transition-all duration-300 z-10 ${
                  isStep2Done
                    ? 'bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/35 ring-4 ring-blue-100 dark:ring-blue-950/70 scale-105'
                    : isStep1Done
                    ? 'bg-white dark:bg-slate-900 border-2 border-blue-600 text-blue-600 dark:text-blue-400 shadow-lg shadow-blue-500/25 ring-4 ring-blue-500/30 animate-pulse scale-105'
                    : 'bg-slate-100 dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-700 text-slate-400 shadow-xs ring-4 ring-slate-50 dark:ring-slate-950'
                }`}
              >
                {isStep2Done ? <Check className="w-4 h-4 stroke-[3]" /> : '2'}
              </div>

              {/* Step 2 Card Container */}
              <div 
                className={`p-6 sm:p-7 rounded-3xl bg-white dark:bg-slate-900/95 transition-all duration-300 ${
                  isStep2Done
                    ? 'border-2 border-emerald-500/40 dark:border-emerald-500/30 shadow-[0_8px_30px_rgba(16,185,129,0.06)]'
                    : isStep1Done
                    ? 'border-2 border-blue-500/70 dark:border-blue-500/60 shadow-[0_12px_36px_rgba(37,99,235,0.12)] ring-4 ring-blue-500/10'
                    : 'border-2 border-slate-200/80 dark:border-slate-800 shadow-[0_8px_24px_rgba(0,0,0,0.04)] opacity-95'
                }`}
              >
                <Step2CvUpload
                  selectedFile={selectedFile}
                  onFileSelect={setSelectedFile}
                  resumes={resumes}
                  selectedCvId={selectedCvId}
                  onSelectCvId={(id) => {
                    setSelectedCvId(id || undefined);
                    setUseExistingCv(Boolean(id));
                  }}
                />
              </div>
            </div>

            {/* ================= STEP 3 ================= */}
            <div id="interview-step-3" className="relative group scroll-mt-24">
              {/* Step 3 Badge */}
              <div 
                className={`absolute -left-[30px] sm:-left-[34px] top-0 w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center transition-all duration-300 z-10 ${
                  isStep3Done && isStep2Done
                    ? 'bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/35 ring-4 ring-blue-100 dark:ring-blue-950/70 scale-105'
                    : isStep2Done
                    ? 'bg-white dark:bg-slate-900 border-2 border-blue-600 text-blue-600 dark:text-blue-400 shadow-lg shadow-blue-500/25 ring-4 ring-blue-500/30 animate-pulse scale-105'
                    : 'bg-slate-100 dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-700 text-slate-400 shadow-xs ring-4 ring-slate-50 dark:ring-slate-950'
                }`}
              >
                {isStep3Done && isStep2Done ? <Check className="w-4 h-4 stroke-[3]" /> : '3'}
              </div>

              {/* Step 3 Card Container */}
              <div 
                className={`p-6 sm:p-7 rounded-3xl bg-white dark:bg-slate-900/95 transition-all duration-300 ${
                  isStep3Done && isStep2Done
                    ? 'border-2 border-emerald-500/40 dark:border-emerald-500/30 shadow-[0_8px_30px_rgba(16,185,129,0.06)]'
                    : isStep2Done
                    ? 'border-2 border-blue-500/70 dark:border-blue-500/60 shadow-[0_12px_36px_rgba(37,99,235,0.12)] ring-4 ring-blue-500/10'
                    : 'border-2 border-slate-200/80 dark:border-slate-800 shadow-[0_8px_24px_rgba(0,0,0,0.04)] opacity-95'
                }`}
              >
                <Step3ModeConfig
                  interviewType={interviewType}
                  onInterviewTypeChange={(type) => setInterviewType(type === 'VIDEO_CALL' ? 'VIDEO_CALL' : 'TEXT_CHAT')}
                />
              </div>
            </div>
          </div>

          {/* Large CTA Start Button */}
          <div className="pt-4 flex items-center justify-center">
            <button
              type="button"
              onClick={handleStartClick}
              disabled={isStarting}
              className="inline-flex items-center justify-center gap-2.5 px-10 sm:px-12 py-3.5 sm:py-4 rounded-2xl text-base sm:text-lg font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-98 transition-all duration-200 shadow-sm hover:shadow-md cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Bắt đầu phỏng vấn cùng Devie</span>
            </button>
          </div>
        </div>

        {/* Right Column: History Sidebar (30%) */}
        <div className="lg:col-span-4 sticky top-24 space-y-6">
          <InterviewHistorySidebar
            historyItems={(Array.isArray(historySessions) ? historySessions : []).map((s) => ({
              id: s.id,
              position: s.position,
              level: s.level as any,
              type: s.mode as any,
              score: s.overallScore,
              date: s.createdAt ? new Date(s.createdAt).toLocaleDateString('vi-VN') : '',
              status: s.status as any,
            }))}
            onViewReport={(id) => navigate(`/interview/report/${id}`)}
            onResumeSession={(id) => navigate(`/interview/room/${id}`)}
          />
        </div>
      </div>

      {/* Pre-Flight Modal */}
      <PreFlightModal
        isOpen={isPreFlightOpen}
        onClose={() => setIsPreFlightOpen(false)}
        onConfirm={handleConfirmStart}
        isLoading={isStarting}
        mode={interviewType || 'VIDEO_CALL'}
      />

      {/* Missing Information Validation Pop-up Modal */}
      <InterviewValidationModal
        isOpen={isValidationModalOpen}
        onClose={() => setIsValidationModalOpen(false)}
        missingFields={missingFields}
        onGoToStep={handleGoToStep}
      />

      {/* Error Pop-up Modal khi lỗi không tạo được phiên phỏng vấn */}
      <InterviewErrorModal
        isOpen={Boolean(errorMessage)}
        onClose={() => setErrorMessage(null)}
        message={errorMessage || ''}
      />
    </div>
  );
};
