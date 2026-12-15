import React, { useState, useEffect, useMemo } from 'react';
import { FileText, ChevronDown, Check, Loader2, HelpCircle, X } from 'lucide-react';
import { Position, CandidateLevel, SampleJd } from '@/types';
import { interviewService } from '@/services/interviewService';

interface Step1BasicInfoProps {
  position: Position | '';
  onPositionChange: (pos: Position) => void;
  level: CandidateLevel | '';
  onLevelChange: (lvl: CandidateLevel) => void;
  jobDescription: string;
  onJobDescriptionChange: (jd: string) => void;
}

const POSITION_OPTIONS: { value: Position; label: string }[] = [
  { value: 'FRONTEND_DEVELOPER', label: 'Frontend Developer' },
  { value: 'BACKEND_DEVELOPER', label: 'Backend Developer' },
  { value: 'FULLSTACK_DEVELOPER', label: 'Fullstack Developer' },
  { value: 'MOBILE_DEVELOPER', label: 'Mobile Developer' },
  { value: 'DEVOPS_ENGINEER', label: 'DevOps / Cloud Engineer' },
  { value: 'DATA_ENGINEER', label: 'Data Engineer' },
  { value: 'AI_ENGINEER', label: 'AI / Machine Learning Engineer' },
  { value: 'QA_AUTOMATION', label: 'QA / Automation Tester' },
];

const LEVEL_OPTIONS: { value: CandidateLevel; label: string }[] = [
  { value: 'INTERN', label: 'Intern' },
  { value: 'FRESHER', label: 'Fresher' },
];

const VALID_POSITIONS = new Set<string>(POSITION_OPTIONS.map((p) => p.value));

export const Step1BasicInfo: React.FC<Step1BasicInfoProps> = ({
  position,
  onPositionChange,
  level,
  onLevelChange,
  jobDescription,
  onJobDescriptionChange,
}) => {
  const [isSampleMenuOpen, setIsSampleMenuOpen] = useState(false);
  const [sampleJds, setSampleJds] = useState<SampleJd[]>([]);
  const [isLoadingSamples, setIsLoadingSamples] = useState(false);
  const [previewSampleId, setPreviewSampleId] = useState<string | null>(null);

  // Tải danh sách JD mẫu đang hoạt động từ Database
  useEffect(() => {
    let isMounted = true;
    const loadSamples = async () => {
      setIsLoadingSamples(true);
      try {
        const list = await interviewService.getSampleJds();
        if (isMounted) {
          setSampleJds(list);
        }
      } catch (err) {
        console.debug('Không thể tải danh sách JD mẫu từ máy chủ:', err);
      } finally {
        if (isMounted) {
          setIsLoadingSamples(false);
        }
      }
    };
    loadSamples();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsSampleMenuOpen(false);
    };
    if (isSampleMenuOpen) {
      document.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isSampleMenuOpen]);

  // Lọc chính xác JD mẫu theo đúng Vị trí & Cấp bậc ứng viên đã chọn
  const matchingSamples = useMemo(() => {
    if (!position) return [];
    const posMatches = sampleJds.filter((j) => j.position === position);
    if (!level) return posMatches;

    const exactLevelMatches = posMatches.filter(
      (j) => j.level === 'ALL' || !j.level || j.level === level
    );
    return exactLevelMatches.length > 0 ? exactLevelMatches : posMatches;
  }, [sampleJds, position, level]);

  const activePreviewSample = useMemo(() => {
    if (matchingSamples.length === 0) return null;
    return matchingSamples.find((s) => s.id === previewSampleId) || matchingSamples[0];
  }, [matchingSamples, previewSampleId]);

  const handleSelectSampleJd = (tpl: SampleJd) => {
    if (!position && VALID_POSITIONS.has(tpl.position)) {
      onPositionChange(tpl.position as Position);
    }
    if (!level) {
      onLevelChange(tpl.level === 'FRESHER' ? 'FRESHER' : 'INTERN');
    } else if (tpl.level === 'INTERN' || tpl.level === 'FRESHER') {
      onLevelChange(tpl.level);
    }
    onJobDescriptionChange(tpl.content);
    setIsSampleMenuOpen(false);
  };

  const getLevelLabel = (lvl: string) => {
    if (lvl === 'INTERN') return 'Intern';
    if (lvl === 'FRESHER') return 'Fresher';
    return 'Intern / Fresher';
  };

  const selectedPositionLabel =
    POSITION_OPTIONS.find((p) => p.value === position)?.label || '';

  return (
    <div className="space-y-6">
      {/* Step Header */}
      <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
          Điền đầy đủ thông tin cho cuộc phỏng vấn
        </h3>
      </div>

      {/* Row 1: Vị trí & Cấp bậc */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Vị trí */}
        <div className="md:col-span-6 space-y-2">
          <label className="block text-sm font-bold text-slate-900 dark:text-white">
            Vị trí ứng tuyển <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <select
              value={position}
              onChange={(e) => onPositionChange(e.target.value as Position)}
              className="w-full h-11 px-3.5 pr-10 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 text-slate-900 dark:text-white text-sm font-semibold focus:ring-2 focus:ring-brand-500/15 focus:border-brand-500 outline-none transition cursor-pointer"
            >
              <option value="" disabled>
                -- Vui lòng chọn vị trí ứng tuyển --
              </option>
              {POSITION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Cấp bậc */}
        <div className="md:col-span-6 space-y-2">
          <label className="block text-sm font-bold text-slate-900 dark:text-white">
            Cấp bậc mong muốn <span className="text-red-500">*</span>
          </label>
          <div className="flex items-center flex-wrap gap-2.5 pt-0.5">
            {LEVEL_OPTIONS.map((opt) => {
              const isSelected = level === opt.value;
              return (
                <label
                  key={opt.value}
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer transition border ${isSelected
                    ? 'bg-brand-50/80 dark:bg-brand-950/60 border-brand-500 text-brand-700 dark:text-brand-300'
                    : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                >
                  <input
                    type="radio"
                    name="candidate_level"
                    value={opt.value}
                    checked={isSelected}
                    onChange={() => onLevelChange(opt.value)}
                    className="sr-only"
                  />
                  <span
                    className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center transition ${isSelected
                      ? 'border-brand-600 bg-brand-600'
                      : 'border-slate-400 dark:border-slate-500 bg-white dark:bg-slate-800'
                      }`}
                  >
                    {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </span>
                  <span>{opt.label}</span>
                </label>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 2: Nhập mô tả công việc - JD kèm Nút chọn JD mẫu */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <label className="block text-sm font-bold text-slate-900 dark:text-white">
            Nhập mô tả công việc - JD <span className="text-red-500">*</span>
          </label>

          {/* Nút Chọn JD Mẫu: mở hộp thoại xem trước đầy đủ nội dung JD */}
          <div>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={isSampleMenuOpen}
              onClick={() => setIsSampleMenuOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-50 hover:bg-blue-100/80 dark:bg-blue-950/50 dark:hover:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200/90 dark:border-blue-800 transition cursor-pointer shadow-xs"
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span>Chọn JD mẫu</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${isSampleMenuOpen ? 'rotate-180' : ''
                  }`}
              />
            </button>

            {isSampleMenuOpen && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-[2px]"
                onClick={() => setIsSampleMenuOpen(false)}
              >
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-label="Chọn JD mẫu để luyện tập"
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-3xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
                >
                  {/* Modal Header */}
                  <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-800/50 flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                          Chọn nhanh JD mẫu để luyện tập
                        </h3>
                        {selectedPositionLabel && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                            {selectedPositionLabel}
                            {level ? ` · ${getLevelLabel(level)}` : ''}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Xem trước kỹ năng và mô tả chi tiết trước khi áp dụng vào phiên phỏng vấn
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsSampleMenuOpen(false)}
                      aria-label="Đóng"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Modal Body */}
                  {isLoadingSamples ? (
                    <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs text-slate-500">
                      <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
                      <span>Đang tải JD mẫu từ hệ thống...</span>
                    </div>
                  ) : !position ? (
                    <div className="p-8 text-center text-sm space-y-2">
                      <HelpCircle className="w-8 h-8 text-amber-500 mx-auto" />
                      <p className="font-bold text-slate-800 dark:text-slate-100">
                        Vui lòng chọn Vị trí ứng tuyển ở trên trước
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                        Hệ thống sẽ lọc chính xác các JD mẫu chuẩn phù hợp với vị trí và cấp bậc bạn đang chọn.
                      </p>
                    </div>
                  ) : matchingSamples.length === 0 ? (
                    <div className="p-8 text-center text-sm space-y-1.5">
                      <p className="font-bold text-slate-800 dark:text-slate-100">
                        Chưa có JD mẫu cho vị trí {selectedPositionLabel}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Bạn có thể đóng hộp thoại và dán trực tiếp nội dung mô tả công việc vào ô JD.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-12 min-h-0 flex-1 overflow-hidden">
                      {/* Cột trái: Danh sách JD */}
                      <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-slate-100 dark:border-slate-800 overflow-y-auto max-h-56 md:max-h-[60vh] divide-y divide-slate-100 dark:divide-slate-800 custom-scrollbar">
                        {matchingSamples.map((tpl) => {
                          const isActive = activePreviewSample?.id === tpl.id;
                          const skills = tpl.coreSkills || [];
                          const visibleSkills = skills.slice(0, 4);
                          const remaining = skills.length - visibleSkills.length;
                          return (
                            <button
                              key={tpl.id}
                              type="button"
                              onClick={() => setPreviewSampleId(tpl.id)}
                              className={`w-full px-4 py-3.5 text-left transition cursor-pointer space-y-2 ${
                                isActive
                                  ? 'bg-blue-50/90 dark:bg-blue-950/40 border-l-4 border-l-brand-600'
                                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 border-l-4 border-l-transparent'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span
                                  className={`text-[13px] font-bold leading-snug ${
                                    isActive
                                      ? 'text-blue-700 dark:text-blue-300'
                                      : 'text-slate-900 dark:text-white'
                                  }`}
                                >
                                  {tpl.title}
                                </span>
                                <span className="shrink-0 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                                  {getLevelLabel(tpl.level)}
                                </span>
                              </div>
                              {visibleSkills.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                  {visibleSkills.map((sk) => (
                                    <span
                                      key={sk}
                                      className="px-1.5 py-0.5 rounded text-[10.5px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                                    >
                                      {sk}
                                    </span>
                                  ))}
                                  {remaining > 0 && (
                                    <span className="px-1.5 py-0.5 rounded text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">
                                      +{remaining}
                                    </span>
                                  )}
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Cột phải: Xem trước chi tiết nội dung JD */}
                      {activePreviewSample && (
                        <div className="md:col-span-7 flex flex-col min-h-0 max-h-[60vh] bg-white dark:bg-slate-900">
                          <div className="p-5 overflow-y-auto flex-1 space-y-4 custom-scrollbar">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                                  {activePreviewSample.title}
                                </h4>
                                <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                                  {getLevelLabel(activePreviewSample.level)}
                                </span>
                              </div>
                            </div>

                            {activePreviewSample.coreSkills && activePreviewSample.coreSkills.length > 0 && (
                              <div className="space-y-1.5">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                  Kỹ năng trọng tâm
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                  {activePreviewSample.coreSkills.map((sk) => (
                                    <span
                                      key={sk}
                                      className="px-2 py-0.5 rounded-lg text-xs font-semibold bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800"
                                    >
                                      {sk}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {activePreviewSample.bonusSkills && activePreviewSample.bonusSkills.length > 0 && (
                              <div className="space-y-1.5">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                  Kỹ năng cộng thêm
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                  {activePreviewSample.bonusSkills.map((sk) => (
                                    <span
                                      key={sk}
                                      className="px-2 py-0.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                                    >
                                      {sk}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            <div className="space-y-1.5">
                              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Nội dung mô tả công việc
                              </p>
                              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-xs sm:text-[13px] text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                                {activePreviewSample.content}
                              </div>
                            </div>
                          </div>

                          {/* Footer action */}
                          <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-end gap-2.5">
                            <button
                              type="button"
                              onClick={() => setIsSampleMenuOpen(false)}
                              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition cursor-pointer"
                            >
                              Đóng
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSelectSampleJd(activePreviewSample)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-brand-600 hover:bg-brand-700 text-white shadow-sm transition cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Áp dụng JD này</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <textarea
          rows={5}
          value={jobDescription}
          onChange={(e) => onJobDescriptionChange(e.target.value)}
          placeholder="Dán nội dung Job Description (JD), yêu cầu công việc hoặc bấm 'Chọn JD mẫu' ở góc phải để điền nhanh..."
          className="w-full p-3.5 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 text-slate-900 dark:text-white text-sm font-medium placeholder-slate-500 dark:placeholder-slate-400 focus:ring-2 focus:ring-brand-500/15 focus:border-brand-500 outline-none transition resize-y leading-relaxed"
        />
      </div>
    </div>
  );
};
