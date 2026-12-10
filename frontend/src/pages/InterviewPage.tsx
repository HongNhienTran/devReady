import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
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
import { Play, Check, Zap } from 'lucide-react';

interface InterviewNavigationState {
  position?: string;
  level?: string;
  techStack?: string[];
  cvId?: string;
  jobDescription?: string;
}

const normalizePosition = (rawPos?: string): Position | '' => {
  if (!rawPos) return '';
  const trimmed = rawPos.trim();
  const upper = trimmed.toUpperCase();
  const upperUnderscore = upper.replace(/[\s\-/]+/g, '_');

  const validPositions: Position[] = [
    'FRONTEND_DEVELOPER',
    'BACKEND_DEVELOPER',
    'FULLSTACK_DEVELOPER',
    'MOBILE_DEVELOPER',
    'DEVOPS_ENGINEER',
    'DATA_ENGINEER',
    'AI_ENGINEER',
    'QA_AUTOMATION',
  ];

  if (validPositions.includes(upperUnderscore as Position)) {
    return upperUnderscore as Position;
  }

  if (upperUnderscore.includes('FRONTEND') || upperUnderscore.includes('FRONT_END')) return 'FRONTEND_DEVELOPER';
  if (upperUnderscore.includes('BACKEND') || upperUnderscore.includes('BACK_END')) return 'BACKEND_DEVELOPER';
  if (upperUnderscore.includes('FULLSTACK') || upperUnderscore.includes('FULL_STACK')) return 'FULLSTACK_DEVELOPER';
  if (upperUnderscore.includes('MOBILE') || upperUnderscore.includes('ANDROID') || upperUnderscore.includes('IOS') || upperUnderscore.includes('FLUTTER')) return 'MOBILE_DEVELOPER';
  if (upperUnderscore.includes('DEVOPS') || upperUnderscore.includes('CLOUD')) return 'DEVOPS_ENGINEER';
  if (upperUnderscore.includes('DATA')) return 'DATA_ENGINEER';
  if (upperUnderscore.includes('AI') || upperUnderscore.includes('MACHINE_LEARNING') || upperUnderscore.includes('ML')) return 'AI_ENGINEER';
  if (upperUnderscore.includes('QA') || upperUnderscore.includes('TESTER') || upperUnderscore.includes('TESTING')) return 'QA_AUTOMATION';

  return '';
};

const normalizeLevel = (rawLevel?: string): CandidateLevel | '' => {
  if (!rawLevel) return '';
  const upper = rawLevel.trim().toUpperCase();
  if (upper.includes('INTERN')) return 'INTERN';
  if (upper.includes('FRESHER')) return 'FRESHER';
  return '';
};

export const InterviewPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const navState = location.state as InterviewNavigationState | null;

  // Form State - Nhận dữ liệu pre-fill từ Báo cáo đánh giá CV nếu có
  const [position, setPosition] = useState<Position | ''>(() => normalizePosition(navState?.position));
  const [level, setLevel] = useState<CandidateLevel | ''>(() => normalizeLevel(navState?.level));
  const [jobDescription, setJobDescription] = useState<string>(() => navState?.jobDescription || '');

  const [resumes, setResumes] = useState<CvItem[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [useExistingCv, setUseExistingCv] = useState<boolean>(() => Boolean(navState?.cvId));
  const [selectedCvId, setSelectedCvId] = useState<string | undefined>(() => navState?.cvId || undefined);

  const [interviewType, setInterviewType] = useState<'VIDEO_CALL' | 'TEXT_CHAT' | ''>('');

  const [isPreFlightOpen, setIsPreFlightOpen] = useState<boolean>(false);
  const [isStarting, setIsStarting] = useState<boolean>(false);
  const [quickFocusAreas, setQuickFocusAreas] = useState<string[]>([]);

  const isQuickMode = new URLSearchParams(location.search).get('mode') === 'quick';

  useEffect(() => {
    if (!isQuickMode) {
      setQuickFocusAreas([]);
      return;
    }
    let active = true;
    interviewService
      .getQuickDrillConfig()
      .then((cfg) => {
        if (!active || !cfg) return;
        const normPos = normalizePosition(cfg.position);
        if (normPos) setPosition(normPos);
        const normLvl = normalizeLevel(cfg.level);
        if (normLvl) setLevel(normLvl);
        if (cfg.cvId) {
          setSelectedCvId(cfg.cvId);
          setUseExistingCv(true);
          setSelectedFile(null);
        }
        if (cfg.synthesizedJd) {
          setJobDescription(cfg.synthesizedJd);
        }
        setQuickFocusAreas(Array.isArray(cfg.focusAreas) ? cfg.focusAreas : []);
      })
      .catch(() => {
        if (!active) return;
        if (!position) setPosition('BACKEND_DEVELOPER');
        if (!level) setLevel('FRESHER');
        if (!jobDescription.trim()) {
          setJobDescription('Tập trung luyện tập kiến thức cốt lõi, xử lý sự cố thực tế và trả lời chuẩn STAR.');
        }
      });
    return () => {
      active = false;
    };
  }, [isQuickMode]);

  // Cập nhật state nếu location.state thay đổi
  useEffect(() => {
    if (navState) {
      if (navState.position) {
        const normPos = normalizePosition(navState.position);
        if (normPos) setPosition(normPos);
      }
      if (navState.level) {
        const normLvl = normalizeLevel(navState.level);
        if (normLvl) setLevel(normLvl);
      }
      if (navState.jobDescription !== undefined) {
        setJobDescription(navState.jobDescription);
      }
      if (navState.cvId) {
        setSelectedCvId(navState.cvId);
        setUseExistingCv(true);
        setSelectedFile(null);
      }
    }
  }, [location.state]);

  // Trạng thái hoàn thành từng bước để kết nối đường line và đánh dấu nhắc nhở
  const isStep1Done = Boolean(position && level && jobDescription.trim());
  const isStep2Done = Boolean(selectedFile || (useExistingCv && selectedCvId));
  const isStep3Done = Boolean(interviewType);

  // Modal thông báo lỗi khởi tạo phỏng vấn
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modal cảnh báo thiếu thông tin trước phỏng vấn
  const [isValidationModalOpen, setIsValidationModalOpen] = useState<boolean>(false);
  const [missingFields, setMissingFields] = useState<MissingFieldItem[]>([]);

  // History State
  const [historySessions, setHistorySessions] = useState<InterviewSession[]>([]);

  // Load existing CVs and interview history
  useEffect(() => {
    const loadData = async () => {
      try {
        const [cvsRes, history] = await Promise.allSettled([
          resumeService.getCandidateResumes(),
          interviewService.getCandidateInterviewHistory(),
        ]);

        if (cvsRes.status === 'fulfilled') {
          const cvPayload = (cvsRes.value as any)?.data ?? cvsRes.value;
          if (Array.isArray(cvPayload)) {
            setResumes(cvPayload);
            if (cvPayload.length > 0) {
              const navCvId = navState?.cvId || selectedCvId;
              if (navCvId && cvPayload.some((c: CvItem) => c.id === navCvId)) {
                setSelectedCvId(navCvId);
                setUseExistingCv(true);
              } else if (!selectedCvId && !navCvId) {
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
        hint: 'Vui lòng chọn vị trí mục tiêu (Frontend, Backend, Mobile, Fullstack...) tại Bước\u00A01',
      });
    }
    if (!level) {
      missing.push({
        id: 'level',
        step: 1,
        title: 'Cấp bậc mong muốn',
        hint: 'Vui lòng chọn cấp bậc mong muốn (Intern hoặc Fresher) tại Bước\u00A01',
      });
    }
    if (!jobDescription || !jobDescription.trim()) {
      missing.push({
        id: 'jobDescription',
        step: 1,
        title: 'Bản mô tả công việc (JD)',
        hint: 'Vui lòng dán nội dung bản mô tả công việc (JD) mục tiêu tại Bước\u00A01',
      });
    }
    if (!interviewType) {
      missing.push({
        id: 'interviewType',
        step: 3,
        title: 'Hình thức phỏng vấn',
        hint: 'Vui lòng chọn hình thức phỏng vấn (Phỏng vấn Video hoặc Trò chuyện Văn bản) tại Bước\u00A03',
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

      const rawTopic = jobDescription.trim() || 'Kiến thức cốt lõi & Tình huống thực tế';
      // Giới hạn độ dài topic an toàn tối đa 240 ký tự (tránh vượt quá column topic varchar(255))
      const safeTopic = rawTopic.slice(0, 240);

      const moduleMap: Record<string, boolean> = {
        FUNDAMENTALS: true,
        PROBLEM_SOLVING: true,
        CODE_READING: true,
        DEBUGGING: true,
        TESTING: true,
        PROJECT_EXPERIENCE: true,
        LEARNING_OWNERSHIP: true,
        CODING: false,
      };

      const payload: any = {
        position: positionLabel,
        level: level,
        topic: safeTopic,
        mode: interviewType === 'TEXT_CHAT' ? 'TEXT_CHAT' : 'VIDEO_CALL',
        type: 'FULL',
        durationMinutes: 30,

        modules: moduleMap,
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
      <DevieGuidanceBar
        message={
          isQuickMode
            ? 'Devie đã tổng hợp sẵn các kỹ năng thiếu từ CV và điểm yếu ở các buổi phỏng vấn trước của bạn vào Bước 1 & 2. Hãy chọn hình thức phỏng vấn ở Bước 3 và bấm Bắt đầu để vào phòng thi chuẩn F11!'
            : Boolean(navState?.position || navState?.cvId)
              ? 'Chào bạn! Devie đã tự động liên kết vị trí ứng tuyển, cấp bậc, CV và JD từ kết quả Đánh giá CV của bạn. Hãy chọn hình thức phỏng vấn ở Bước 3 để bắt đầu ngay nhé!'
              : 'Chào bạn! Hãy cấu hình vị trí ứng tuyển, tải CV và thực hiện kiểm tra thiết bị để bắt đầu buổi phỏng vấn cùng AI Devie nhé!'
        }
      />

      {isQuickMode && quickFocusAreas.length > 0 && (
        <div className="rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/60 p-4 space-y-2">
          <div className="flex items-center gap-2 text-sm font-extrabold text-sky-900 dark:text-sky-200">
            <Zap className="w-4 h-4 text-sky-600" />
            <span>Các điểm vướng mắc được tổng hợp riêng cho bạn:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {quickFocusAreas.map((area, idx) => (
              <span
                key={idx}
                className="px-3 py-1 rounded-full bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800 text-xs font-bold text-sky-800 dark:text-sky-300"
              >
                {area}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Quick Drill Trigger Bar */}
      {!isQuickMode && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => navigate('/interview?mode=quick')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/40 dark:hover:bg-sky-900/50 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800 text-xs font-bold transition-colors"
          >
            <Zap className="w-4 h-4" />
            Luyện nhanh phỏng vấn (Quick Drill)
          </button>
        </div>
      )}

      {/* 3. Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: 3-Step Stepper Configuration Form (70%) */}
        <div className="lg:col-span-8 space-y-8">
          <div className="relative pl-6 sm:pl-10 space-y-10">
            {/* ================= STEP 1 ================= */}
            <div id="interview-step-1" className="relative group scroll-mt-24">
              {/* Connecting line từ Step 1 xuống Step 2 */}
              <div 
                className={`absolute -left-[15px] sm:-left-[19px] top-7 -bottom-10 w-0.5 rounded-full transition-colors duration-300 z-0 ${
                  isStep1Done 
                    ? 'bg-brand-600 dark:bg-brand-500' 
                    : 'bg-slate-200 dark:bg-slate-800'
                }`} 
              />

              {/* Step 1 Badge */}
              <div 
                className={`absolute -left-[28px] sm:-left-[32px] top-0 w-7 h-7 rounded-full font-semibold text-xs flex items-center justify-center transition-colors z-10 ${
                  isStep1Done
                    ? 'bg-brand-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-900 border-2 border-brand-600 text-brand-600'
                }`}
              >
                {isStep1Done ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : '1'}
              </div>

              {/* Step 1 Card Container */}
              <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-sm transition">
                <Step1BasicInfo
                  position={position}
                  onPositionChange={setPosition}
                  level={level}
                  onLevelChange={setLevel}
                  jobDescription={jobDescription}
                  onJobDescriptionChange={setJobDescription}
                />
              </div>
            </div>

            {/* ================= STEP 2 ================= */}
            <div id="interview-step-2" className="relative group scroll-mt-24">
              {/* Connecting line từ Step 2 xuống Step 3 */}
              <div 
                className={`absolute -left-[15px] sm:-left-[19px] top-7 -bottom-10 w-0.5 rounded-full transition-colors duration-300 z-0 ${
                  isStep2Done 
                    ? 'bg-brand-600 dark:bg-brand-500' 
                    : 'bg-slate-200 dark:bg-slate-800'
                }`} 
              />

              {/* Step 2 Badge */}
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

              {/* Step 2 Card Container */}
              <div className={`p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-900/90 border transition shadow-xs hover:shadow-sm ${
                isStep1Done && !isStep2Done
                  ? 'border-brand-500/50 dark:border-brand-500/40'
                  : 'border-slate-200/80 dark:border-slate-800'
              }`}>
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
                className={`absolute -left-[28px] sm:-left-[32px] top-0 w-7 h-7 rounded-full font-semibold text-xs flex items-center justify-center transition-colors z-10 ${
                  isStep3Done && isStep2Done
                    ? 'bg-brand-600 text-white shadow-xs'
                    : isStep2Done
                    ? 'bg-white dark:bg-slate-900 border-2 border-brand-600 text-brand-600 shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-400'
                }`}
              >
                {isStep3Done && isStep2Done ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : '3'}
              </div>

              {/* Step 3 Card Container */}
              <div className={`p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-900/90 border transition shadow-xs hover:shadow-sm ${
                isStep2Done && !isStep3Done
                  ? 'border-brand-500/50 dark:border-brand-500/40'
                  : 'border-slate-200/80 dark:border-slate-800'
              }`}>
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
