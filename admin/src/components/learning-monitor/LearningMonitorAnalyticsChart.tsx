import React from 'react';
import { Card } from '@/components/ui/Card';
import { Flame, BookOpen, Brain, Award } from 'lucide-react';
import { CandidateLearningRecord } from './LearningMonitorTable';

interface LearningMonitorAnalyticsChartProps {
  records: CandidateLearningRecord[];
}

export const LearningMonitorAnalyticsChart: React.FC<LearningMonitorAnalyticsChartProps> = ({
  records,
}) => {
  // Compute Streak distribution
  const streakSpectrum = {
    expert: 0,   // >= 7 days
    regular: 0,  // 4 - 6 days
    starter: 0,  // 1 - 3 days
    broken: 0,   // 0 days
  };

  let totalFlashcards = 0;
  let totalQuizzes = 0;
  let sumQuizScore = 0;
  let sumMastery = 0;

  records.forEach((r) => {
    if (r.streak >= 7) streakSpectrum.expert += 1;
    else if (r.streak >= 4) streakSpectrum.regular += 1;
    else if (r.streak >= 1) streakSpectrum.starter += 1;
    else streakSpectrum.broken += 1;

    totalFlashcards += r.totalFlashcardsLearned;
    totalQuizzes += r.totalQuizzesTaken;
    sumQuizScore += r.averageQuizScore;
    sumMastery += r.flashcardMasteryPct;
  });

  const total = records.length || 1;
  const avgQuizScore = total ? (sumQuizScore / total).toFixed(1) : '0.0';
  const avgMastery = total ? Math.round(sumMastery / total) : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* 1. Streak Tier Distribution */}
      <Card className="lg:col-span-6 p-5 bg-white border-slate-200/90 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-100">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Phân bố Chuỗi Ngày Học Liên Tục (Streak)
              </h3>
              <p className="text-xs text-slate-500">
                Mức độ kiên trì và kỷ luật học tập hàng ngày của học viên
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
            {records.length} học viên
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
          <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-100 text-center">
            <p className="text-[11px] font-bold text-amber-800">Kiên trì &ge; 7d</p>
            <p className="text-xs text-slate-500">Chuỗi xuất sắc</p>
            <p className="text-xl font-black text-amber-700 mt-1">
              {streakSpectrum.expert}
              <span className="text-xs font-normal text-slate-500 block">
                ({Math.round((streakSpectrum.expert / total) * 100)}%)
              </span>
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-100 text-center">
            <p className="text-[11px] font-bold text-emerald-800">Đều đặn 4-6d</p>
            <p className="text-xs text-slate-500">Chuỗi tích cực</p>
            <p className="text-xl font-black text-emerald-700 mt-1">
              {streakSpectrum.regular}
              <span className="text-xs font-normal text-slate-500 block">
                ({Math.round((streakSpectrum.regular / total) * 100)}%)
              </span>
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-blue-50/70 border border-blue-100 text-center">
            <p className="text-[11px] font-bold text-blue-800">Khởi động 1-3d</p>
            <p className="text-xs text-slate-500">Đang có chuỗi</p>
            <p className="text-xl font-black text-blue-700 mt-1">
              {streakSpectrum.starter}
              <span className="text-xs font-normal text-slate-500 block">
                ({Math.round((streakSpectrum.starter / total) * 100)}%)
              </span>
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-rose-50/70 border border-rose-100 text-center">
            <p className="text-[11px] font-bold text-rose-800">Đứt chuỗi 0d</p>
            <p className="text-xs text-slate-500">Cần nhắc nhở</p>
            <p className="text-xl font-black text-rose-700 mt-1">
              {streakSpectrum.broken}
              <span className="text-xs font-normal text-slate-500 block">
                ({Math.round((streakSpectrum.broken / total) * 100)}%)
              </span>
            </p>
          </div>
        </div>

        {/* Stacked streak bar */}
        <div className="w-full bg-slate-100 h-3 rounded-full flex overflow-hidden shadow-inner">
          <div
            className="bg-amber-500 h-full"
            style={{ width: `${(streakSpectrum.expert / total) * 100}%` }}
            title={`Kiên trì: ${streakSpectrum.expert}`}
          />
          <div
            className="bg-emerald-500 h-full"
            style={{ width: `${(streakSpectrum.regular / total) * 100}%` }}
            title={`Đều đặn: ${streakSpectrum.regular}`}
          />
          <div
            className="bg-blue-500 h-full"
            style={{ width: `${(streakSpectrum.starter / total) * 100}%` }}
            title={`Khởi động: ${streakSpectrum.starter}`}
          />
          <div
            className="bg-rose-500 h-full"
            style={{ width: `${(streakSpectrum.broken / total) * 100}%` }}
            title={`Đứt chuỗi: ${streakSpectrum.broken}`}
          />
        </div>
      </Card>

      {/* 2. Learning Effectiveness & Mastery Correlation */}
      <Card className="lg:col-span-6 p-5 bg-white border-slate-200/90 shadow-2xs flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600 border border-purple-100">
              <Brain className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Chỉ số Hiệu quả Flashcard & Quiz
              </h3>
              <p className="text-xs text-slate-500">
                Tương quan giữa ôn tập lý thuyết và kiểm tra trắc nghiệm
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3.5 my-auto py-1">
          {/* Flashcard Mastery */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                Độ ghi nhớ Flashcard Trung bình
              </span>
              <span className="font-extrabold text-blue-700">{avgMastery}%</span>
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div className="bg-blue-600 h-full rounded-full" style={{ width: `${avgMastery}%` }} />
            </div>
          </div>

          {/* Quiz Average Score */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-amber-600" />
                Điểm bài thi Quiz Trung bình
              </span>
              <span className="font-extrabold text-amber-700">{avgQuizScore} / 100</span>
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div
                className="bg-amber-500 h-full rounded-full"
                style={{ width: `${Math.min(100, Number(avgQuizScore))}%` }}
              />
            </div>
          </div>
        </div>

        <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-100 text-[11px] text-emerald-800 font-medium">
          📈 Tổng cộng: <strong>{totalFlashcards}</strong> lượt ôn thẻ Flashcard & <strong>{totalQuizzes}</strong> bài thi Quiz đã hoàn thành.
        </div>
      </Card>
    </div>
  );
};
