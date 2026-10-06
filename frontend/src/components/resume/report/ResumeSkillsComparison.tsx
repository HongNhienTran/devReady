import React, { useState } from 'react';
import { Code2, HeartHandshake, CheckCircle2, AlertCircle, Layers } from 'lucide-react';

interface ResumeSkillsComparisonProps {
  hasJd?: boolean;
  matchedSkills?: string[];
  missingSkills?: string[];
  matchedSoftSkills?: string[];
  missingSoftSkills?: string[];
}

export const ResumeSkillsComparison: React.FC<ResumeSkillsComparisonProps> = ({
  hasJd = true,
  matchedSkills = [],
  missingSkills = [],
  matchedSoftSkills = [],
  missingSoftSkills = [],
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'technical' | 'soft'>('all');

  const hasTech = matchedSkills.length > 0 || missingSkills.length > 0;
  const hasSoft = matchedSoftSkills.length > 0 || missingSoftSkills.length > 0;

  if (!hasTech && !hasSoft) return null;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>Đối Soát Kỹ Năng & Năng Lực Toàn Diện</span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              Kỹ Thuật & Kỹ Năng Mềm
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            So khớp bộ từ khóa công nghệ và kỹ năng mềm được trích xuất từ CV với tiêu chí tuyển dụng chuẩn ATS
          </p>
        </div>

        {/* Tab Filter Switcher */}
        <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 self-start sm:self-auto border border-slate-200/60 dark:border-slate-700/60">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'all'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Tất cả</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('technical')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'technical'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-2xs font-bold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Kỹ thuật ({matchedSkills.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('soft')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'soft'
                ? 'bg-white dark:bg-slate-900 text-purple-600 dark:text-purple-400 shadow-2xs font-bold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>Kỹ năng mềm ({matchedSoftSkills.length})</span>
          </button>
        </div>
      </div>

      {/* Banner thông báo khi ứng viên không nhập JD */}
      {!hasJd && (
        <div className="p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 flex items-start gap-3 text-xs sm:text-sm text-amber-800 dark:text-amber-300">
          <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold text-amber-900 dark:text-amber-200">
              Chưa cung cấp Bản mô tả công việc (JD) cụ thể của doanh nghiệp
            </p>
            <p className="text-xs text-amber-800/90 dark:text-amber-300/90 leading-relaxed">
              Để đảm bảo tính khách quan và tránh so khớp với JD mẫu chung chung, hệ thống <strong className="font-semibold underline">không tính điểm kỹ năng</strong> vào điểm tổng thể ATS. Danh sách dưới đây hiển thị các kỹ năng được bóc tách từ hồ sơ của bạn.
            </p>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {/* 1. KỸ NĂNG KỸ THUẬT / TECHNICAL SKILLS */}
        {(activeTab === 'all' || activeTab === 'technical') && hasTech && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Code2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <h3 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                Kỹ Năng Chuyên Môn & Công Nghệ (Technical Skills)
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Matched Tech Skills */}
              <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/40 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Kỹ năng đáp ứng JD</span>
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200">
                    {matchedSkills.length} kỹ năng
                  </span>
                </div>

                {matchedSkills.length > 0 ? (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {matchedSkills.map((skill, index) => (
                      <span
                        key={index}
                        className="px-2.5 py-1 text-xs font-medium rounded-xl bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800 shadow-2xs"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">Chưa phát hiện kỹ năng kỹ thuật khớp trong CV.</p>
                )}
              </div>

              {/* Missing Tech Skills */}
              <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/40 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>Kỹ năng missing</span>
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200">
                    {missingSkills.length} gợi ý
                  </span>
                </div>

                {missingSkills.length > 0 ? (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {missingSkills.map((skill, index) => (
                      <span
                        key={index}
                        className="px-2.5 py-1 text-xs font-medium rounded-xl bg-white dark:bg-slate-900 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800 shadow-2xs"
                      >
                        + {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">
                    {!hasJd
                      ? 'Chưa có JD cụ thể để đối soát từ khóa thiếu. Hãy cung cấp JD công ty để xem gợi ý chính xác nhất!'
                      : 'CV đã bao phủ đầy đủ các kỹ năng kỹ thuật cốt lõi!'}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 2. KỸ NĂNG MỀM / SOFT SKILLS */}
        {(activeTab === 'all' || activeTab === 'soft') && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HeartHandshake className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <h3 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  Kỹ Năng Mềm & Năng Lực Tương Tác (Soft Skills)
                </h3>
              </div>
              <span className="text-[11px] text-slate-500 italic hidden sm:inline">
                * Yếu tố then chốt giúp vượt qua vòng phỏng vấn hành vi & văn hóa
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Matched Soft Skills */}
              <div className="p-4 sm:p-5 rounded-2xl bg-purple-50/40 dark:bg-purple-950/20 border border-purple-200/60 dark:border-purple-900/40 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm font-bold text-purple-800 dark:text-purple-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                    <span>Kỹ năng mềm đáp ứng JD</span>
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900/60 text-purple-800 dark:text-purple-200">
                    {matchedSoftSkills.length} kỹ năng
                  </span>
                </div>

                {matchedSoftSkills.length > 0 ? (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {matchedSoftSkills.map((skill, index) => (
                      <span
                        key={index}
                        className="px-2.5 py-1 text-xs font-medium rounded-xl bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 border border-purple-200/80 dark:border-purple-800 shadow-2xs"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">
                    Chưa phát hiện rõ kỹ năng mềm trong văn bản CV. Hãy thêm vào mục Kỹ năng hoặc lồng ghép vào mô tả dự án.
                  </p>
                )}
              </div>

              {/* Missing Soft Skills */}
              <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-200/60 dark:border-indigo-900/40 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm font-bold text-indigo-800 dark:text-indigo-300 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    <span>Kỹ năng mềm missing</span>
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-800 dark:text-indigo-200">
                    {missingSoftSkills.length} gợi ý
                  </span>
                </div>

                {missingSoftSkills.length > 0 ? (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {missingSoftSkills.map((skill, index) => (
                      <span
                        key={index}
                        className="px-2.5 py-1 text-xs font-medium rounded-xl bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800 shadow-2xs"
                      >
                        + {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">
                    {!hasJd
                      ? 'Chưa có JD cụ thể để đối soát kỹ năng mềm còn thiếu.'
                      : 'Hồ sơ đã thể hiện rất tốt các kỹ năng mềm quan trọng theo cấp bậc!'}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

