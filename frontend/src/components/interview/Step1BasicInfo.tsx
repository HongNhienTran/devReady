import React, { useState, useRef, useEffect, useMemo } from 'react';
import { FileText, ChevronDown, Check, Loader2, HelpCircle } from 'lucide-react';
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
  const sampleMenuRef = useRef<HTMLDivElement>(null);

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
    const handleClickOutside = (event: MouseEvent) => {
      if (sampleMenuRef.current && !sampleMenuRef.current.contains(event.target as Node)) {
        setIsSampleMenuOpen(false);
      }
    };
    if (isSampleMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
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
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer transition border ${
                    isSelected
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
                    className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center transition ${
                      isSelected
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

          {/* Nút Chọn JD Mẫu kèm Tooltip khi trỏ chuột & Menu Dropdown trực tiếp */}
          <div className="relative group" ref={sampleMenuRef}>
            <button
              type="button"
              onClick={() => setIsSampleMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-50 hover:bg-blue-100/80 dark:bg-blue-950/50 dark:hover:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200/90 dark:border-blue-800 transition cursor-pointer shadow-xs"
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span>Chọn JD mẫu</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  isSampleMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Tooltip khi trỏ chuột vào nút (chỉ hiển thị khi menu dropdown đang đóng) */}
            {!isSampleMenuOpen && (
              <div className="absolute right-0 bottom-full mb-2 hidden group-hover:flex flex-col w-64 p-3.5 rounded-2xl bg-white dark:bg-slate-900 text-left border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-slate-950/40 pointer-events-none z-40 transition-all duration-150">
                <span className="text-xs sm:text-[13px] font-bold text-slate-900 dark:text-white">
                  Chọn nhanh JD mẫu để luyện tập
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                  Dành cho ứng viên muốn thử sức ngay khi chưa có sẵn JD
                </span>
                {/* Mũi tên tooltip */}
                <div className="absolute -bottom-1.5 right-6 w-3 h-3 bg-white dark:bg-slate-900 border-r border-b border-slate-200 dark:border-slate-800 rotate-45" />
              </div>
            )}

            {/* Dropdown Menu: Chỉ hiển thị danh sách thông tin JD */}
            {isSampleMenuOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl z-30 overflow-hidden">
                {isLoadingSamples ? (
                  <div className="py-8 flex flex-col items-center justify-center gap-2 text-xs text-slate-500">
                    <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                    <span>Đang tải JD mẫu từ hệ thống...</span>
                  </div>
                ) : !position ? (
                  /* Chưa chọn vị trí */
                  <div className="p-5 text-center text-xs space-y-1.5">
                    <HelpCircle className="w-7 h-7 text-amber-500 mx-auto" />
                    <p className="font-bold text-slate-800 dark:text-slate-100">
                      Vui lòng chọn Vị trí ứng tuyển ở trên trước
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      Hệ thống sẽ lọc chính xác các JD mẫu chuẩn phù hợp với vị trí và cấp bậc bạn đang chọn.
                    </p>
                  </div>
                ) : matchingSamples.length === 0 ? (
                  /* Đã chọn vị trí nhưng chưa có JD trong DB */
                  <div className="p-5 text-center text-xs space-y-1">
                    <p className="font-bold text-slate-800 dark:text-slate-100">
                      Chưa có JD mẫu cho vị trí {selectedPositionLabel}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Bạn có thể dán trực tiếp nội dung mô tả công việc vào ô bên dưới.
                    </p>
                  </div>
                ) : (
                  /* Danh sách JD mẫu phù hợp */
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 custom-scrollbar">
                    {matchingSamples.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => handleSelectSampleJd(tpl)}
                        className="w-full px-4 py-3 text-left transition cursor-pointer flex items-start justify-between gap-2.5 hover:bg-blue-50/60 dark:hover:bg-slate-800/60 group/item"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs sm:text-[13px] font-bold text-slate-900 dark:text-white group-hover/item:text-blue-600 dark:group-hover/item:text-blue-400 transition-colors">
                              {tpl.title}
                            </span>
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                              {getLevelLabel(tpl.level)}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                            {(tpl.coreSkills || []).join(', ')}
                          </p>
                        </div>
                        <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5 opacity-0 group-hover/item:opacity-100 transition-opacity" />
                      </button>
                    ))}
                  </div>
                )}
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
