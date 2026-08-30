import React, { useState, useEffect, useRef } from 'react';
import { CvAnalysisResult } from '@/services/resumeService';
import { Sparkles, AlertTriangle, Lightbulb, Plus, Zap, RefreshCw, Target, TrendingUp } from 'lucide-react';
import { ResumeBeforeAfterComparison } from './ResumeBeforeAfterComparison';

interface Props {
  analysis: CvAnalysisResult | null;
  initialScore?: number;
  initialMissingSkillsCount?: number;
  onAddSkill: (skill: string) => void;
  onApplyBulletRewrite: (rewriteText: string) => void;
  onReEvaluate: () => void;
  isReEvaluating: boolean;
}

export const ResumeAiCopilotPanel: React.FC<Props> = ({
  analysis,
  initialScore = 75,
  initialMissingSkillsCount = 0,
  onAddSkill,
  onApplyBulletRewrite,
  onReEvaluate,
  isReEvaluating,
}) => {
  const overallScore = analysis?.overallScore ? Math.round(analysis.overallScore) : 75;
  const matchLevel = analysis?.matchLevel || (overallScore >= 80 ? 'HIGH' : overallScore >= 60 ? 'MEDIUM' : 'LOW');

  const [scoreDelta, setScoreDelta] = useState<number | null>(null);
  const prevScoreRef = useRef<number>(overallScore);

  useEffect(() => {
    if (prevScoreRef.current !== overallScore) {
      const diff = overallScore - prevScoreRef.current;
      if (diff !== 0) {
        setScoreDelta(diff);
        const timer = setTimeout(() => setScoreDelta(null), 6000);
        return () => clearTimeout(timer);
      }
      prevScoreRef.current = overallScore;
    }
  }, [overallScore]);

  const missingSkills = analysis?.missingSkills || [];
  const bulletRewrites = analysis?.bulletPointRewrites || [];
  const weaknesses = analysis?.weaknesses || [];
  const suggestions = analysis?.suggestions || [];

  return (
    <div className="h-full flex flex-col justify-between space-y-6">
      <div className="space-y-6">
        {/* 1. Header & Live ATS Score Card */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white shadow-xl space-y-4 border border-indigo-500/20 relative overflow-hidden">
          {scoreDelta && scoreDelta > 0 && (
            <div className="absolute top-2 right-2 px-3 py-1 rounded-xl bg-emerald-500/90 text-slate-950 font-black text-xs shadow-lg flex items-center gap-1 animate-bounce">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+{scoreDelta} điểm!</span>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              <span className="text-xs font-bold text-indigo-200 uppercase tracking-wider">Devie AI Copilot</span>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                matchLevel === 'HIGH'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : matchLevel === 'MEDIUM'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
              }`}
            >
              {matchLevel === 'HIGH' ? 'ĐẠT CHUẨN ATS' : matchLevel === 'MEDIUM' ? 'TIỀM NĂNG' : 'CẦN NÂNG CẤP'}
            </span>
          </div>

          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs text-slate-300 font-medium">Điểm tương thích hiện tại</p>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-4xl font-black tracking-tight text-white transition-all duration-500">
                  {overallScore}
                </span>
                <span className="text-sm font-bold text-slate-400">/ 100</span>
              </div>
            </div>

            {/* Quick 4 Metrics Mini Grid */}
            <div className="grid grid-cols-2 gap-1.5 text-right text-[11px]">
              <div className="px-2 py-1 rounded-lg bg-white/5 border border-white/10">
                <span className="text-slate-400">Định dạng: </span>
                <span className="font-bold text-white">{Math.round(analysis?.formatScore || 85)}%</span>
              </div>
              <div className="px-2 py-1 rounded-lg bg-white/5 border border-white/10">
                <span className="text-slate-400">Kỹ năng: </span>
                <span className="font-bold text-amber-300">{Math.round(analysis?.skillsScore || 70)}%</span>
              </div>
              <div className="px-2 py-1 rounded-lg bg-white/5 border border-white/10">
                <span className="text-slate-400">Dự án: </span>
                <span className="font-bold text-blue-300">{Math.round(analysis?.experienceScore || 75)}%</span>
              </div>
              <div className="px-2 py-1 rounded-lg bg-white/5 border border-white/10">
                <span className="text-slate-400">Tác động: </span>
                <span className="font-bold text-emerald-300">{Math.round(analysis?.impactScore || 65)}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* 1.5. Before vs After Comparison Card (if score differs from initial) */}
        {overallScore !== initialScore && (
          <ResumeBeforeAfterComparison
            initialScore={initialScore}
            currentScore={overallScore}
            initialMissingCount={initialMissingSkillsCount}
            currentMissingCount={missingSkills.length}
            skillsAddedCount={Math.max(0, initialMissingSkillsCount - missingSkills.length)}
          />
        )}

        {/* 2. Google XYZ Rewrites (1-Click Apply) */}
        {bulletRewrites.length > 0 && (
          <div className="p-4.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/60 space-y-3 shadow-xs">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <h4 className="text-xs font-bold text-amber-900 dark:text-amber-200 uppercase tracking-wider">
                Gợi ý câu viết lại Google XYZ (1-Click)
              </h4>
            </div>

            <div className="space-y-2.5">
              {bulletRewrites.map((rewrite, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-amber-200/60 dark:border-slate-800 space-y-2 text-xs"
                >
                  <p className="text-slate-700 dark:text-slate-200 leading-relaxed italic">
                    &ldquo;{rewrite}&rdquo;
                  </p>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => onApplyBulletRewrite(rewrite)}
                      className="px-3 py-1.5 rounded-lg font-bold text-xs bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Áp dụng vào Dự án 1</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Missing Skills Quick Add */}
        {missingSkills.length > 0 && (
          <div className="p-4.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Kỹ Năng Cốt Lõi Còn Thiếu
                </h4>
              </div>
              <span className="text-[11px] text-slate-400">{missingSkills.length} kỹ năng</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {missingSkills.map((skill, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onAddSkill(skill)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 transition-all cursor-pointer group"
                  title="Nhấp để thêm kỹ năng này vào CV"
                >
                  <Plus className="w-3.5 h-3.5 group-hover:rotate-90 transition-transform" />
                  <span>{skill}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 4. Actionable Suggestions & Weaknesses */}
        {weaknesses.length > 0 && (
          <div className="p-4.5 rounded-2xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/40 space-y-2 shadow-xs">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              <h4 className="text-xs font-bold text-rose-900 dark:text-rose-200 uppercase tracking-wider">
                Điểm Cần Khắc Phục Ngay
              </h4>
            </div>
            <ul className="space-y-1.5 text-xs text-rose-800 dark:text-rose-300">
              {weaknesses.map((w, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-rose-500 font-bold">•</span>
                  <span className="leading-relaxed">{w}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {suggestions.length > 0 && (
          <div className="p-4.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5 shadow-xs">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-brand-600 dark:text-brand-400" />
              <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Lộ Trình Cải Thiện CV
              </h4>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              {suggestions.map((sug, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-brand-500 font-bold">•</span>
                  <span className="leading-relaxed">{sug}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* 5. Sticky Bottom CTA Re-evaluate Button */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
        <button
          type="button"
          disabled={isReEvaluating}
          onClick={onReEvaluate}
          className="w-full py-3.5 px-6 rounded-2xl font-black text-sm bg-gradient-to-r from-brand-600 via-indigo-600 to-amber-500 hover:opacity-95 text-white shadow-xl shadow-brand-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {isReEvaluating ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>AI Đang Chấm Điểm Lại...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Chấm Điểm Lại Với AI Ngay 🚀</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
