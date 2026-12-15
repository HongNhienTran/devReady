import React, { useState, useEffect, useRef, useMemo } from 'react';
import { CvAnalysisResult, resumeService } from '@/services/resumeService';
import { CvStructuredContentDto } from '@/types/resumeEditor';
import { Briefcase, FolderGit2, Sparkles, Check, Plus, RefreshCw, TrendingUp, X, Loader2 } from 'lucide-react';
import { ResumeBeforeAfterComparison } from './ResumeBeforeAfterComparison';

interface Props {
  analysis: CvAnalysisResult | null;
  structuredData?: CvStructuredContentDto;
  initialScore?: number;
  initialMissingSkillsCount?: number;
  onAddSkill?: (skill: string) => void;
  onApplyBulletRewrite?: (rewriteText: string, targetSection?: 'experience' | 'project') => void;
  onReplaceBullet?: (
    beforeText: string,
    afterText: string,
    targetSection?: 'experience' | 'project',
    targetItemIndex?: number,
    targetBulletIndex?: number
  ) => boolean | void;
  onAddBullet?: (afterText: string, targetSection: 'experience' | 'project', targetItemIndex?: number) => void;
  onReEvaluate: () => void;
  isReEvaluating: boolean;
}

export const ResumeAiCopilotPanel: React.FC<Props> = ({
  analysis,
  structuredData,
  initialScore = 75,
  initialMissingSkillsCount = 0,
  onApplyBulletRewrite,
  onReplaceBullet,
  onAddBullet,
  onReEvaluate,
  isReEvaluating,
}) => {
  const overallScore = analysis?.overallScore ? Math.round(analysis.overallScore) : 0;
  const matchLevel = analysis?.matchLevel || (overallScore >= 85 ? 'HIGH' : overallScore >= 70 ? 'MEDIUM' : 'LOW');

  const [scoreDelta, setScoreDelta] = useState<number | null>(null);
  const prevScoreRef = useRef<number>(overallScore);

  const [appliedStatus, setAppliedStatus] = useState<Record<number, 'replaced' | 'added'>>({});
  const [dismissedIndices, setDismissedIndices] = useState<Set<number>>(new Set());
  const [sectionOverrides, setSectionOverrides] = useState<Record<number, 'experience' | 'project'>>({});
  const [customBulletInput, setCustomBulletInput] = useState<string>('');
  const [customBulletResult, setCustomBulletResult] = useState<{ optimizedText: string; explanation: string } | null>(null);
  const [isOptimizingBullet, setIsOptimizingBullet] = useState<boolean>(false);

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

  // Parse raw string "Before: '...' -> After (Google XYZ): '...'"
  const parseRewrite = (raw: string) => {
    let text = raw.trim();
    if ((text.startsWith('“') && text.endsWith('”')) || (text.startsWith('"') && text.endsWith('"'))) {
      text = text.slice(1, -1).trim();
    }
    text = text.replace(/^•\s*/, '').trim();

    const splitMatch = text.match(/Before\s*:\s*['"“]?([\s\S]*?)['"”]?\s*(?:->|–|—|=>)\s*After(?:\s*\([^)]*\))?\s*:\s*['"“]?([\s\S]*?)['"”]?$/i);
    if (splitMatch) {
      const before = splitMatch[1].trim().replace(/^['"“]+|['"”]+$/g, '');
      const after = splitMatch[2].trim().replace(/^['"“]+|['"”]+$/g, '');
      return { beforeText: before, afterText: after };
    }

    const afterMatch = text.match(/(?:After\s*(?:\(Google XYZ\))?|Viết lại|Sau|hãy viết|write):\s*['"“]?([\s\S]*?)['"”]?$/i);
    if (afterMatch) {
      const after = afterMatch[1].trim().replace(/^['"“]+|['"”]+$/g, '');
      const beforePart = text
        .substring(0, afterMatch.index || 0)
        .replace(/Before\s*:\s*/i, '')
        .replace(/(?:->|–|—|:)\s*$/g, '')
        .trim()
        .replace(/^['"“]+|['"”]+$/g, '');
      return { beforeText: beforePart, afterText: after };
    }

    return { beforeText: '', afterText: text };
  };

  const cleanText = (str: string) =>
    str
      .toLowerCase()
      .replace(/[^a-z0-9\sàáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  // Kiểm tra xem câu gợi ý này đã có sẵn trong nội dung CV chưa
  const isAlreadyInCv = (afterText: string) => {
    if (!afterText || !structuredData) return false;
    const cleanTarget = cleanText(afterText);
    if (!cleanTarget || cleanTarget.length < 10) return false;

    for (const exp of structuredData.experience || []) {
      for (const desc of exp.descriptions || []) {
        const cDesc = cleanText(desc);
        if (cDesc && (cDesc === cleanTarget || cDesc.includes(cleanTarget) || cleanTarget.includes(cDesc))) {
          return true;
        }
      }
    }

    for (const proj of structuredData.projects || []) {
      for (const bp of proj.bulletPoints || []) {
        const cBp = cleanText(bp);
        if (cBp && (cBp === cleanTarget || cBp.includes(cleanTarget) || cleanTarget.includes(cBp))) {
          return true;
        }
      }
    }

    return false;
  };

  // Xác định vị trí của câu Before trong structuredData
  const locateBulletInCv = (beforeText: string) => {
    if (!structuredData) return null;

    const cleanBefore = cleanText(beforeText);

    // 1. Tìm trong Experience
    const experiences = structuredData.experience || [];
    for (let eIdx = 0; eIdx < experiences.length; eIdx++) {
      const exp = experiences[eIdx];
      const descs = exp.descriptions || [];
      for (let dIdx = 0; dIdx < descs.length; dIdx++) {
        const cleanDesc = cleanText(descs[dIdx]);
        if (cleanDesc && cleanBefore && (cleanDesc.includes(cleanBefore) || cleanBefore.includes(cleanDesc))) {
          return {
            section: 'experience' as const,
            itemIndex: eIdx,
            bulletIndex: dIdx,
            itemName: exp.company || exp.position || `Kinh nghiệm #${eIdx + 1}`,
          };
        }
      }
    }

    // 2. Tìm trong Projects
    const projects = structuredData.projects || [];
    for (let pIdx = 0; pIdx < projects.length; pIdx++) {
      const proj = projects[pIdx];
      const bullets = proj.bulletPoints || [];
      for (let bIdx = 0; bIdx < bullets.length; bIdx++) {
        const cleanBp = cleanText(bullets[bIdx]);
        if (cleanBp && cleanBefore && (cleanBp.includes(cleanBefore) || cleanBefore.includes(cleanBp))) {
          return {
            section: 'project' as const,
            itemIndex: pIdx,
            bulletIndex: bIdx,
            itemName: proj.name || `Dự án #${pIdx + 1}`,
          };
        }
      }
    }

    // 3. So khớp từ khóa gần đúng
    let bestMatch: {
      section: 'experience' | 'project';
      itemIndex: number;
      bulletIndex: number;
      itemName: string;
      score: number;
    } | null = null;

    if (cleanBefore) {
      const wordsBefore = new Set(cleanBefore.split(' ').filter((w) => w.length > 2));

      for (let eIdx = 0; eIdx < experiences.length; eIdx++) {
        const exp = experiences[eIdx];
        const descs = exp.descriptions || [];
        for (let dIdx = 0; dIdx < descs.length; dIdx++) {
          const words = cleanText(descs[dIdx]).split(' ').filter((w) => w.length > 2);
          let match = 0;
          for (let w = 0; w < words.length; w++) {
            if (wordsBefore.has(words[w])) match++;
          }
          const score = words.length > 0 ? match / words.length : 0;
          if (score > 0.3 && (!bestMatch || score > bestMatch.score)) {
            bestMatch = {
              section: 'experience',
              itemIndex: eIdx,
              bulletIndex: dIdx,
              itemName: exp.company || exp.position || `Kinh nghiệm #${eIdx + 1}`,
              score,
            };
          }
        }
      }

      for (let pIdx = 0; pIdx < projects.length; pIdx++) {
        const proj = projects[pIdx];
        const bullets = proj.bulletPoints || [];
        for (let bIdx = 0; bIdx < bullets.length; bIdx++) {
          const words = cleanText(bullets[bIdx]).split(' ').filter((w) => w.length > 2);
          let match = 0;
          for (let w = 0; w < words.length; w++) {
            if (wordsBefore.has(words[w])) match++;
          }
          const score = words.length > 0 ? match / words.length : 0;
          if (score > 0.3 && (!bestMatch || score > bestMatch.score)) {
            bestMatch = {
              section: 'project',
              itemIndex: pIdx,
              bulletIndex: bIdx,
              itemName: proj.name || `Dự án #${pIdx + 1}`,
              score,
            };
          }
        }
      }
    }

    if (bestMatch !== null) {
      const match: {
        section: 'experience' | 'project';
        itemIndex: number;
        bulletIndex: number;
        itemName: string;
      } = bestMatch;
      return {
        section: match.section,
        itemIndex: match.itemIndex,
        bulletIndex: match.bulletIndex,
        itemName: match.itemName,
      };
    }

    // 4. Đoán theo nội dung câu hoặc data sẵn có
    const isProj = /project|dự án|app|website|frontend|clone|repo|github|figma/i.test(beforeText);
    if (isProj && projects.length > 0) {
      return {
        section: 'project' as const,
        itemIndex: 0,
        bulletIndex: 0,
        itemName: projects[0]?.name || 'Dự án thực tế',
      };
    }

    if (experiences.length > 0) {
      return {
        section: 'experience' as const,
        itemIndex: 0,
        bulletIndex: 0,
        itemName: experiences[0]?.company || experiences[0]?.position || 'Kinh nghiệm làm việc',
      };
    }

    if (projects.length > 0) {
      return {
        section: 'project' as const,
        itemIndex: 0,
        bulletIndex: 0,
        itemName: projects[0]?.name || 'Dự án thực tế',
      };
    }

    return {
      section: 'experience' as const,
      itemIndex: 0,
      bulletIndex: 0,
      itemName: 'Kinh nghiệm làm việc',
    };
  };

  const remainingBulletRewrites = useMemo(() => {
    return bulletRewrites
      .map((rewrite, idx) => ({
        raw: rewrite,
        idx,
        ...parseRewrite(rewrite),
      }))
      .filter((item) => {
        if (dismissedIndices.has(item.idx) || appliedStatus[item.idx]) return false;
        if (item.afterText && isAlreadyInCv(item.afterText)) return false;
        return true;
      });
  }, [bulletRewrites, dismissedIndices, appliedStatus, structuredData]);

  const handleExecuteReplace = (
    beforeText: string,
    afterText: string,
    section: 'experience' | 'project',
    itemIndex?: number,
    bulletIndex?: number,
    idx?: number
  ) => {
    if (onReplaceBullet) {
      onReplaceBullet(beforeText, afterText, section, itemIndex, bulletIndex);
    } else if (onApplyBulletRewrite) {
      onApplyBulletRewrite(afterText, section);
    }
    if (idx !== undefined) {
      setDismissedIndices((prev) => new Set(prev).add(idx));
      setAppliedStatus((prev) => ({ ...prev, [idx]: 'replaced' }));
    }
  };

  const handleExecuteAdd = (
    afterText: string,
    section: 'experience' | 'project',
    itemIndex?: number,
    idx?: number
  ) => {
    if (onAddBullet) {
      onAddBullet(afterText, section, itemIndex);
    } else if (onApplyBulletRewrite) {
      onApplyBulletRewrite(afterText, section);
    }
    if (idx !== undefined) {
      setDismissedIndices((prev) => new Set(prev).add(idx));
      setAppliedStatus((prev) => ({ ...prev, [idx]: 'added' }));
    }
  };

  const handleDismissRewrite = (idx: number) => {
    setDismissedIndices((prev) => new Set(prev).add(idx));
  };

  return (
    <div className="h-full flex flex-col justify-between space-y-6">
      <div className="space-y-5">
        {/* 1. Header & Live ATS Score Card */}
        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 space-y-3.5 relative overflow-hidden shadow-2xs">
          {scoreDelta && scoreDelta > 0 && (
            <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold text-xs flex items-center gap-1 border border-emerald-200 dark:border-emerald-800">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+{scoreDelta} điểm</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <span className="text-sm sm:text-base font-black text-slate-900 dark:text-white tracking-tight">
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
                <span className="font-semibold text-blue-600 dark:text-blue-400">
                  {analysis?.skillsScore !== null && analysis?.skillsScore !== undefined
                    ? `${Math.round(analysis.skillsScore)}%`
                    : 'N/A'}
                </span>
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

        {/* 1.5. Before vs After Comparison Card */}
        {overallScore !== initialScore && (
          <ResumeBeforeAfterComparison
            initialScore={initialScore}
            currentScore={overallScore}
            initialMissingCount={initialMissingSkillsCount}
            currentMissingCount={missingSkills.length}
            skillsAddedCount={Math.max(0, initialMissingSkillsCount - missingSkills.length)}
          />
        )}

        {/* 2. Google XYZ Rewrites với chỉ rõ vị trí và chức năng Thay thế / Thêm */}
        {bulletRewrites.length > 0 && (
          <div className="p-4.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-3.5 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm sm:text-base font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2 flex-wrap">
                  <span>Gợi ý tối ưu theo Google XYZ</span>
                  {remainingBulletRewrites.length > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                      {remainingBulletRewrites.length}
                    </span>
                  )}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  Chọn &quot;Thay thế câu này&quot; để áp dụng trực tiếp vào CV. Gợi ý sẽ tự động ẩn sau khi sửa.
                </p>
              </div>
            </div>

            {remainingBulletRewrites.length === 0 ? (
              <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/60 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Check className="w-4 h-4 stroke-[2.5]" />
                </div>
                <div>
                  <p className="text-xs font-bold text-emerald-800 dark:text-emerald-200">
                    Đã hoàn thành áp dụng các gợi ý!
                  </p>
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-300">
                    Tất cả các câu đề xuất đã được đưa vào CV. Hãy nhấn &quot;Chấm điểm lại CV&quot; ở bên dưới để cập nhật điểm đánh giá mới nhất.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {remainingBulletRewrites.map((item) => {
                  const { idx, beforeText, afterText } = item;
                  const loc = locateBulletInCv(beforeText);

                  // Section xác định: ưu tiên ghi đè của user (nếu có click đổi), nếu không thì theo vị trí tìm thấy
                  const currentSection: 'experience' | 'project' =
                    sectionOverrides[idx] || loc?.section || 'experience';

                  return (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-2.5 text-xs shadow-2xs relative group transition-all"
                    >
                      {/* Nút Bỏ qua (X) ở góc phải trên */}
                      <button
                        type="button"
                        onClick={() => handleDismissRewrite(idx)}
                        className="absolute top-3 right-3 p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition cursor-pointer"
                        title="Bỏ qua gợi ý này"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>

                      {/* Header: Chỉ rõ sửa tại đâu & Nút đổi nếu muốn */}
                      <div className="flex items-center justify-between gap-2 flex-wrap pr-6">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {currentSection === 'experience' ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                              <Briefcase className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                              <span>Sửa tại: Kinh nghiệm {loc?.itemName ? `(${loc.itemName})` : 'làm việc'}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                              <FolderGit2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                              <span>Sửa tại: Dự án {loc?.itemName ? `(${loc.itemName})` : 'thực tế'}</span>
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              setSectionOverrides((prev) => ({
                                ...prev,
                                [idx]: currentSection === 'experience' ? 'project' : 'experience',
                              }))
                            }
                            className="text-[10px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 underline cursor-pointer"
                            title="Chuyển mục áp dụng câu này"
                          >
                            Đổi sang {currentSection === 'experience' ? 'Dự án' : 'Kinh nghiệm'}
                          </button>
                        </div>
                      </div>

                      {/* Nội dung chi tiết Before & After */}
                      <div className="space-y-2">
                        {beforeText && (
                          <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 space-y-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                              Câu gốc trong CV:
                            </span>
                            <p className="text-slate-700 dark:text-slate-300 font-medium italic leading-relaxed text-xs sm:text-[13px]">
                              &ldquo;{beforeText}&rdquo;
                            </p>
                          </div>
                        )}

                        <div className="p-2.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/50 border border-emerald-200/90 dark:border-emerald-800/80 space-y-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-emerald-600" />
                            Mẫu câu gợi ý (Google XYZ):
                          </span>
                          <p className="text-slate-900 dark:text-slate-50 font-bold leading-relaxed text-xs sm:text-[13px]">
                            &ldquo;{afterText}&rdquo;
                          </p>
                        </div>
                      </div>

                      {/* Thanh hành động: Thay thế & Thêm */}
                      <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                        <button
                          type="button"
                          onClick={() =>
                            handleExecuteReplace(
                              beforeText,
                              afterText,
                              currentSection,
                              loc?.itemIndex,
                              loc?.bulletIndex,
                              idx
                            )
                          }
                          className="px-3 py-1.5 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                          title={`Thay thế câu gốc bằng mẫu câu gợi ý mới trong ${
                            currentSection === 'experience' ? 'Kinh nghiệm' : 'Dự án'
                          }`}
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Thay thế câu này</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleExecuteAdd(afterText, currentSection, loc?.itemIndex, idx)}
                          className="px-2.5 py-1.5 rounded-xl font-semibold text-xs bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition flex items-center gap-1 cursor-pointer"
                          title={`Thêm câu gợi ý này thành một dòng mới vào ${
                            currentSection === 'experience' ? 'Kinh nghiệm' : 'Dự án'
                          }`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Thêm câu này</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 4.5. AI Tối ưu Bullet Point tùy chỉnh */}
      <div className="rounded-xl border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/50 dark:bg-indigo-950/20 p-3.5 space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-800 dark:text-indigo-300 uppercase tracking-wide">
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Tối ưu Bullet Point theo JD</span>
        </div>
        <textarea
          rows={2}
          value={customBulletInput}
          onChange={(e) => setCustomBulletInput(e.target.value)}
          placeholder="Dán 1 dòng mô tả kinh nghiệm/dự án bạn muốn AI viết lại chuẩn ATS..."
          className="w-full rounded-lg border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
        />
        <div className="flex justify-end">
          <button
            type="button"
            disabled={isOptimizingBullet || !customBulletInput.trim()}
            onClick={async () => {
              setIsOptimizingBullet(true);
              try {
                const res = await resumeService.optimizeBullet({
                  bulletText: customBulletInput.trim(),
                  targetPosition: analysis?.targetPosition,
                  jobDescription: analysis?.jobDescription,
                });
                if (res?.data) setCustomBulletResult(res.data);
              } catch {
                // ignore
              } finally {
                setIsOptimizingBullet(false);
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition disabled:opacity-50"
          >
            {isOptimizingBullet ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            Tối ưu ngay
          </button>
        </div>

        {customBulletResult && (
          <div className="rounded-lg bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800 p-3 space-y-2 text-xs">
            <p className="font-semibold text-slate-900 dark:text-white leading-relaxed">
              {customBulletResult.optimizedText}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {customBulletResult.explanation}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {onAddBullet && (
                <>
                  <button
                    type="button"
                    onClick={() => onAddBullet(customBulletResult.optimizedText, 'experience')}
                    className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px]"
                  >
                    + Thêm vào Kinh nghiệm
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddBullet(customBulletResult.optimizedText, 'project')}
                    className="px-2.5 py-1 rounded-md bg-sky-600 hover:bg-sky-700 text-white font-bold text-[11px]"
                  >
                    + Thêm vào Dự án
                  </button>
                </>
              )}
            </div>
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
