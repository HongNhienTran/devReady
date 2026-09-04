import React, { useEffect, useRef, useState } from 'react';
import { CandidateLevel } from '@/types';
import { Layers, Briefcase,  X } from 'lucide-react';

const mapPositionToCareerLabel = (position?: string): string => {
  const normalized = (position ?? '').trim();

  if (!normalized) return 'Frontend Dev';

  const labelMap: Record<string, string> = {
    FRONTEND_DEVELOPER: 'Frontend Dev',
    BACKEND_DEVELOPER: 'Backend Dev',
    FULLSTACK_DEVELOPER: 'Fullstack Dev',
    MOBILE_DEVELOPER: 'Mobile Dev',
    DEVOPS: 'DevOps',
    DATA_AI: 'Data/AI',
  };

  return labelMap[normalized] ?? normalized.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
};

interface FlashcardFilterBarProps {
  selectedTechs: string[];
  onTechsChange: (techs: string[]) => void;
  selectedCareers: string[];
  onCareersChange: (careers: string[]) => void;
  level: CandidateLevel;
  onLevelChange: (lvl: CandidateLevel) => void;
  techOptions?: string[];
  careerOptions?: string[];
}

// const LEVEL_OPTIONS: { value: CandidateLevel; label: string }[] = [
//   { value: 'INTERN', label: 'Intern' },
//   { value: 'FRESHER', label: 'Fresher' },
// ];

export const FlashcardFilterBar: React.FC<FlashcardFilterBarProps> = ({
  selectedTechs,
  onTechsChange,
  selectedCareers,
  onCareersChange,
  // level,
  // onLevelChange,
  techOptions,
  careerOptions,
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [techDropdown, setTechDropdown] = useState(false);
  const [careerDropdown, setCareerDropdown] = useState(false);
  const visibleTechOptions = techOptions ?? [];
  const visibleCareerOptions = careerOptions ?? [];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!rootRef.current) return;

      if (event.target instanceof Node && !rootRef.current.contains(event.target)) {
        setTechDropdown(false);
        setCareerDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleTech = (tech: string) => {
    if (selectedTechs.includes(tech)) {
      onTechsChange(selectedTechs.filter((t) => t !== tech));
    } else {
      onTechsChange([...selectedTechs, tech]);
    }
  };

  const toggleCareer = (career: string) => {
    if (selectedCareers.includes(career)) {
      onCareersChange(selectedCareers.filter((c) => c !== career));
    } else {
      onCareersChange([...selectedCareers, career]);
    }
  };

  return (
    <div ref={rootRef} className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        
        {/* 1. Kỹ năng công nghệ */}
        <div className="md:col-span-4 space-y-1.5 relative">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-brand-500" />
            Kỹ năng công nghệ
          </label>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTechDropdown(!techDropdown)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition cursor-pointer flex items-center gap-1"
            >
              <span>Chọn công nghệ ▾</span>
            </button>

            {selectedTechs.map((tech) => (
              <span
                key={tech}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-brand-100 dark:bg-brand-950/80 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800"
              >
                <span>{tech}</span>
                <button type="button" onClick={() => toggleTech(tech)} className="hover:text-red-500">
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>

          {/* Dropdown Menu */}
          {techDropdown && (
            <div className="absolute top-full left-0 mt-1 w-56 p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl z-30 space-y-1">
              {visibleTechOptions.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    toggleTech(t);
                    setTechDropdown(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 text-xs rounded-lg transition ${
                    selectedTechs.includes(t) ? 'bg-brand-50 dark:bg-brand-950/80 text-brand-600 font-bold' : 'hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {selectedTechs.includes(t) ? '✓ ' : '+ '} {t}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 2. Mục tiêu nghề nghiệp */}
        <div className="md:col-span-4 space-y-1.5 relative">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5 text-brand-500" />
            Mục tiêu nghề nghiệp
          </label>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCareerDropdown(!careerDropdown)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition cursor-pointer flex items-center gap-1"
            >
              <span>Chọn nghề nghiệp ▾</span>
            </button>

            {selectedCareers.map((career) => (
              <span
                key={career}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800"
              >
                <span>{mapPositionToCareerLabel(career)}</span>
                <button type="button" onClick={() => toggleCareer(career)} className="hover:text-red-500">
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>

          {careerDropdown && (
            <div className="absolute top-full left-0 mt-1 w-56 p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl z-30 space-y-1">
              {visibleCareerOptions.map((career) => (
                <button
                  key={career}
                  type="button"
                  onClick={() => {
                    toggleCareer(career);
                    setCareerDropdown(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 text-xs rounded-lg transition ${
                    selectedCareers.includes(career) ? 'bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 font-bold' : 'hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {selectedCareers.includes(career) ? '✓ ' : '+ '} {mapPositionToCareerLabel(career)}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 3. Cấp bậc Radio
        <div className="md:col-span-4 space-y-1.5">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-brand-500" />
            Cấp bậc
          </label>

          <div className="flex items-center flex-wrap gap-2 pt-0.5">
            {LEVEL_OPTIONS.slice(0, 3).map((opt) => (
              <label
                key={opt.value}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition border ${
                  level === opt.value
                    ? 'bg-brand-50 dark:bg-brand-950/70 border-brand-500 text-brand-700 dark:text-brand-300 font-semibold'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="flashcard_filter_level"
                  value={opt.value}
                  checked={level === opt.value}
                  onChange={() => onLevelChange(opt.value)}
                  className="sr-only"
                />
                <span className={`w-3 h-3 rounded-full border flex items-center justify-center ${level === opt.value ? 'border-brand-600 bg-brand-600' : 'border-slate-400'}`}>
                  {level === opt.value && <span className="w-1 h-1 rounded-full bg-white" />}
                </span>
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </div> */}

      </div>
    </div>
  );
};
