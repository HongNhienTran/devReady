import React, { useRef, useEffect } from 'react';
import { CvProjectDto, CvStructuredContentDto } from '@/types/resumeEditor';
import { FolderGit2, Plus, Trash2 } from 'lucide-react';

interface Props {
  data: CvStructuredContentDto;
  onChange: (updated: Partial<CvStructuredContentDto>) => void;
  onApplyBulletRewrite?: (projectIndex: number, bulletIndex: number, newBulletText: string) => void;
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

export const ResumeSectionProjects: React.FC<Props> = ({ data, onChange }) => {
  const projects = data.projects || [];

  const handleAddProject = () => {
    const newProject: CvProjectDto = {
      name: 'Dự án mới',
      role: 'Developer',
      duration: '2024 - Hiện tại',
      technologies: ['React', 'TypeScript', 'Node.js'],
      bulletPoints: [
        'Xây dựng các chức năng chính đáp ứng yêu cầu bài toán',
        'Tối ưu hiệu năng và tích hợp hệ thống cơ sở dữ liệu',
      ],
    };
    onChange({ projects: [...projects, newProject] });
  };

  const handleUpdateProject = (index: number, updated: Partial<CvProjectDto>) => {
    const clone = [...projects];
    clone[index] = { ...clone[index], ...updated };
    onChange({ projects: clone });
  };

  const handleRemoveProject = (index: number) => {
    onChange({ projects: projects.filter((_, i) => i !== index) });
  };

  const handleAddBullet = (projectIndex: number) => {
    const clone = [...projects];
    const currentBullets = clone[projectIndex].bulletPoints || [];
    clone[projectIndex].bulletPoints = [...currentBullets, 'Mô tả kết quả đạt được và công nghệ áp dụng...'];
    onChange({ projects: clone });
  };

  const handleUpdateBullet = (projectIndex: number, bulletIndex: number, value: string) => {
    const clone = [...projects];
    const currentBullets = [...(clone[projectIndex].bulletPoints || [])];
    currentBullets[bulletIndex] = value;
    clone[projectIndex].bulletPoints = currentBullets;
    onChange({ projects: clone });
  };

  const handleRemoveBullet = (projectIndex: number, bulletIndex: number) => {
    const clone = [...projects];
    const currentBullets = clone[projectIndex].bulletPoints || [];
    clone[projectIndex].bulletPoints = currentBullets.filter((_, i) => i !== bulletIndex);
    onChange({ projects: clone });
  };

  return (
    <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/95 border-b-[3px] border-b-slate-300/90 dark:border-slate-800 shadow-[0_12px_28px_-6px_rgba(15,23,42,0.09),0_4px_12px_-3px_rgba(15,23,42,0.05)] space-y-6">
      <div className="flex items-center justify-between gap-3 border-b-2 border-slate-100 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200/80 dark:border-blue-800/80 flex items-center justify-center shrink-0">
            <FolderGit2 className="w-4.5 h-4.5 stroke-[2.2]" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white">
              Dự án thực chiến (Projects)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Mô tả vai trò, công nghệ sử dụng và kết quả đo lường được
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAddProject}
          className="px-3.5 py-2 rounded-xl font-bold text-xs bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 transition flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Thêm dự án</span>
        </button>
      </div>

      {projects.length === 0 ? (
        <p className="text-xs text-slate-400 italic text-center py-5">
          Chưa có dự án nào. Hãy bấm &ldquo;Thêm dự án&rdquo; để gây ấn tượng với nhà tuyển dụng!
        </p>
      ) : (
        <div className="space-y-6">
          {projects.map((proj, pIdx) => (
            <div
              key={pIdx}
              className="p-5 sm:p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-800/30 border border-slate-200/70 dark:border-slate-700/60 space-y-4"
            >
              {/* Project Top Bar */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Tên dự án</label>
                    <input
                      type="text"
                      value={proj.name || ''}
                      onChange={(e) => handleUpdateProject(pIdx, { name: e.target.value })}
                      placeholder="Tên dự án (VD: E-Commerce Microservices)"
                      className="w-full px-3.5 py-2 rounded-xl text-sm font-medium bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400/80 transition"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Vai trò</label>
                    <input
                      type="text"
                      value={proj.role || ''}
                      onChange={(e) => handleUpdateProject(pIdx, { role: e.target.value })}
                      placeholder="Backend Lead / Fullstack"
                      className="w-full px-3.5 py-2 rounded-xl text-sm font-medium bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400/80 transition"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveProject(pIdx)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50/60 dark:hover:bg-rose-950/30 transition cursor-pointer mt-5.5"
                  title="Xóa dự án này"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Technologies */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Công nghệ áp dụng (Cách nhau dấu phẩy)</label>
                <input
                  type="text"
                  value={proj.technologies?.join(', ') || ''}
                  onChange={(e) =>
                    handleUpdateProject(pIdx, {
                      technologies: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                    })
                  }
                  placeholder="Spring Boot 3, Redis, PostgreSQL, Docker..."
                  className="w-full px-3.5 py-2 rounded-xl text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400/80 transition"
                />
              </div>

              {/* Bullet Points */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    Câu mô tả kết quả đạt được (Chuẩn Google XYZ Formula)
                  </label>
                  <button
                    type="button"
                    onClick={() => handleAddBullet(pIdx)}
                    className="text-xs font-medium text-blue-600/80 dark:text-blue-400/80 hover:text-blue-700 dark:hover:text-blue-300 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Thêm câu</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {proj.bulletPoints?.map((bullet, bIdx) => (
                    <div key={bIdx} className="flex items-start gap-2.5 group">
                      <span className="text-blue-500/70 dark:text-blue-400/70 text-sm mt-2">•</span>
                      <AutoResizeTextarea
                        value={bullet}
                        onChange={(e) => handleUpdateBullet(pIdx, bIdx, e.target.value)}
                        placeholder="Đạt được [X] đo lường bởi [Y] bằng cách làm [Z]..."
                        className="flex-1 p-3.5 rounded-xl text-sm font-medium bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400/80 leading-relaxed transition shadow-2xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveBullet(pIdx, bIdx)}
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
