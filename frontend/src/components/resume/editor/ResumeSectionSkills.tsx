import React, { useState } from 'react';
import { CvStructuredContentDto } from '@/types/resumeEditor';
import { Cpu, Plus, X } from 'lucide-react';

interface Props {
  data: CvStructuredContentDto;
  onChange: (updated: Partial<CvStructuredContentDto>) => void;
  recommendedSkills?: string[];
}

export const ResumeSectionSkills: React.FC<Props> = ({ data, onChange, recommendedSkills = [] }) => {
  const [newSkill, setNewSkill] = useState('');

  const currentSkills = data.skills || [];

  const handleAddSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (!trimmed) return;
    if (!currentSkills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      onChange({ skills: [...currentSkills, trimmed] });
    }
    setNewSkill('');
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    onChange({
      skills: currentSkills.filter((s) => s.toLowerCase() !== skillToRemove.toLowerCase()),
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSkill(newSkill);
    }
  };

  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-brand-600 dark:text-brand-400" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Kỹ Năng Kỹ Thuật (Technical Skills)
          </h3>
        </div>
        <span className="text-xs font-semibold text-slate-500">
          Đã thêm: {currentSkills.length} kỹ năng
        </span>
      </div>

      {/* Add New Skill Input */}
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={newSkill}
          onChange={(e) => setNewSkill(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Nhập tên kỹ năng (VD: Java, React, Docker, Redis...) rồi nhấn Enter"
          className="flex-1 px-3.5 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
        <button
          type="button"
          onClick={() => handleAddSkill(newSkill)}
          className="px-4 py-2 rounded-xl font-bold text-xs bg-brand-600 hover:bg-brand-700 text-white shadow-xs transition flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Thêm</span>
        </button>
      </div>

      {/* Current Skill Chips */}
      <div className="flex flex-wrap gap-2 pt-1">
        {currentSkills.length === 0 ? (
          <p className="text-xs text-slate-400 italic">Chưa có kỹ năng nào. Hãy thêm các kỹ năng thế mạnh của bạn!</p>
        ) : (
          currentSkills.map((skill, index) => (
            <span
              key={index}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 border border-brand-200/80 dark:border-brand-800 shadow-2xs group"
            >
              <span>{skill}</span>
              <button
                type="button"
                onClick={() => handleRemoveSkill(skill)}
                className="w-3.5 h-3.5 rounded-full hover:bg-brand-200 dark:hover:bg-brand-800 flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            </span>
          ))
        )}
      </div>

      {/* 1-Click Quick Add from AI Missing Skills Recommendation */}
      {recommendedSkills.length > 0 && (
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            ⚡ Gợi ý bổ sung từ AI (Bấm để thêm 1-click):
          </p>
          <div className="flex flex-wrap gap-1.5">
            {recommendedSkills
              .filter((rec) => !currentSkills.some((s) => s.toLowerCase() === rec.toLowerCase()))
              .map((rec, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleAddSkill(rec)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-slate-700 dark:text-slate-300 hover:text-amber-700 dark:hover:text-amber-300 border border-dashed border-slate-300 dark:border-slate-700 hover:border-amber-400 transition cursor-pointer"
                >
                  <Plus className="w-3 h-3 text-amber-500" />
                  <span>{rec}</span>
                </button>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};
