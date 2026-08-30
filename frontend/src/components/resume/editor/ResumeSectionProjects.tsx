import React, { useState } from 'react';
import { CvProjectDto, CvStructuredContentDto } from '@/types/resumeEditor';
import { FolderGit2, Plus, Trash2, Sparkles } from 'lucide-react';
import { ResumeAiBulletGenerator } from './ResumeAiBulletGenerator';

interface Props {
  data: CvStructuredContentDto;
  onChange: (updated: Partial<CvStructuredContentDto>) => void;
  onApplyBulletRewrite?: (projectIndex: number, bulletIndex: number, newBulletText: string) => void;
}

export const ResumeSectionProjects: React.FC<Props> = ({ data, onChange }) => {
  const [activeAiProjectIdx, setActiveAiProjectIdx] = useState<number | null>(null);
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
    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <FolderGit2 className="w-4 h-4 text-brand-600 dark:text-brand-400" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Dự Án Thực Chiến (Projects)
          </h3>
        </div>

        <button
          type="button"
          onClick={handleAddProject}
          className="px-3 py-1.5 rounded-xl font-bold text-xs bg-brand-50 dark:bg-brand-950/60 hover:bg-brand-100 text-brand-600 dark:text-brand-400 border border-brand-200 dark:border-brand-800 transition flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Thêm dự án</span>
        </button>
      </div>

      {projects.length === 0 ? (
        <p className="text-xs text-slate-400 italic text-center py-4">
          Chưa có dự án nào. Hãy bấm &ldquo;Thêm dự án&rdquo; để gây ấn tượng với nhà tuyển dụng!
        </p>
      ) : (
        <div className="space-y-6">
          {projects.map((proj, pIdx) => (
            <div
              key={pIdx}
              className="p-4.5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-4"
            >
              {/* Project Top Bar */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-xs font-semibold text-slate-500">Tên dự án</label>
                    <input
                      type="text"
                      value={proj.name || ''}
                      onChange={(e) => handleUpdateProject(pIdx, { name: e.target.value })}
                      placeholder="Tên dự án (VD: E-Commerce Microservices)"
                      className="w-full px-3 py-1.5 rounded-lg text-sm font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">Vai trò</label>
                    <input
                      type="text"
                      value={proj.role || ''}
                      onChange={(e) => handleUpdateProject(pIdx, { role: e.target.value })}
                      placeholder="Backend Lead / Fullstack"
                      className="w-full px-3 py-1.5 rounded-lg text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveProject(pIdx)}
                  className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer mt-5"
                  title="Xóa dự án này"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Technologies */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Công nghệ áp dụng (Cách nhau dấu phẩy)</label>
                <input
                  type="text"
                  value={proj.technologies?.join(', ') || ''}
                  onChange={(e) =>
                    handleUpdateProject(pIdx, {
                      technologies: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                    })
                  }
                  placeholder="Spring Boot 3, Redis, PostgreSQL, Docker..."
                  className="w-full px-3 py-1.5 rounded-lg text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              {/* Bullet Points */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    Câu mô tả kết quả đạt được (Chuẩn Google XYZ Formula)
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveAiProjectIdx(pIdx)}
                      className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:text-amber-700 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 rounded-lg border border-amber-200/80 dark:border-amber-800 flex items-center gap-1 cursor-pointer transition"
                    >
                      <Sparkles className="w-3 h-3 text-amber-500" />
                      <span>Mẫu câu AI</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddBullet(pIdx)}
                      className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Thêm câu</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  {proj.bulletPoints?.map((bullet, bIdx) => (
                    <div key={bIdx} className="flex items-start gap-2 group">
                      <span className="text-brand-500 font-bold text-sm mt-1.5">•</span>
                      <textarea
                        rows={2}
                        value={bullet}
                        onChange={(e) => handleUpdateBullet(pIdx, bIdx, e.target.value)}
                        placeholder="Đạt được [X] đo lường bởi [Y] bằng cách làm [Z]..."
                        className="flex-1 p-2.5 rounded-xl text-xs sm:text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 leading-relaxed"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveBullet(pIdx, bIdx)}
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

      {/* AI Bullet Generator Modal */}
      {activeAiProjectIdx !== null && (
        <ResumeAiBulletGenerator
          isOpen={true}
          onClose={() => setActiveAiProjectIdx(null)}
          initialTech={projects[activeAiProjectIdx]?.technologies?.[0] || ''}
          onSelectBullet={(bulletText) => {
            const clone = [...projects];
            const currentBullets = clone[activeAiProjectIdx]?.bulletPoints || [];
            clone[activeAiProjectIdx].bulletPoints = [...currentBullets, bulletText];
            onChange({ projects: clone });
          }}
        />
      )}
    </div>
  );
};
