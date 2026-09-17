import React, { useState, useEffect, useRef } from 'react';
import { CvAnalysisResult } from '@/services/resumeService';
import { Plus, RefreshCw, TrendingUp } from 'lucide-react';
import { ResumeBeforeAfterComparison } from './ResumeBeforeAfterComparison';

interface Props {
  analysis: CvAnalysisResult | null;
  initialScore?: number;
  initialMissingSkillsCount?: number;
  onAddSkill: (skill: string) => void;
  onApplyBulletRewrite: (rewriteText: string, targetSection?: 'experience' | 'project') => void;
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
      <div className="space-y-5">
        {/* 1. Header & Live ATS Score Card (Sạch sẽ, thanh lịch, chuẩn SaaS) */}
        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 space-y-3.5 relative overflow-hidden shadow-2xs">
          {scoreDelta && scoreDelta > 0 && (
            <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold text-xs flex items-center gap-1 border border-emerald-200 dark:border-emerald-800">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+{scoreDelta} điểm</span>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
              Độ tương thích ATS
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                matchLevel === 'HIGH'
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                  : matchLevel === 'MEDIUM'
                  ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                  : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
              }`}
            >
              {matchLevel === 'HIGH' ? 'Đạt Chuẩn ATS' : matchLevel === 'MEDIUM' ? 'Tiềm Năng' : 'Cần Cải Thiện'}
            </span>
          </div>

          <div className="flex items-end justify-between pt-1">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Điểm tương thích hiện tại</p>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-3xl sm:text-4xl font-black tracking-tight text-blue-600 dark:text-blue-400">
                  {overallScore}
                </span>
                <span className="text-sm font-semibold text-slate-400">/ 100</span>
              </div>
            </div>

            {/* Quick 4 Metrics Mini Grid */}
            <div className="grid grid-cols-2 gap-1.5 text-right text-[11px]">
              <div className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-700/60">
                <span className="text-slate-500 dark:text-slate-400">Định dạng: </span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{Math.round(analysis?.formatScore || 85)}%</span>
              </div>
              <div className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-700/60">
                <span className="text-slate-500 dark:text-slate-400">Kỹ năng: </span>
                <span className="font-semibold text-blue-600 dark:text-blue-400">{Math.round(analysis?.skillsScore || 70)}%</span>
              </div>
              <div className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-700/60">
                <span className="text-slate-500 dark:text-slate-400">Dự án: </span>
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">{Math.round(analysis?.experienceScore || 75)}%</span>
              </div>
              <div className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-700/60">
                <span className="text-slate-500 dark:text-slate-400">Tác động: </span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">{Math.round(analysis?.impactScore || 65)}%</span>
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

        {/* 2. Google XYZ Rewrites (Cleaned design) */}
        {bulletRewrites.length > 0 && (
          <div className="p-4.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-3 shadow-xs">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wide">
              Bạn có thể tối ưu hóa mô tả theo công thức Google XYZ
            </h4>

            <div className="space-y-2.5">
              {bulletRewrites.map((rewrite, idx) => {
                const clean = rewrite.replace(/^•\s*/, '').replace(/\[Google XYZ[^\]]*\]:\s*/i, '').trim();
                const match = clean.match(/(?:After\s*(?:\(Google XYZ\))?|Viết lại|Sau|hãy viết|write):\s*["'“](.*?)["'”]?$/i);
                const afterText = match ? match[1].trim() : clean;

                return (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-2 text-xs"
                  >
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed italic">
                      &ldquo;{rewrite}&rdquo;
                    </p>
                    <div className="flex items-center justify-end gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => onApplyBulletRewrite(afterText, 'experience')}
                        className="px-2.5 py-1 rounded-lg font-semibold text-[11px] bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 transition flex items-center gap-1 cursor-pointer"
                        title="Thêm câu này vào Kinh nghiệm làm việc"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Vào Kinh nghiệm</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onApplyBulletRewrite(afterText, 'project')}
                        className="px-2.5 py-1 rounded-lg font-semibold text-[11px] bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 transition flex items-center gap-1 cursor-pointer"
                        title="Thêm câu này vào Dự án thực tế"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Vào Dự án</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. Missing Skills Quick Add */}
        {missingSkills.length > 0 && (
          <div className="p-4.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wide">
                Kỹ Năng Cốt Lõi Còn Thiếu
              </h4>
              <span className="text-[11px] text-slate-400">{missingSkills.length} kỹ năng</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {missingSkills.map((skill, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onAddSkill(skill)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-all cursor-pointer group"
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
          <div className="p-4.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2.5 shadow-xs">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wide">
              Điểm Cần Khắc Phục
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              {weaknesses.map((w, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-amber-500 font-bold">•</span>
                  <span className="leading-relaxed">{w}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {suggestions.length > 0 && (
          <div className="p-4.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2.5 shadow-xs">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wide">
              Lộ Trình Cải Thiện CV
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              {suggestions.map((sug, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-blue-500 font-bold">•</span>
                  <span className="leading-relaxed">{sug}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* 5. Sticky Bottom Re-evaluate Button */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
        <button
          type="button"
          disabled={isReEvaluating}
          onClick={onReEvaluate}
          className="w-full py-3 px-5 rounded-xl font-semibold text-sm bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {isReEvaluating ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Đang chấm điểm lại CV...</span>
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4" />
              <span>Chấm điểm lại CV</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
