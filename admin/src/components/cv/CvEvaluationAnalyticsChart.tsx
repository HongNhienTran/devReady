import React from 'react';
import { Card } from '@/components/ui/Card';
import { AdminCvEvaluationItem } from '@/types';

interface CvEvaluationAnalyticsChartProps {
  evaluations: AdminCvEvaluationItem[];
}

function parseMissingSkillsList(raw?: string): string[] {
  if (!raw || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((s) => String(s).trim()).filter(Boolean);
    }
  } catch {
    // Fallback comma-separated string
  }
  return raw
    .split(/[,;\n]/)
    .map((s) => s.replace(/^["'\[\s-]+|["'\]\s]+$/g, '').trim())
    .filter(Boolean);
}

export const CvEvaluationAnalyticsChart: React.FC<CvEvaluationAnalyticsChartProps> = ({
  evaluations,
}) => {
  const scoreSpectrum = {
    topTier: 0,   // >= 80
    qualified: 0, // 65 - 79
    average: 0,   // 50 - 64
    poor: 0,      // < 50
  };

  const positionMap: Record<string, number> = {};
  const missingSkillMap: Record<string, number> = {};

  let totalTechMatch = 0;
  let countTechMatch = 0;

  const pillarSums = {
    format: { sum: 0, count: 0 },
    skills: { sum: 0, count: 0 },
    experience: { sum: 0, count: 0 },
    impact: { sum: 0, count: 0 },
  };

  evaluations.forEach((item) => {
    const s = item.score ?? 0;
    if (s >= 80) scoreSpectrum.topTier += 1;
    else if (s >= 65) scoreSpectrum.qualified += 1;
    else if (s >= 50) scoreSpectrum.average += 1;
    else scoreSpectrum.poor += 1;

    const pos = item.targetPosition || 'Chưa phân loại';
    positionMap[pos] = (positionMap[pos] || 0) + 1;

    if (item.techMatchPercentage !== undefined && item.techMatchPercentage !== null) {
      totalTechMatch += item.techMatchPercentage;
      countTechMatch += 1;
    }

    if (item.formatScore !== undefined && item.formatScore !== null) {
      pillarSums.format.sum += item.formatScore;
      pillarSums.format.count += 1;
    }
    if (item.skillsScore !== undefined && item.skillsScore !== null) {
      pillarSums.skills.sum += item.skillsScore;
      pillarSums.skills.count += 1;
    }
    if (item.experienceScore !== undefined && item.experienceScore !== null) {
      pillarSums.experience.sum += item.experienceScore;
      pillarSums.experience.count += 1;
    }
    if (item.impactScore !== undefined && item.impactScore !== null) {
      pillarSums.impact.sum += item.impactScore;
      pillarSums.impact.count += 1;
    }

    for (const skill of parseMissingSkillsList(item.missingSkills)) {
      const normalized = skill.replace(/\s*\(bắt buộc\)\s*/gi, '').trim();
      if (normalized) {
        missingSkillMap[normalized] = (missingSkillMap[normalized] || 0) + 1;
      }
    }
  });

  const total = evaluations.length || 1;
  const avgTechMatch = countTechMatch ? Math.round(totalTechMatch / countTechMatch) : 0;

  const sortedPositions = Object.entries(positionMap)
    .map(([name, count]) => ({
      name,
      count,
      percentage: Math.round((count / total) * 100),
    }))
    .sort((a, b) => b.count - a.count);

  const topMissingSkills = Object.entries(missingSkillMap)
    .map(([name, count]) => ({
      name,
      count,
      percentage: Math.round((count / total) * 100),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const pillarAverages = [
    {
      label: 'Định dạng (Format)',
      score: pillarSums.format.count ? Math.round(pillarSums.format.sum / pillarSums.format.count) : 0,
      color: 'bg-blue-600',
    },
    {
      label: 'Kỹ năng (Skills)',
      score: pillarSums.skills.count ? Math.round(pillarSums.skills.sum / pillarSums.skills.count) : 0,
      color: 'bg-emerald-600',
    },
    {
      label: 'Kinh nghiệm (Experience)',
      score: pillarSums.experience.count ? Math.round(pillarSums.experience.sum / pillarSums.experience.count) : 0,
      color: 'bg-indigo-600',
    },
    {
      label: 'Tác động (Impact)',
      score: pillarSums.impact.count ? Math.round(pillarSums.impact.sum / pillarSums.impact.count) : 0,
      color: 'bg-amber-500',
    },
  ];

  const colors = ['bg-blue-600', 'bg-emerald-600', 'bg-indigo-600', 'bg-slate-600', 'bg-amber-500'];

  return (
    <div className="space-y-4">
      {/* Row 1: Phổ điểm & Vị trí */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-6 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">
              Phổ điểm Đánh giá Hồ sơ ATS
            </h3>
            <span className="text-xs font-bold text-slate-500">
              {evaluations.length} lượt chấm
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-100 text-center">
              <p className="text-[11px] font-bold text-emerald-800">Xuất sắc</p>
              <p className="text-[11px] text-slate-500">&ge; 80 điểm</p>
              <p className="text-xl font-black text-emerald-700 mt-1 tabular-nums">
                {scoreSpectrum.topTier}
                <span className="text-xs font-normal text-slate-500 block">
                  ({Math.round((scoreSpectrum.topTier / total) * 100)}%)
                </span>
              </p>
            </div>

            <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100 text-center">
              <p className="text-[11px] font-bold text-blue-800">Đạt chuẩn</p>
              <p className="text-[11px] text-slate-500">65 - 79</p>
              <p className="text-xl font-black text-blue-700 mt-1 tabular-nums">
                {scoreSpectrum.qualified}
                <span className="text-xs font-normal text-slate-500 block">
                  ({Math.round((scoreSpectrum.qualified / total) * 100)}%)
                </span>
              </p>
            </div>

            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-100 text-center">
              <p className="text-[11px] font-bold text-amber-800">Trung bình</p>
              <p className="text-[11px] text-slate-500">50 - 64</p>
              <p className="text-xl font-black text-amber-700 mt-1 tabular-nums">
                {scoreSpectrum.average}
                <span className="text-xs font-normal text-slate-500 block">
                  ({Math.round((scoreSpectrum.average / total) * 100)}%)
                </span>
              </p>
            </div>

            <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-100 text-center">
              <p className="text-[11px] font-bold text-rose-800">Chưa đạt</p>
              <p className="text-[11px] text-slate-500">&lt; 50 điểm</p>
              <p className="text-xl font-black text-rose-700 mt-1 tabular-nums">
                {scoreSpectrum.poor}
                <span className="text-xs font-normal text-slate-500 block">
                  ({Math.round((scoreSpectrum.poor / total) * 100)}%)
                </span>
              </p>
            </div>
          </div>

          <div className="w-full bg-slate-100 h-2.5 rounded-full flex overflow-hidden">
            <div
              className="bg-emerald-500 h-full"
              style={{ width: `${(scoreSpectrum.topTier / total) * 100}%` }}
            />
            <div
              className="bg-blue-500 h-full"
              style={{ width: `${(scoreSpectrum.qualified / total) * 100}%` }}
            />
            <div
              className="bg-amber-500 h-full"
              style={{ width: `${(scoreSpectrum.average / total) * 100}%` }}
            />
            <div
              className="bg-rose-500 h-full"
              style={{ width: `${(scoreSpectrum.poor / total) * 100}%` }}
            />
          </div>
        </Card>

        <Card className="lg:col-span-6 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">
              Phân bố Hồ sơ theo Vị trí Mục tiêu
            </h3>
            <span className="text-xs font-bold text-emerald-700">
              Khớp Tech TB: {avgTechMatch}%
            </span>
          </div>

          <div className="space-y-3">
            {sortedPositions.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-4 text-center">Chưa có dữ liệu vị trí</p>
            ) : (
              sortedPositions.slice(0, 5).map((pos, idx) => (
                <div key={pos.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 truncate max-w-[260px]">
                      {pos.name}
                    </span>
                    <span className="font-bold text-slate-900 tabular-nums">
                      {pos.count} hồ sơ{' '}
                      <span className="text-slate-400 font-normal">({pos.percentage}%)</span>
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${colors[idx % colors.length]}`}
                      style={{ width: `${Math.max(pos.percentage, 4)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Row 2: Trung bình 4 trụ cột ATS & Top kỹ năng còn thiếu */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-6 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">
              Điểm Trung bình 4 Trụ cột ATS
            </h3>
          </div>

          <div className="space-y-3">
            {pillarAverages.map((pillar) => (
              <div key={pillar.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">{pillar.label}</span>
                  <span className="font-bold text-slate-900 tabular-nums">{pillar.score}/100</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${pillar.color}`}
                    style={{ width: `${Math.max(pillar.score, 2)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-6 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">
              Top Kỹ năng Còn thiếu Phổ biến trong CV
            </h3>
          </div>

          {topMissingSkills.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-4 text-center">
              Chưa ghi nhận dữ liệu kỹ năng còn thiếu
            </p>
          ) : (
            <div className="space-y-2.5">
              {topMissingSkills.map((skill) => (
                <div key={skill.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 truncate max-w-[260px]">
                      {skill.name}
                    </span>
                    <span className="font-bold text-rose-700 tabular-nums">
                      {skill.count} lượt thiếu{' '}
                      <span className="text-slate-400 font-normal">({skill.percentage}%)</span>
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-rose-500"
                      style={{ width: `${Math.max(skill.percentage, 5)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
