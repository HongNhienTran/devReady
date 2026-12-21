import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CandidateRoadmapResponse } from '@/services/candidateService';
import {
  ArrowLeft,
  Compass,
  Clock,
  Target,
  CheckCircle2,
  AlertCircle,
  Layers,
  HelpCircle,
  Bot,
  FileEdit,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

const PRIORITY_BADGES: Record<string, string> = {
  HIGH: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  MEDIUM: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  LOW: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
};

const RESOURCE_ICON = (type: string) => {
  switch (type?.toUpperCase()) {
    case 'FLASHCARD':
      return <Layers className="w-4 h-4 text-blue-600 dark:text-blue-400" />;
    case 'QUIZ':
      return <HelpCircle className="w-4 h-4 text-purple-600 dark:text-purple-400" />;
    case 'CV_EDITOR':
      return <FileEdit className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
    default:
      return <Bot className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
  }
};

export const RoadmapReportPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const roadmap = (location.state as { roadmap?: CandidateRoadmapResponse } | null)?.roadmap;

  if (!roadmap) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-5 animate-fadeIn">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
          <Compass className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">
          Chưa có dữ liệu lộ trình để hiển thị
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
          Công cụ gợi ý lộ trình hoạt động nhanh gọn và không lưu trữ lịch sử. Vui lòng nhập JD và chọn CV để tạo lộ trình mới.
        </p>
        <button
          type="button"
          onClick={() => navigate('/roadmap')}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại Gợi ý lộ trình</span>
        </button>
      </div>
    );
  }

  const score = Math.max(0, Math.min(100, roadmap.currentAlignmentScore ?? 0));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 animate-fadeIn">
      {/* Top Navigation & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('/roadmap')}
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer w-fit"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Tạo lộ trình mới</span>
        </button>

        <div className="flex flex-wrap items-center gap-3">
          {roadmap.cvId && (
            <button
              type="button"
              onClick={() => navigate(`/resume/editor/${roadmap.cvId}`)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-bold transition cursor-pointer"
            >
              <FileEdit className="w-4 h-4 text-blue-600" />
              <span>Chỉnh sửa CV (AI Studio)</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate('/interview?mode=quick')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition cursor-pointer"
          >
            <Bot className="w-4 h-4" />
            <span>Luyện phỏng vấn ngay</span>
          </button>
        </div>
      </div>

      {/* Header & Alignment Summary Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Lộ trình cá nhân hóa từ CV & JD</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              Lộ trình chinh phục {roadmap.targetPosition} ({roadmap.targetLevel})
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
              Hồ sơ đối chiếu: <span className="text-slate-800 dark:text-slate-200 font-bold">{roadmap.cvFileName}</span>
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-center min-w-[120px]">
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Độ khớp JD</div>
              <div className="text-3xl font-black text-blue-600 dark:text-blue-400 mt-0.5">
                {score}<span className="text-base font-bold text-slate-400">/100</span>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-center min-w-[120px]">
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase flex items-center justify-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Dự kiến
              </div>
              <div className="text-3xl font-black text-slate-900 dark:text-white mt-0.5">
                {roadmap.estimatedWeeks} <span className="text-sm font-bold text-slate-500">tuần</span>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-500"
            style={{ width: `${score}%` }}
          />
        </div>

        {/* AI Summary */}
        <div className="p-4 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
          {roadmap.summary}
        </div>

        {/* Matched vs Missing Skills */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
          <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/50 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4" />
              <span>Kỹ năng đã đáp ứng ({roadmap.matchedSkills?.length || 0})</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {(roadmap.matchedSkills || []).length > 0 ? (
                roadmap.matchedSkills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500">Chưa ghi nhận kỹ năng khớp nổi bật.</span>
              )}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/50 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-800 dark:text-amber-300">
              <AlertCircle className="w-4 h-4" />
              <span>Kỹ năng cần bổ sung theo JD ({roadmap.missingSkills?.length || 0})</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {(roadmap.missingSkills || []).length > 0 ? (
                roadmap.missingSkills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500">Không thiếu kỹ năng trọng yếu nào.</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Phased Roadmap Timeline */}
      <div className="space-y-5">
        <div className="flex items-center gap-2.5">
          <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h2 className="text-xl font-black text-slate-900 dark:text-white">
            Kế hoạch hành động theo từng giai đoạn
          </h2>
        </div>

        <div className="space-y-5">
          {(roadmap.phases || []).map((phase, idx) => {
            const priorityClass =
              PRIORITY_BADGES[phase.priority?.toUpperCase()] || PRIORITY_BADGES.MEDIUM;

            return (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-blue-600 text-white font-black text-sm flex items-center justify-center shrink-0">
                      {phase.stepOrder || idx + 1}
                    </span>
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                        {phase.phaseTitle}
                      </h3>
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {phase.durationLabel}
                      </p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${priorityClass}`}>
                    Ưu tiên: {phase.priority || 'MEDIUM'}
                  </span>
                </div>

                {phase.goal && (
                  <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">
                    <span className="font-bold text-slate-900 dark:text-white">Mục tiêu: </span>
                    {phase.goal}
                  </p>
                )}

                {phase.focusSkills && phase.focusSkills.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {phase.focusSkills.map((skill, sIdx) => (
                      <span
                        key={sIdx}
                        className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}

                {phase.actionItems && phase.actionItems.length > 0 && (
                  <ul className="space-y-2 pt-1">
                    {phase.actionItems.map((item, aIdx) => (
                      <li
                        key={aIdx}
                        className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                      >
                        <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {phase.resources && phase.resources.length > 0 && (
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Tài nguyên luyện tập trên devReady
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      {phase.resources.map((res, rIdx) => (
                        <button
                          key={rIdx}
                          type="button"
                          onClick={() => navigate(res.actionPath || '/dashboard')}
                          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/50 border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 text-xs font-bold text-slate-800 dark:text-slate-200 transition cursor-pointer"
                        >
                          {RESOURCE_ICON(res.type)}
                          <span>{res.title}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
