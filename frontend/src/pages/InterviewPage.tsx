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
import { interviewService } from '@/services/interviewService';
import { resumeService, CvItem } from '@/services/resumeService';
import { candidateService } from '@/services/candidateService';
import { Sparkles, Play } from 'lucide-react';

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

  const [interviewType, setInterviewType] = useState<'VIDEO_CALL' | 'TEXT_CHAT' | ''>('');
  const [isPreFlightOpen, setIsPreFlightOpen] = useState<boolean>(false);
  const [isStarting, setIsStarting] = useState<boolean>(false);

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

  const handleStartClick = () => {
    if (!position) {
      alert('Vui lòng chọn vị trí ứng tuyển trước khi bắt đầu phỏng vấn.');
      return;
    }
    if (!level) {
      alert('Vui lòng chọn cấp bậc mong muốn trước khi bắt đầu phỏng vấn.');
      return;
    }
    if (!interviewType) {
      alert('Vui lòng chọn hình thức phỏng vấn (Video call hoặc Dạng chat) tại Bước 3 trước khi bắt đầu.');
      return;
    }
    setIsPreFlightOpen(true);
  };

  const handleConfirmStart = async () => {
    setIsStarting(true);
    try {
      // If user uploaded a new CV file, upload it first
      let cvIdToUse = useExistingCv ? selectedCvId : undefined;
      if (!useExistingCv && selectedFile) {
        try {
          const uploadRes = await resumeService.uploadResume(selectedFile);
          cvIdToUse = uploadRes.data.id;
        } catch (err) {
          console.warn('Upload CV failed, continuing with direct input');
        }
      }

      // Convert position string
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

      const topicStr = techStack.length > 0 ? techStack.join(', ') : jobDescription;

      const session = await interviewService.startInterview({
        cvId: cvIdToUse,
        position: positionLabel,
        level: level,
        topic: topicStr || 'Kiến thức cốt lõi & Tình huống thực tế',
        mode: interviewType === 'TEXT_CHAT' ? 'TEXT_CHAT' : 'VIDEO_CALL',
        type: 'FULL',
      });

      setIsPreFlightOpen(false);
      navigate(`/interview/room/${session.id}`);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Không thể khởi tạo phòng phỏng vấn. Vui lòng thử lại.');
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
            {/* Vertical Connecting Stepper Line */}
            <div className="absolute left-[17px] sm:left-[21px] top-6 bottom-6 w-0.5 bg-slate-300 dark:bg-slate-700/80 -z-10" />

            {/* ================= STEP 1 ================= */}
            <div className="relative group">
              <div className="absolute -left-[30px] sm:-left-[34px] top-0 w-8 h-8 rounded-full bg-white dark:bg-slate-900 border-2 border-brand-500 text-brand-600 dark:text-brand-400 font-bold text-xs flex items-center justify-center shadow-md ring-4 ring-slate-50 dark:ring-slate-950">
                1
              </div>

              <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800/80 shadow-sm transition hover:shadow-md">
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
            <div className="relative group">
              <div className="absolute -left-[30px] sm:-left-[34px] top-0 w-8 h-8 rounded-full bg-white dark:bg-slate-900 border-2 border-brand-500 text-brand-600 dark:text-brand-400 font-bold text-xs flex items-center justify-center shadow-md ring-4 ring-slate-50 dark:ring-slate-950">
                2
              </div>

              <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800/80 shadow-sm transition hover:shadow-md">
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
            <div className="relative group">
              <div className="absolute -left-[30px] sm:-left-[34px] top-0 w-8 h-8 rounded-full bg-white dark:bg-slate-900 border-2 border-brand-500 text-brand-600 dark:text-brand-400 font-bold text-xs flex items-center justify-center shadow-md ring-4 ring-slate-50 dark:ring-slate-950">
                3
              </div>

              <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800/80 shadow-sm transition hover:shadow-md">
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
              className="relative inline-flex items-center justify-center gap-3 px-10 sm:px-14 py-3.5 sm:py-4 rounded-2xl text-base sm:text-lg font-bold text-white bg-gradient-to-r from-brand-600 via-indigo-600 to-blue-600 hover:from-brand-500 hover:to-indigo-500 active:scale-98 transition-all duration-300 shadow-lg shadow-brand-500/25 hover:shadow-brand-500/40 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed group overflow-hidden"
            >
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-1000 ease-in-out pointer-events-none" />

              <Play className="w-5 h-5 fill-current transition-transform group-hover:scale-110" />
              <span>Bắt đầu phỏng vấn cùng Devie</span>
              <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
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
    </div>
  );
};
