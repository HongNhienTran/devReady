import React, { useState, useMemo } from 'react';
import { CvStructuredContentDto } from '@/types/resumeEditor';
import {
  Cpu,
  Plus,
  X,
  LayoutGrid,
  List,
  Code2,
  Layers,
  Database,
  Terminal,
  CheckSquare,
  Sparkles,
} from 'lucide-react';
import {
  categorizeSkills,
  canonicalizeSkill,
  detectCategory,
  SKILL_CATEGORIES,
  SkillCategoryId,
} from '@/utils/skillCategorizer';

interface Props {
  data: CvStructuredContentDto;
  onChange: (updated: Partial<CvStructuredContentDto>) => void;
  recommendedSkills?: string[];
}

export const ResumeSectionSkills: React.FC<Props> = ({ data, onChange, recommendedSkills = [] }) => {
  const [newSkill, setNewSkill] = useState('');
  const [viewMode, setViewMode] = useState<'grouped' | 'flat'>('grouped');
  const [inlineCategoryInputs, setInlineCategoryInputs] = useState<Record<string, string>>({});
  const [activeCategoryInput, setActiveCategoryInput] = useState<SkillCategoryId | null>(null);

  const currentSkills = useMemo(() => data.skills || [], [data.skills]);

  // Phân nhóm động toàn bộ danh sách kỹ năng hiện có
  const groupedSections = useMemo(() => {
    return categorizeSkills(currentSkills);
  }, [currentSkills]);

  // Helper sync cập nhật cả skills phẳng và categorizedSkills
  const updateSkillsState = (updatedFlatList: string[]) => {
    const grouped = categorizeSkills(updatedFlatList);
    const catMap: Record<string, string[]> = {};
    for (const g of grouped) {
      catMap[g.meta.titleVi] = g.skills;
    }
    onChange({
      skills: updatedFlatList,
      categorizedSkills: catMap,
    });
  };

  const handleAddSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (!trimmed) return;

    const { name: canonicalName } = canonicalizeSkill(trimmed);
    const exists = currentSkills.some(
      (s) => s.toLowerCase() === trimmed.toLowerCase() || s.toLowerCase() === canonicalName.toLowerCase()
    );

    if (!exists) {
      const nextSkills = [...currentSkills, canonicalName];
      updateSkillsState(nextSkills);
    }
    setNewSkill('');
  };

  const handleAddSkillToCategory = (catId: SkillCategoryId, skillName: string) => {
    const trimmed = skillName.trim();
    if (!trimmed) return;

    const { name: canonicalName } = canonicalizeSkill(trimmed);
    const exists = currentSkills.some(
      (s) => s.toLowerCase() === trimmed.toLowerCase() || s.toLowerCase() === canonicalName.toLowerCase()
    );

    if (!exists) {
      updateSkillsState([...currentSkills, canonicalName]);
    }

    setInlineCategoryInputs((prev) => ({ ...prev, [catId]: '' }));
    setActiveCategoryInput(null);
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    const nextSkills = currentSkills.filter(
      (s) => s.toLowerCase() !== skillToRemove.toLowerCase()
    );
    updateSkillsState(nextSkills);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSkill(newSkill);
    }
  };

  const getCategoryIcon = (id: SkillCategoryId) => {
    switch (id) {
      case 'languages':
        return <Code2 className="w-4 h-4 text-blue-500" />;
      case 'frameworks':
        return <Layers className="w-4 h-4 text-purple-500" />;
      case 'databases':
        return <Database className="w-4 h-4 text-emerald-500" />;
      case 'devops':
        return <Terminal className="w-4 h-4 text-amber-500" />;
      case 'methodologies':
        return <CheckSquare className="w-4 h-4 text-cyan-500" />;
      default:
        return <Cpu className="w-4 h-4 text-slate-500" />;
    }
  };

  // Danh mục đầy đủ để luôn hiển thị các nhóm chính
  const allCategoryIds: SkillCategoryId[] = [
    'languages',
    'frameworks',
    'databases',
    'devops',
    'methodologies',
  ];

  return (
    <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
      {/* Header with Title & View Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-brand-50 dark:bg-brand-950/60 flex items-center justify-center border border-brand-200 dark:border-brand-800">
            <Cpu className="w-4 h-4 text-brand-600 dark:text-brand-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Kỹ Năng Kỹ Thuật (Technical Skills)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Phân nhóm thông minh giúp tăng độ tương thích bot ATS và thu hút nhà tuyển dụng
            </p>
          </div>
        </div>

        {/* View Switcher: Grouped vs Flat */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl self-start sm:self-auto border border-slate-200/60 dark:border-slate-700/60">
          <button
            type="button"
            onClick={() => setViewMode('grouped')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
              viewMode === 'grouped'
                ? 'bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Phân nhóm</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('flat')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
              viewMode === 'flat'
                ? 'bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>Tất cả ({currentSkills.length})</span>
          </button>
        </div>
      </div>

      {/* Global Quick Add Input */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
          Thêm kỹ năng mới (Hệ thống tự động xếp vào nhóm phù hợp):
        </label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ví dụ: Java, React, Docker, PostgreSQL, RabbitMQ, Scrum..."
            className="flex-1 px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 shadow-2xs"
          />
          <button
            type="button"
            onClick={() => handleAddSkill(newSkill)}
            className="px-4 py-2.5 rounded-xl font-bold text-xs bg-brand-600 hover:bg-brand-700 text-white shadow-xs transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm kỹ năng</span>
          </button>
        </div>
      </div>

      {/* GROUPED VIEW */}
      {viewMode === 'grouped' ? (
        <div className="space-y-3.5 pt-1">
          {allCategoryIds.map((catId) => {
            const meta = SKILL_CATEGORIES[catId];
            const section = groupedSections.find((g) => g.meta.id === catId);
            const skillsInCat = section ? section.skills : [];
            const isAdding = activeCategoryInput === catId;
            const inlineValue = inlineCategoryInputs[catId] || '';

            return (
              <div
                key={catId}
                className="p-4 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-800/30 space-y-3 transition hover:border-slate-200 dark:hover:border-slate-700"
              >
                {/* Category Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getCategoryIcon(catId)}
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                      {meta.titleVi}
                    </h4>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700">
                      {skillsInCat.length}
                    </span>
                  </div>

                  {!isAdding && (
                    <button
                      type="button"
                      onClick={() => setActiveCategoryInput(catId)}
                      className="text-[11px] font-medium text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Thêm vào nhóm</span>
                    </button>
                  )}
                </div>

                {/* Inline Add Input for This Category */}
                {isAdding && (
                  <div className="flex items-center gap-2 pt-1 pb-1">
                    <input
                      type="text"
                      autoFocus
                      value={inlineValue}
                      onChange={(e) =>
                        setInlineCategoryInputs((prev) => ({ ...prev, [catId]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddSkillToCategory(catId, inlineValue);
                        } else if (e.key === 'Escape') {
                          setActiveCategoryInput(null);
                        }
                      }}
                      placeholder={`Thêm vào ${meta.titleVi}...`}
                      className="flex-1 px-3 py-1.5 rounded-lg text-xs bg-white dark:bg-slate-800 border border-brand-300 dark:border-brand-700 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-brand-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddSkillToCategory(catId, inlineValue)}
                      className="px-3 py-1.5 rounded-lg font-bold text-xs bg-brand-600 text-white hover:bg-brand-700 cursor-pointer transition"
                    >
                      Thêm
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveCategoryInput(null)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Skill Chips in Category */}
                <div className="flex flex-wrap gap-2">
                  {skillsInCat.length === 0 ? (
                    <p className="text-xs text-slate-400 dark:text-slate-500 italic py-1">
                      Chưa có kỹ năng trong nhóm này.
                    </p>
                  ) : (
                    skillsInCat.map((skill, index) => (
                      <span
                        key={index}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border shadow-2xs group ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder}`}
                      >
                        <span>{skill}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(skill)}
                          className="w-3.5 h-3.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 flex items-center justify-center transition cursor-pointer"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>
            );
          })}

          {/* Any other uncategorized skills */}
          {groupedSections.some((g) => g.meta.id === 'others') && (
            <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-800/30 space-y-3">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-slate-500" />
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Kỹ Năng & Công Cụ Khác
                </h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {groupedSections
                  .find((g) => g.meta.id === 'others')
                  ?.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shadow-2xs group"
                    >
                      <span>{skill}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        className="w-3.5 h-3.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 flex items-center justify-center transition cursor-pointer"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </span>
                  ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* FLAT VIEW */
        <div className="space-y-3 pt-1">
          <div className="flex flex-wrap gap-2">
            {currentSkills.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-2">
                Chưa có kỹ năng nào. Hãy thêm các kỹ năng thế mạnh của bạn!
              </p>
            ) : (
              currentSkills.map((skill, index) => {
                const catId = detectCategory(skill);
                const meta = SKILL_CATEGORIES[catId];
                return (
                  <span
                    key={index}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border shadow-2xs group ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder}`}
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      className="w-3.5 h-3.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 flex items-center justify-center transition cursor-pointer"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* 1-Click Quick Add from AI Missing Skills Recommendation */}
      {recommendedSkills.length > 0 && (
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-2.5">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Gợi ý bổ sung từ AI (Bấm 1-click để tự động thêm vào nhóm phù hợp):
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {recommendedSkills
              .filter((rec) => !currentSkills.some((s) => s.toLowerCase() === rec.toLowerCase()))
              .map((rec, index) => {
                const { name, category } = canonicalizeSkill(rec);
                const meta = SKILL_CATEGORIES[category];
                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleAddSkill(rec)}
                    title={`Thêm vào nhóm: ${meta.titleVi}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-slate-700 dark:text-slate-300 hover:text-amber-700 dark:hover:text-amber-300 border border-dashed border-slate-300 dark:border-slate-700 hover:border-amber-400 transition cursor-pointer"
                  >
                    <Plus className="w-3 h-3 text-amber-500" />
                    <span>{name}</span>
                    <span className="text-[10px] text-slate-400 font-normal">({meta.titleVi.split(' ')[0]})</span>
                  </button>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
};
