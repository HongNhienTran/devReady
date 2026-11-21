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
  HeartHandshake,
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
  recommendedSoftSkills?: string[];
}

export const ResumeSectionSkills: React.FC<Props> = ({
  data,
  onChange,
  recommendedSkills = [],
  recommendedSoftSkills = [],
}) => {
  const [newSkill, setNewSkill] = useState('');
  const [newSoftSkill, setNewSoftSkill] = useState('');
  const [viewMode, setViewMode] = useState<'grouped' | 'flat'>('grouped');
  const [inlineCategoryInputs, setInlineCategoryInputs] = useState<Record<string, string>>({});
  const [activeCategoryInput, setActiveCategoryInput] = useState<SkillCategoryId | null>(null);

  const currentSkills = useMemo(() => data.skills || [], [data.skills]);
  const currentSoftSkills = useMemo(() => data.softSkills || [], [data.softSkills]);

  // Lọc các kỹ năng chuyên môn còn thiếu từ JD mà chưa có trong CV
  const availableRecommendedSkills = useMemo(() => {
    return recommendedSkills.filter(
      (rec) =>
        !currentSkills.some(
          (s) =>
            s.toLowerCase() === rec.toLowerCase() ||
            s.toLowerCase().includes(rec.toLowerCase()) ||
            rec.toLowerCase().includes(s.toLowerCase())
        )
    );
  }, [recommendedSkills, currentSkills]);

  // Lọc các kỹ năng mềm còn thiếu từ JD
  const effectiveMissingSoft = useMemo(() => {
    if (recommendedSoftSkills.length > 0) {
      return recommendedSoftSkills;
    }
    return [
      'Kỹ năng giải quyết sự cố (Troubleshooting)',
      'Báo cáo tiến độ (Progress reporting)',
      'Giao tiếp tiếng Anh (English communication)',
    ];
  }, [recommendedSoftSkills]);

  const availableMissingSoft = useMemo(() => {
    return effectiveMissingSoft.filter(
      (req) => !currentSoftSkills.some((s) => s.toLowerCase() === req.toLowerCase())
    );
  }, [effectiveMissingSoft, currentSoftSkills]);

  const handleAddSoftSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (!trimmed) return;
    const exists = currentSoftSkills.some(
      (s) => s.toLowerCase() === trimmed.toLowerCase()
    );
    if (!exists) {
      const nextSoftSkills = [...currentSoftSkills, trimmed];
      onChange({ softSkills: nextSoftSkills });
    }
    setNewSoftSkill('');
  };

  const handleRemoveSoftSkill = (skillToRemove: string) => {
    const nextSoftSkills = currentSoftSkills.filter(
      (s) => s.toLowerCase() !== skillToRemove.toLowerCase()
    );
    onChange({ softSkills: nextSoftSkills });
  };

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
    const iconClass = 'w-4 h-4 text-slate-500 dark:text-slate-400';
    switch (id) {
      case 'languages':
        return <Code2 className={iconClass} />;
      case 'frameworks':
        return <Layers className={iconClass} />;
      case 'databases':
        return <Database className={iconClass} />;
      case 'devops':
        return <Terminal className={iconClass} />;
      case 'methodologies':
        return <CheckSquare className={iconClass} />;
      default:
        return <Cpu className={iconClass} />;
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
    <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/95 border-b-[3px] border-b-slate-300/90 dark:border-slate-800 shadow-[0_12px_28px_-6px_rgba(15,23,42,0.09),0_4px_12px_-3px_rgba(15,23,42,0.05)] space-y-6">
      {/* Header with Title & View Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-slate-100 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200/80 dark:border-blue-800/80 flex items-center justify-center shrink-0">
            <Cpu className="w-4.5 h-4.5 stroke-[2.2]" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white">
              Kỹ năng kỹ thuật (Technical Skills)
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
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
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
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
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
        <label className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200">
          Thêm kỹ năng mới (Hệ thống tự động xếp vào nhóm phù hợp):
        </label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ví dụ: Java, React, Docker, PostgreSQL, RabbitMQ, Scrum..."
            className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400/80 shadow-2xs transition-all"
          />
          <button
            type="button"
            onClick={() => handleAddSkill(newSkill)}
            className="px-4 py-2.5 rounded-xl font-bold text-xs bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm kỹ năng</span>
          </button>
        </div>
      </div>

      {/* GROUPED VIEW */}
      {viewMode === 'grouped' ? (
        <div className="space-y-4 pt-1">
          {allCategoryIds.map((catId) => {
            const meta = SKILL_CATEGORIES[catId];
            const section = groupedSections.find((g) => g.meta.id === catId);
            const skillsInCat = section ? section.skills : [];
            const isAdding = activeCategoryInput === catId;
            const inlineValue = inlineCategoryInputs[catId] || '';

            return (
              <div
                key={catId}
                className="p-4 sm:p-5 rounded-2xl border border-slate-200/70 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-800/20 space-y-3.5 transition hover:border-slate-300 dark:hover:border-slate-700"
              >
                {/* Category Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getCategoryIcon(catId)}
                    <h4 className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      {meta.titleVi}
                    </h4>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700">
                      {skillsInCat.length}
                    </span>
                  </div>

                  {!isAdding && (
                    <button
                      type="button"
                      onClick={() => setActiveCategoryInput(catId)}
                      className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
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
                        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-sm font-semibold border shadow-2xs group transition-all ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder}`}
                      >
                        <span>{skill}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(skill)}
                          className="w-4 h-4 rounded-full text-blue-500/80 hover:text-blue-700 dark:text-blue-300 dark:hover:text-blue-100 hover:bg-blue-100/60 dark:hover:bg-blue-900/60 flex items-center justify-center transition cursor-pointer"
                          title={`Xóa ${skill}`}
                        >
                          <X className="w-3 h-3 stroke-[2.5]" />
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
            <div className="p-4 sm:p-5 rounded-2xl border border-slate-200/70 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-800/20 space-y-3.5">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                <h4 className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Kỹ Năng & Công Cụ Khác
                </h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {groupedSections
                  .find((g) => g.meta.id === 'others')
                  ?.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-sm font-semibold border shadow-2xs group transition-all bg-blue-50/60 dark:bg-blue-950/40 text-blue-800/90 dark:text-blue-300 border-blue-200/70 dark:border-blue-800/60"
                    >
                      <span>{skill}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        className="w-4 h-4 rounded-full text-blue-500/80 hover:text-blue-700 dark:text-blue-300 dark:hover:text-blue-100 hover:bg-blue-100/60 dark:hover:bg-blue-900/60 flex items-center justify-center transition cursor-pointer"
                        title={`Xóa ${skill}`}
                      >
                        <X className="w-3 h-3 stroke-[2.5]" />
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
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-sm font-semibold border shadow-2xs group transition-all ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder}`}
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      className="w-4 h-4 rounded-full text-blue-500/80 hover:text-blue-700 dark:text-blue-300 dark:hover:text-blue-100 hover:bg-blue-100/60 dark:hover:bg-blue-900/60 flex items-center justify-center transition cursor-pointer"
                      title={`Xóa ${skill}`}
                    >
                      <X className="w-3 h-3 stroke-[2.5]" />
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
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Kỹ năng chuyên môn còn thiếu so với JD (Bấm 1-click để thêm nhanh):
              </p>
            </div>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
              Gợi ý theo JD
            </span>
          </div>

          {availableRecommendedSkills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {availableRecommendedSkills.map((rec, index) => {
                const { name, category } = canonicalizeSkill(rec);
                const meta = SKILL_CATEGORIES[category];
                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleAddSkill(rec)}
                    title={`Thêm vào nhóm: ${meta.titleVi}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50/70 dark:bg-amber-950/30 hover:bg-amber-100/80 dark:hover:bg-amber-900/50 text-amber-900 dark:text-amber-200 border border-amber-200/80 dark:border-amber-800/80 transition-all cursor-pointer shadow-2xs hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <Plus className="w-3 h-3 text-amber-600 dark:text-amber-400 stroke-[2.5]" />
                    <span>{name}</span>
                    <span className="text-[10px] text-amber-600/80 dark:text-amber-400/80 font-normal">
                      • {meta.titleVi}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium italic flex items-center gap-1">
              ✓ Bạn đã bổ sung tất cả các kỹ năng chuyên môn còn thiếu từ JD vào CV!
            </p>
          )}
        </div>
      )}

      {/* 2. PHẦN KỸ NĂNG MỀM (SOFT SKILLS) */}
      <div className="pt-6 border-t-2 border-slate-100 dark:border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center border border-amber-200/80 dark:border-amber-800">
              <HeartHandshake className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
                Kỹ Năng Mềm (Soft Skills)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Các kỹ năng tương tác, giải quyết vấn đề và thích ứng với môi trường làm việc
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 self-start sm:self-auto">
            {currentSoftSkills.length} kỹ năng
          </span>
        </div>

        {/* Form thêm kỹ năng mềm */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={newSoftSkill}
              onChange={(e) => setNewSoftSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSoftSkill(newSoftSkill);
                }
              }}
              placeholder="Nhập kỹ năng mềm (ví dụ: Làm việc nhóm, Thuyết trình, Agile Mindset...)"
              className="w-full px-4 py-2.5 rounded-xl text-xs sm:text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition"
            />
          </div>
          <button
            type="button"
            onClick={() => handleAddSoftSkill(newSoftSkill)}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white font-semibold text-xs sm:text-sm flex items-center gap-1.5 transition cursor-pointer shadow-xs shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm</span>
          </button>
        </div>

        {/* Danh sách kỹ năng mềm đã có */}
        <div className="flex flex-wrap gap-2 min-h-[44px] p-3 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
          {currentSoftSkills.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-1">
              Chưa có kỹ năng mềm nào trong CV. Hãy bấm chọn nhanh từ gợi ý bên dưới hoặc tự nhập.
            </p>
          ) : (
            currentSoftSkills.map((skill, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-amber-50/90 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 border border-amber-200/80 dark:border-amber-800/80 shadow-2xs group transition-all"
              >
                <span>{skill}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveSoftSkill(skill)}
                  className="w-4 h-4 rounded-full text-amber-500 hover:text-amber-800 dark:hover:text-amber-100 hover:bg-amber-100 dark:hover:bg-amber-900/60 flex items-center justify-center transition cursor-pointer"
                  title={`Xóa ${skill}`}
                >
                  <X className="w-3 h-3 stroke-[2.5]" />
                </button>
              </span>
            ))
          )}
        </div>

        {/* Gợi ý kỹ năng mềm còn thiếu so với JD */}
        <div className="space-y-2 pt-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Kỹ năng mềm còn thiếu so với JD (Bấm để thêm nhanh):
              </p>
            </div>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
              Gợi ý theo JD
            </span>
          </div>

          {availableMissingSoft.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {availableMissingSoft.map((pop, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleAddSoftSkill(pop)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50/70 dark:bg-amber-950/30 hover:bg-amber-100/80 dark:hover:bg-amber-900/50 text-amber-900 dark:text-amber-200 border border-amber-200/80 dark:border-amber-800/80 transition-all cursor-pointer shadow-2xs hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Plus className="w-3 h-3 text-amber-600 dark:text-amber-400 stroke-[2.5]" />
                  <span>{pop}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium italic flex items-center gap-1">
              ✓ Bạn đã bổ sung đầy đủ các kỹ năng mềm yêu cầu từ JD!
            </p>
          )}

        </div>
      </div>
    </div>
  );
};
