import React from 'react';
import { Card } from '@/components/ui/Card';
import { CandidateLearningRecord } from './LearningMonitorTable';

interface LearningMonitorAnalyticsChartProps {
  records: CandidateLearningRecord[];
}

export const LearningMonitorAnalyticsChart: React.FC<LearningMonitorAnalyticsChartProps> = ({
  records,
}) => {
  const quizSpectrum = {
    excellent: 0, // >= 80
    good: 0,      // 65 - 79
    average: 0,   // 50 - 64
    needsWork: 0, // < 50 or chưa thi
  };

  let totalFlashcards = 0;
  let totalQuizzes = 0;
  let sumQuizScore = 0;
  let sumMastery = 0;

  const positionAgg: Record<string, { count: number; quizScoreSum: number }> = {};

  records.forEach((r) => {
    if (r.totalQuizzesTaken === 0 || r.averageQuizScore < 50) quizSpectrum.needsWork += 1;
    else if (r.averageQuizScore >= 80) quizSpectrum.excellent += 1;
    else if (r.averageQuizScore >= 65) quizSpectrum.good += 1;
    else quizSpectrum.average += 1;

    totalFlashcards += r.totalFlashcardsLearned;
    totalQuizzes += r.totalQuizzesTaken;
    sumQuizScore += r.averageQuizScore;
    sumMastery += r.flashcardMasteryPct;

    const pos = r.targetPosition || 'Chưa thiết lập';
    if (!positionAgg[pos]) {
      positionAgg[pos] = { count: 0, quizScoreSum: 0 };
    }
    positionAgg[pos].count += 1;
    positionAgg[pos].quizScoreSum += r.averageQuizScore;
  });

  const total = records.length || 1;
  const avgQuizScore = records.length ? (sumQuizScore / total).toFixed(1) : '0.0';
  const avgMastery = records.length ? Math.round(sumMastery / total) : 0;

  const sortedPositions = Object.entries(positionAgg)
    .map(([name, val]) => ({
      name,
      count: val.count,
      percentage: Math.round((val.count / total) * 100),
      avgQuiz: val.count ? Math.round(val.quizScoreSum / val.count) : 0,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* 1. Quiz Performance Distribution */}
        <Card className="lg:col-span-6 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">
              Phân bố Thành tích Quiz của Học viên
            </h3>
            <span className="text-xs font-bold text-slate-500">
              {records.length} học viên
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-100 text-center">
              <p className="text-[11px] font-bold text-emerald-800">Xuất sắc</p>
              <p className="text-[11px] text-slate-500">&ge; 80 điểm</p>
              <p className="text-xl font-black text-emerald-700 mt-1 tabular-nums">
                {quizSpectrum.excellent}
                <span className="text-xs font-normal text-slate-500 block">
                  ({Math.round((quizSpectrum.excellent / total) * 100)}%)
                </span>
              </p>
            </div>

            <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100 text-center">
              <p className="text-[11px] font-bold text-blue-800">Khá tốt</p>
              <p className="text-[11px] text-slate-500">65 - 79</p>
              <p className="text-xl font-black text-blue-700 mt-1 tabular-nums">
                {quizSpectrum.good}
                <span className="text-xs font-normal text-slate-500 block">
                  ({Math.round((quizSpectrum.good / total) * 100)}%)
                </span>
              </p>
            </div>

            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-100 text-center">
              <p className="text-[11px] font-bold text-amber-800">Trung bình</p>
              <p className="text-[11px] text-slate-500">50 - 64</p>
              <p className="text-xl font-black text-amber-700 mt-1 tabular-nums">
                {quizSpectrum.average}
                <span className="text-xs font-normal text-slate-500 block">
                  ({Math.round((quizSpectrum.average / total) * 100)}%)
                </span>
              </p>
            </div>

            <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-100 text-center">
              <p className="text-[11px] font-bold text-rose-800">Cần ôn thêm</p>
              <p className="text-[11px] text-slate-500">&lt; 50 / Chưa thi</p>
              <p className="text-xl font-black text-rose-700 mt-1 tabular-nums">
                {quizSpectrum.needsWork}
                <span className="text-xs font-normal text-slate-500 block">
                  ({Math.round((quizSpectrum.needsWork / total) * 100)}%)
                </span>
              </p>
            </div>
          </div>

          <div className="w-full bg-slate-100 h-2.5 rounded-full flex overflow-hidden">
            <div
              className="bg-emerald-500 h-full"
              style={{ width: `${(quizSpectrum.excellent / total) * 100}%` }}
            />
            <div
              className="bg-blue-500 h-full"
              style={{ width: `${(quizSpectrum.good / total) * 100}%` }}
            />
            <div
              className="bg-amber-500 h-full"
              style={{ width: `${(quizSpectrum.average / total) * 100}%` }}
            />
            <div
              className="bg-rose-500 h-full"
              style={{ width: `${(quizSpectrum.needsWork / total) * 100}%` }}
            />
          </div>
        </Card>

        {/* 2. Learning Effectiveness & Mastery */}
        <Card className="lg:col-span-6 p-5 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">
              Chỉ số Hiệu quả Flashcard &amp; Quiz
            </h3>
            <span className="text-xs font-bold text-slate-500 tabular-nums">
              {totalFlashcards} thẻ · {totalQuizzes} bài Quiz
            </span>
          </div>

          <div className="space-y-3.5 my-auto">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-bold text-slate-700">Độ ghi nhớ Flashcard Trung bình</span>
                <span className="font-black text-blue-700 tabular-nums">{avgMastery}%</span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div className="bg-blue-600 h-full rounded-full" style={{ width: `${avgMastery}%` }} />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-bold text-slate-700">Điểm bài thi Quiz Trung bình</span>
                <span className="font-black text-amber-700 tabular-nums">{avgQuizScore} / 100</span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-amber-500 h-full rounded-full"
                  style={{ width: `${Math.min(100, Number(avgQuizScore))}%` }}
                />
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Row 2: Học viên & Điểm Quiz TB theo Vị trí Mục tiêu */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-slate-900">
            Phân bố Học viên &amp; Điểm Quiz Trung bình theo Vị trí
          </h3>
        </div>

        {sortedPositions.length === 0 ? (
          <p className="text-xs text-slate-400 italic py-4 text-center">Chưa có dữ liệu học viên</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {sortedPositions.map((pos) => (
              <div
                key={pos.name}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2"
              >
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-bold text-slate-800 truncate">{pos.name}</span>
                  <span className="font-bold text-slate-600 shrink-0 tabular-nums">
                    {pos.count} học viên ({pos.percentage}%)
                  </span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-blue-600"
                    style={{ width: `${Math.max(pos.avgQuiz, 4)}%` }}
                  />
                </div>
                <p className="text-[11px] font-semibold text-slate-600 tabular-nums">
                  Điểm Quiz TB: <strong className="text-slate-900">{pos.avgQuiz}/100</strong>
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
