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
    <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-2xs space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3.5">
        <div className="flex items-center gap-2.5">
          <GraduationCap className="w-4.5 h-4.5 text-slate-700 dark:text-slate-300 stroke-[2.2]" />
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
            Học Vấn & Bằng Cấp (Education)
          </h3>
        </div>

        <button
          type="button"
          onClick={handleAddEducation}
          className="px-3.5 py-1.5 rounded-xl font-medium text-xs bg-slate-100/80 hover:bg-slate-200/70 dark:bg-slate-800 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700/80 transition flex items-center gap-1.5 cursor-pointer"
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
