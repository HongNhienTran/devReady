import React from 'react';
import { CvExperienceDto, CvStructuredContentDto } from '@/types/resumeEditor';
import { Briefcase, Plus, Trash2 } from 'lucide-react';

interface Props {
  data: CvStructuredContentDto;
  onChange: (updated: Partial<CvStructuredContentDto>) => void;
}

export const ResumeSectionExperience: React.FC<Props> = ({ data, onChange }) => {
  const experiences = data.experience || [];

  const handleAddExperience = () => {
    const newExp: CvExperienceDto = {
      company: 'Tên Công Ty / Doanh Nghiệp',
      position: 'Lập trình viên',
      duration: '2023 - 2024',
      location: 'Hà Nội',
      descriptions: ['Phát triển và bảo trì các hệ thống phần mềm cốt lõi.'],
    };
    onChange({ experience: [...experiences, newExp] });
  };

  const handleUpdateExperience = (index: number, updated: Partial<CvExperienceDto>) => {
    const clone = [...experiences];
    clone[index] = { ...clone[index], ...updated };
    onChange({ experience: clone });
  };

  const handleRemoveExperience = (index: number) => {
    onChange({ experience: experiences.filter((_, i) => i !== index) });
  };

  const handleAddDesc = (expIndex: number) => {
    const clone = [...experiences];
    const currentDescs = clone[expIndex].descriptions || [];
    clone[expIndex].descriptions = [...currentDescs, 'Mô tả trách nhiệm hoặc thành tựu tại công ty...'];
    onChange({ experience: clone });
  };

  const handleUpdateDesc = (expIndex: number, descIndex: number, value: string) => {
    const clone = [...experiences];
    const currentDescs = [...(clone[expIndex].descriptions || [])];
    currentDescs[descIndex] = value;
    clone[expIndex].descriptions = currentDescs;
    onChange({ experience: clone });
  };

  const handleRemoveDesc = (expIndex: number, descIndex: number) => {
    const clone = [...experiences];
    const currentDescs = clone[expIndex].descriptions || [];
    clone[expIndex].descriptions = currentDescs.filter((_, i) => i !== descIndex);
    onChange({ experience: clone });
  };

  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Briefcase className="w-4 h-4 text-brand-600 dark:text-brand-400" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Kinh Nghiệm Làm Việc (Work Experience)
          </h3>
        </div>

        <button
          type="button"
          onClick={handleAddExperience}
          className="px-3 py-1.5 rounded-xl font-bold text-xs bg-brand-50 dark:bg-brand-950/60 hover:bg-brand-100 text-brand-600 dark:text-brand-400 border border-brand-200 dark:border-brand-800 transition flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Thêm kinh nghiệm</span>
        </button>
      </div>

      {experiences.length === 0 ? (
        <p className="text-xs text-slate-400 italic text-center py-4">
          Chưa có kinh nghiệm làm việc nào. Bấm &ldquo;Thêm kinh nghiệm&rdquo; nếu bạn đã từng đi làm hoặc thực tập.
        </p>
      ) : (
        <div className="space-y-6">
          {experiences.map((exp, eIdx) => (
            <div
              key={eIdx}
              className="p-4.5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">Tên công ty</label>
                    <input
                      type="text"
                      value={exp.company || ''}
                      onChange={(e) => handleUpdateExperience(eIdx, { company: e.target.value })}
                      placeholder="Công ty ABC"
                      className="w-full px-3 py-1.5 rounded-lg text-sm font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">Vị trí / Chức danh</label>
                    <input
                      type="text"
                      value={exp.position || ''}
                      onChange={(e) => handleUpdateExperience(eIdx, { position: e.target.value })}
                      placeholder="Junior Developer"
                      className="w-full px-3 py-1.5 rounded-lg text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">Thời gian làm việc</label>
                    <input
                      type="text"
                      value={exp.duration || ''}
                      onChange={(e) => handleUpdateExperience(eIdx, { duration: e.target.value })}
                      placeholder="06/2023 - 05/2024"
                      className="w-full px-3 py-1.5 rounded-lg text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveExperience(eIdx)}
                  className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer mt-5"
                  title="Xóa mục kinh nghiệm này"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Descriptions */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Mô tả công việc & Trách nhiệm chính
                  </label>
                  <button
                    type="button"
                    onClick={() => handleAddDesc(eIdx)}
                    className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Thêm mô tả</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {exp.descriptions?.map((desc, dIdx) => (
                    <div key={dIdx} className="flex items-start gap-2 group">
                      <span className="text-slate-400 font-bold text-sm mt-1.5">•</span>
                      <textarea
                        rows={2}
                        value={desc}
                        onChange={(e) => handleUpdateDesc(eIdx, dIdx, e.target.value)}
                        placeholder="Mô tả công việc..."
                        className="flex-1 p-2.5 rounded-xl text-xs sm:text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 leading-relaxed"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveDesc(eIdx, dIdx)}
                        className="p-1 rounded-md text-slate-400 hover:text-rose-500 opacity-60 group-hover:opacity-100 transition cursor-pointer mt-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
