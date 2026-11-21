import React, { useRef, useEffect } from 'react';
import { CvExperienceDto, CvStructuredContentDto } from '@/types/resumeEditor';
import { Briefcase, Plus, Trash2 } from 'lucide-react';

interface Props {
  data: CvStructuredContentDto;
  onChange: (updated: Partial<CvStructuredContentDto>) => void;
}

const AutoResizeTextarea: React.FC<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
> = ({ value, onChange, className, ...props }) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.max(48, textareaRef.current.scrollHeight)}px`;
    }
  }, [value]);

  return (
    <textarea
      ref={textareaRef}
      value={value}
      onChange={(e) => {
        if (textareaRef.current) {
          textareaRef.current.style.height = 'auto';
          textareaRef.current.style.height = `${Math.max(48, textareaRef.current.scrollHeight)}px`;
        }
        onChange?.(e);
      }}
      className={`resize-none overflow-hidden ${className || ''}`}
      {...props}
    />
  );
};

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
    <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/95 border-b-[3px] border-b-slate-300/90 dark:border-slate-800 shadow-[0_12px_28px_-6px_rgba(15,23,42,0.09),0_4px_12px_-3px_rgba(15,23,42,0.05)] space-y-6">
      <div className="flex items-center justify-between gap-3 border-b-2 border-slate-100 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200/80 dark:border-blue-800/80 flex items-center justify-center shrink-0">
            <Briefcase className="w-4.5 h-4.5 stroke-[2.2]" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white">
              Kinh nghiệm làm việc (Work Experience)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Vị trí đảm nhiệm, thời gian làm việc và thành tựu nổi bật
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAddExperience}
          className="px-3.5 py-2 rounded-xl font-bold text-xs bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 transition flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Thêm kinh nghiệm</span>
        </button>
      </div>

      {experiences.length === 0 ? (
        <p className="text-xs text-slate-400 italic text-center py-5">
          Chưa có kinh nghiệm làm việc nào. Bấm &ldquo;Thêm kinh nghiệm&rdquo; nếu bạn đã từng đi làm hoặc thực tập.
        </p>
      ) : (
        <div className="space-y-6">
          {experiences.map((exp, eIdx) => (
            <div
              key={eIdx}
              className="p-5 sm:p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-800/30 border border-slate-200/70 dark:border-slate-700/60 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Tên công ty</label>
                    <input
                      type="text"
                      value={exp.company || ''}
                      onChange={(e) => handleUpdateExperience(eIdx, { company: e.target.value })}
                      placeholder="Công ty ABC"
                      className="w-full px-3.5 py-2 rounded-xl text-sm font-medium bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400/80 transition"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Vị trí / Chức danh</label>
                    <input
                      type="text"
                      value={exp.position || ''}
                      onChange={(e) => handleUpdateExperience(eIdx, { position: e.target.value })}
                      placeholder="Fresher Developer / Thực tập sinh"
                      className="w-full px-3.5 py-2 rounded-xl text-sm font-medium bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400/80 transition"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Thời gian làm việc</label>
                    <input
                      type="text"
                      value={exp.duration || ''}
                      onChange={(e) => handleUpdateExperience(eIdx, { duration: e.target.value })}
                      placeholder="06/2023 - 05/2024"
                      className="w-full px-3.5 py-2 rounded-xl text-sm font-medium bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400/80 transition"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveExperience(eIdx)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50/60 dark:hover:bg-rose-950/30 transition cursor-pointer mt-5.5"
                  title="Xóa mục kinh nghiệm này"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Descriptions */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    Câu mô tả kết quả & thành tựu (Chuẩn Google XYZ Formula)
                  </label>
                  <button
                    type="button"
                    onClick={() => handleAddDesc(eIdx)}
                    className="text-xs font-medium text-blue-600/80 dark:text-blue-400/80 hover:text-blue-700 dark:hover:text-blue-300 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Thêm câu</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {exp.descriptions?.map((desc, dIdx) => (
                    <div key={dIdx} className="flex items-start gap-2.5 group">
                      <span className="text-blue-500/70 dark:text-blue-400/70 text-sm mt-2">•</span>
                      <AutoResizeTextarea
                        value={desc}
                        onChange={(e) => handleUpdateDesc(eIdx, dIdx, e.target.value)}
                        placeholder="Đạt được [X] đo lường bởi [Y] bằng cách làm [Z]..."
                        className="flex-1 p-3.5 rounded-xl text-sm font-medium bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400/80 leading-relaxed transition shadow-2xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveDesc(eIdx, dIdx)}
                        className="p-1 rounded-md text-slate-400 hover:text-rose-500 opacity-60 group-hover:opacity-100 transition cursor-pointer mt-2"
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
