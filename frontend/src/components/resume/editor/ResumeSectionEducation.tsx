import React from 'react';
import { CvEducationDto, CvStructuredContentDto } from '@/types/resumeEditor';
import { GraduationCap, Plus, Trash2 } from 'lucide-react';

interface Props {
  data: CvStructuredContentDto;
  onChange: (updated: Partial<CvStructuredContentDto>) => void;
}

export const ResumeSectionEducation: React.FC<Props> = ({ data, onChange }) => {
  const educations = data.education || [];

  const handleAddEducation = () => {
    const newEdu: CvEducationDto = {
      school: 'Đại Học / Học Viện',
      degree: 'Cử nhân / Kỹ sư',
      fieldOfStudy: 'Công Nghệ Thông Tin',
      duration: '2020 - 2024',
      gpa: '3.2 / 4.0',
    };
    onChange({ education: [...educations, newEdu] });
  };

  const handleUpdateEducation = (index: number, updated: Partial<CvEducationDto>) => {
    const clone = [...educations];
    clone[index] = { ...clone[index], ...updated };
    onChange({ education: clone });
  };

  const handleRemoveEducation = (index: number) => {
    onChange({ education: educations.filter((_, i) => i !== index) });
  };

  return (
    <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/95 border-b-[3px] border-b-slate-300/90 dark:border-slate-800 shadow-[0_12px_28px_-6px_rgba(15,23,42,0.09),0_4px_12px_-3px_rgba(15,23,42,0.05)] space-y-6">
      <div className="flex items-center justify-between gap-3 border-b-2 border-slate-100 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200/80 dark:border-blue-800/80 flex items-center justify-center shrink-0">
            <GraduationCap className="w-4.5 h-4.5 stroke-[2.2]" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white">
              Học vấn &amp; Bằng cấp (Education)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Trường đào tạo, chuyên ngành, niên khóa và điểm GPA
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAddEducation}
          className="px-3.5 py-2 rounded-xl font-bold text-xs bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 transition flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Thêm học vấn</span>
        </button>
      </div>

      {educations.length === 0 ? (
        <p className="text-xs text-slate-400 italic text-center py-5">
          Chưa có thông tin học vấn nào. Bấm &ldquo;Thêm học vấn&rdquo; để bổ sung trường đại học hoặc chứng chỉ.
        </p>
      ) : (
        <div className="space-y-4">
          {educations.map((edu, eIdx) => (
            <div
              key={eIdx}
              className="p-5 sm:p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-800/30 border border-slate-200/70 dark:border-slate-700/60 space-y-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Tên trường Đại học / Cao đẳng</label>
                    <input
                      type="text"
                      value={edu.school || ''}
                      onChange={(e) => handleUpdateEducation(eIdx, { school: e.target.value })}
                      placeholder="Đại học Quốc Gia..."
                      className="w-full px-3.5 py-2 rounded-xl text-sm font-medium bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400/80 transition"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Bằng cấp / Trình độ</label>
                    <input
                      type="text"
                      value={edu.degree || ''}
                      onChange={(e) => handleUpdateEducation(eIdx, { degree: e.target.value })}
                      placeholder="Kỹ sư / Cử nhân"
                      className="w-full px-3.5 py-2 rounded-xl text-sm font-medium bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400/80 transition"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Chuyên ngành đào tạo</label>
                    <input
                      type="text"
                      value={edu.fieldOfStudy || ''}
                      onChange={(e) => handleUpdateEducation(eIdx, { fieldOfStudy: e.target.value })}
                      placeholder="Khoa học Máy tính / Hệ thống thông tin"
                      className="w-full px-3.5 py-2 rounded-xl text-sm font-medium bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400/80 transition"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Niên khóa</label>
                      <input
                        type="text"
                        value={edu.duration || ''}
                        onChange={(e) => handleUpdateEducation(eIdx, { duration: e.target.value })}
                        placeholder="2020 - 2024"
                        className="w-full px-3.5 py-2 rounded-xl text-sm font-medium bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400/80 transition"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Điểm GPA</label>
                      <input
                        type="text"
                        value={edu.gpa || ''}
                        onChange={(e) => handleUpdateEducation(eIdx, { gpa: e.target.value })}
                        placeholder="3.5 / 4.0"
                        className="w-full px-3.5 py-2 rounded-xl text-sm font-medium bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400/80 transition"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveEducation(eIdx)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50/60 dark:hover:bg-rose-950/30 transition cursor-pointer mt-5.5"
                  title="Xóa mục học vấn này"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
