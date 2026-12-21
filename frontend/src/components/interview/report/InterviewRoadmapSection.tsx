import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Loader2,
  AlertTriangle,
  RotateCcw,
  Clock,
  CheckCircle2,
  Layers,
  HelpCircle,
  Bot,
  FileEdit,
  ArrowRight,
} from 'lucide-react';
import { interviewService, InterviewRoadmapResponse } from '@/services/interviewService';

interface InterviewRoadmapSectionProps {
  sessionId?: string;
}

const PRIORITY_BADGES: Record<string, string> = {
  HIGH: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  MEDIUM: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  LOW: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
};

const resourceIcon = (type: string) => {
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

export const InterviewRoadmapSection: React.FC<InterviewRoadmapSectionProps> = ({ sessionId }) => {
  const navigate = useNavigate();
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [roadmap, setRoadmap] = useState<InterviewRoadmapResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  if (!sessionId) return null;

  const fetchRoadmap = async () => {
    if (isLoading) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await interviewService.generateInterviewRoadmap(sessionId);
      setRoadmap(data);
    } catch (err: any) {
      const message =
        (err?.success === false && err?.message) ||
        err?.response?.data?.message ||
        err?.message ||
        'Dịch vụ AI tạm thời không khả dụng, vui lòng thử lại sau ít phút.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggle = () => {
    const next = !isExpanded;
    setIsExpanded(next);
    if (next && !roadmap && !isLoading) {
      fetchRoadmap();
    }
  };

  return (
    <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-200 overflow-hidden">
      {/* Collapsible Header */}
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isExpanded}
        className="w-full flex items-center justify-between gap-3 px-5 py-4 sm:px-6 sm:py-5 text-left cursor-pointer bg-white hover:bg-slate-50/70 dark:bg-slate-900 dark:hover:bg-slate-800/60 transition-colors"
      >
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          Gợi ý lộ trình cải thiện
        </h2>

        <span className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
          <ChevronDown
            className={`w-4 h-4 text-slate-600 dark:text-slate-300 transition-transform duration-200 ${
              isExpanded ? 'rotate-180' : ''
            }`}
          />
        </span>
      </button>

      {/* Expandable Body */}
      {isExpanded && (
        <div className="p-4 sm:p-6 border-t border-slate-100 dark:border-slate-800 space-y-5 animate-fadeIn">
          {isLoading && (
            <div className="py-10 flex justify-center">
              <Loader2 className="w-7 h-7 text-blue-600 animate-spin" />
            </div>
          )}

          {!isLoading && error && (
            <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-start gap-2.5 text-sm text-red-700 dark:text-red-300">
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={fetchRoadmap}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-red-200 dark:border-red-800 text-xs font-bold text-red-700 dark:text-red-300 hover:bg-red-100/60 dark:hover:bg-red-900/40 transition cursor-pointer shrink-0 w-fit"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Thử lại với AI</span>
              </button>
            </div>
          )}

          {!isLoading && !error && roadmap && (
            <div className="space-y-5">
              {/* Top Meta & Summary */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200">
                  <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  Thời gian dự kiến: {roadmap.estimatedWeeks} tuần
                </span>
                {roadmap.prioritySkills?.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/60 text-xs font-semibold"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              <div className="p-4 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {roadmap.summary}
              </div>

              {/* Phases */}
              <div className="space-y-4">
                {roadmap.phases.map((phase, idx) => {
                  const priorityClass =
                    PRIORITY_BADGES[phase.priority?.toUpperCase()] || PRIORITY_BADGES.MEDIUM;

                  return (
                    <div
                      key={idx}
                      className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/70 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <span className="w-7 h-7 rounded-full bg-blue-600 text-white font-black text-xs flex items-center justify-center shrink-0">
                            {phase.stepOrder || idx + 1}
                          </span>
                          <div>
                            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                              {phase.phaseTitle}
                            </h3>
                            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                              {phase.durationLabel}
                            </p>
                          </div>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${priorityClass}`}>
                          Ưu tiên: {phase.priority || 'MEDIUM'}
                        </span>
                      </div>

                      {phase.goal && (
                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                          <span className="font-bold text-slate-900 dark:text-white">Mục tiêu: </span>
                          {phase.goal}
                        </p>
                      )}

                      {phase.actionItems && phase.actionItems.length > 0 && (
                        <ul className="space-y-1.5">
                          {phase.actionItems.map((item, aIdx) => (
                            <li
                              key={aIdx}
                              className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300"
                            >
                              <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {phase.resources && phase.resources.length > 0 && (
                        <div className="pt-2 flex flex-wrap gap-2">
                          {phase.resources.map((res, rIdx) => (
                            <button
                              key={rIdx}
                              type="button"
                              onClick={() => navigate(res.actionPath || '/dashboard')}
                              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-950/50 border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 text-xs font-bold text-slate-800 dark:text-slate-200 transition cursor-pointer"
                            >
                              {resourceIcon(res.type)}
                              <span>{res.title}</span>
                              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
