import React, { useState, useEffect } from 'react';
import { Position, CandidateLevel } from '@/types';
import { ResumeHeader } from '@/components/resume/ResumeHeader';
import { DevieGuidanceBar } from '@/components/interview/DevieGuidanceBar';
import { ResumeStep1TargetInfo } from '@/components/resume/ResumeStep1TargetInfo';
import { ResumeStep2Upload } from '@/components/resume/ResumeStep2Upload';
import { ResumeHistorySidebar } from '@/components/resume/ResumeHistorySidebar';
import { resumeService, CvItem, CvAnalysisResult } from '@/services/resumeService';
import { candidateService } from '@/services/candidateService';
import { ResumeEditorModal } from '@/components/resume/editor/ResumeEditorModal';
import { Sparkles, FileSearch, Award, CheckCircle2, AlertTriangle, Lightbulb, X, TrendingUp, FileText } from 'lucide-react';

export const ResumePage: React.FC = () => {
  // Form State - Không chọn sẵn, tự chọn hoặc tải từ Profile
  const [position, setPosition] = useState<Position | ''>('');
  const [level, setLevel] = useState<CandidateLevel | ''>('');
  const [techStack, setTechStack] = useState<string[]>([]);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedCvId, setSelectedCvId] = useState<string | null>(null);

  // Data State
  const [resumes, setResumes] = useState<CvItem[]>([]);
  const [historyAnalyses, setHistoryAnalyses] = useState<CvAnalysisResult[]>([]);
  
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedReport, setSelectedReport] = useState<CvAnalysisResult | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState<boolean>(false);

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

  const handleStartAnalysis = async () => {
    setErrorMessage(null);

    // Validation
    if (!position) {
      setErrorMessage('Vui lòng chọn vị trí ứng tuyển mục tiêu trước khi đánh giá CV.');
      return;
    }
    if (!level) {
      setErrorMessage('Vui lòng chọn cấp bậc mong muốn trước khi đánh giá CV.');
      return;
    }
    if (!selectedFile && !selectedCvId) {
      setErrorMessage('Vui lòng chọn một CV trong kho của bạn hoặc tải lên tệp mới từ thiết bị.');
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
      });

      if (evalRes.data) {
        setSelectedReport(evalRes.data);
        // Cập nhật lại lịch sử
        setHistoryAnalyses(prev => [evalRes.data, ...prev]);
        // Tải lại danh sách CV để cập nhật điểm mới nhất
        loadResumeData();
      }
    } catch (err: any) {
      console.error('Lỗi khi phân tích CV:', err);
      const msg = err.response?.data?.message || err.message || 'Có lỗi xảy ra trong quá trình phân tích CV.';
      setErrorMessage(msg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 animate-fadeIn">
      {/* 1. Header Banner & Mascot CV */}
      <ResumeHeader />

      {/* 2. Devie Guidance Bar */}
      <DevieGuidanceBar message="Chào bạn! Bạn hãy thiết lập vị trí mục tiêu và tải lên CV của mình để AI đối soát và phân tích nhé!" />

      {/* Error Alert Banner */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/70 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button onClick={() => setErrorMessage(null)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-lg">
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
            <div className="relative group">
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
                />
              </div>
            </div>

            {/* ================= STEP 2: REAL UPLOAD CV ================= */}
            <div className="relative group">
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
              className="relative inline-flex items-center justify-center gap-3 px-10 sm:px-14 py-3.5 sm:py-4 rounded-2xl text-base sm:text-lg font-bold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-brand-600 hover:from-blue-500 hover:to-indigo-500 active:scale-98 transition-all duration-300 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed group overflow-hidden"
            >
              {/* Shimmer Effect */}
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-1000 ease-in-out pointer-events-none" />

              {isAnalyzing ? (
                <>
                  <span className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin" />
                  <span>AI Devie đang đọc và đối soát CV...</span>
                </>
              ) : (
                <>
                  <FileSearch className="w-5 h-5 transition-transform group-hover:scale-110" />
                  <span>Bắt đầu đánh giá CV</span>
                  <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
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
            onViewReport={(report) => setSelectedReport(report)}
          />
        </div>

      </div>

      {/* Detailed ATS Evaluation Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-3xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-7 space-y-6 max-h-[90vh] overflow-y-auto custom-scrollbar animate-scaleUp">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-200 dark:border-blue-800/80">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                    Kết Quả Đánh Giá ATS: {selectedReport.targetPosition}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Cấp bậc: <span className="font-semibold text-slate-700 dark:text-slate-300">{selectedReport.targetLevel}</span>
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedReport(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Suggested Job By KNN Banner */}
            {selectedReport.suggestedJob && (
              <div className="p-3.5 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 flex items-center justify-between flex-wrap gap-2 text-xs sm:text-sm">
                <span className="text-slate-600 dark:text-slate-400">
                  🤖 Vị trí AI phân loại phù hợp nhất với CV của bạn:
                </span>
                <span className="font-bold text-indigo-700 dark:text-indigo-300 bg-white dark:bg-indigo-900/60 px-3 py-1 rounded-xl shadow-2xs border border-indigo-200 dark:border-indigo-700">
                  {selectedReport.suggestedJob}
                </span>
              </div>
            )}

            {/* Score Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border border-blue-200 dark:border-blue-800/60 text-center">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Điểm Tổng Thể</p>
                <p className="text-2xl sm:text-3xl font-black text-brand-600 dark:text-brand-400 mt-1">
                  {selectedReport.overallScore}/100
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-center">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Định Dạng (20%)</p>
                <p className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-200 mt-1">
                  {selectedReport.formatScore || 85}/100
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-center">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Kỹ Năng (35%)</p>
                <p className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-200 mt-1">
                  {selectedReport.skillsScore || 80}/100
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-center">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Kinh Nghiệm (30%)</p>
                <p className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-200 mt-1">
                  {selectedReport.experienceScore || 78}/100
                </p>
              </div>
            </div>

            {/* Skills Gap Analysis: Matched vs Missing */}
            {(selectedReport.matchedSkills?.length || selectedReport.missingSkills?.length) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                {selectedReport.matchedSkills && selectedReport.matchedSkills.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      Kỹ năng đã có ({selectedReport.matchedSkills.length})
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedReport.matchedSkills.map((sk, idx) => (
                        <span key={idx} className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-100/70 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300/60 dark:border-emerald-800/60">
                          ✓ {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedReport.missingSkills && selectedReport.missingSkills.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4" />
                      Kỹ năng gợi ý bổ sung ({selectedReport.missingSkills.length})
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedReport.missingSkills.map((sk, idx) => (
                        <span key={idx} className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-amber-100/70 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300/60 dark:border-amber-800/60">
                          + {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Strengths Section */}
            {selectedReport.strengths && selectedReport.strengths.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Điểm mạnh nổi bật</span>
                </h4>
                <ul className="space-y-2">
                  {selectedReport.strengths.map((st, i) => (
                    <li key={i} className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 bg-emerald-50/60 dark:bg-emerald-950/30 p-3 rounded-xl border border-emerald-200/60 dark:border-emerald-900/40">
                      • {st}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Weaknesses Section */}
            {selectedReport.weaknesses && selectedReport.weaknesses.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-amber-700 dark:text-amber-400 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Điểm cần hoàn thiện</span>
                </h4>
                <ul className="space-y-2">
                  {selectedReport.weaknesses.map((wk, i) => (
                    <li key={i} className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 bg-amber-50/60 dark:bg-amber-950/30 p-3 rounded-xl border border-amber-200/60 dark:border-amber-900/40">
                      • {wk}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Suggestions & Action Plan */}
            {selectedReport.suggestions && selectedReport.suggestions.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-blue-700 dark:text-blue-400 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4" />
                  <span>Gợi ý cải thiện & Tối ưu hóa từ AI Devie</span>
                </h4>
                <ul className="space-y-2">
                  {selectedReport.suggestions.map((sg, i) => (
                    <li key={i} className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 bg-blue-50/60 dark:bg-blue-950/30 p-3 rounded-xl border border-blue-200/60 dark:border-blue-900/40">
                      • {sg}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Google XYZ Formula Rewrites */}
            {selectedReport.bulletPointRewrites && selectedReport.bulletPointRewrites.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-purple-700 dark:text-purple-400 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  <span>Gợi ý viết lại câu mô tả theo chuẩn Google XYZ Formula</span>
                </h4>
                <ul className="space-y-2">
                  {selectedReport.bulletPointRewrites.map((rw, i) => (
                    <li key={i} className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 bg-purple-50/60 dark:bg-purple-950/30 p-3.5 rounded-xl border border-purple-200/60 dark:border-purple-900/40 font-mono">
                      💡 {rw}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Suggested Interview Questions */}
            {selectedReport.suggestedQuestions && selectedReport.suggestedQuestions.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-teal-700 dark:text-teal-400 flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  <span>Bộ câu hỏi phỏng vấn ôn luyện gợi ý cho CV của bạn</span>
                </h4>
                <ul className="space-y-2">
                  {selectedReport.suggestedQuestions.map((q, i) => (
                    <li key={i} className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 bg-teal-50/60 dark:bg-teal-950/30 p-3.5 rounded-xl border border-teal-200/60 dark:border-teal-900/40">
                      ❓ {q}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Modal Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setIsEditorOpen(true)}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-sm font-black bg-gradient-to-r from-brand-600 via-indigo-600 to-amber-500 hover:opacity-95 text-white shadow-lg shadow-brand-500/25 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Tối Ưu & Chỉnh Sửa CV Trực Tiếp (AI Studio) 🚀</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-sm font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
              >
                Đóng
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Live CV Editor Studio Modal */}
      {selectedReport && (
        <ResumeEditorModal
          isOpen={isEditorOpen}
          onClose={() => setIsEditorOpen(false)}
          cvId={selectedReport.cvId || selectedCvId || ''}
          initialAnalysis={selectedReport}
          targetPosition={position || 'BACKEND_DEVELOPER'}
          targetLevel={level || 'JUNIOR'}
          targetTechStack={techStack}
          onAnalysisUpdated={(newAnalysis) => {
            setSelectedReport(newAnalysis);
            setHistoryAnalyses((prev) => [newAnalysis, ...prev.filter((a) => a.id !== newAnalysis.id)]);
          }}
        />
      )}
    </div>
  );
};
