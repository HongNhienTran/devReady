import React from 'react';
import { Card } from '@/components/ui/Card';

interface LearningStatsData {
  totalFlashcardsReviewed: number;
  quizzesCompleted: number;
  averageQuizScore: number;
  retentionRate: number;
}

interface LearningMonitorStatCardsProps {
  stats: LearningStatsData;
}

export const LearningMonitorStatCards: React.FC<LearningMonitorStatCardsProps> = ({ stats }) => {
  const cards = [
    {
      title: 'Lượt Ôn Thẻ Flashcards',
      value: stats.totalFlashcardsReviewed.toLocaleString(),
      subValue: 'Tổng lượt ôn tập trong hệ thống',
    },
    {
      title: 'Tỷ lệ Ghi nhớ Vững',
      value: `${stats.retentionRate}%`,
      subValue: 'Tỷ lệ thẻ đánh dấu đã thuộc',
    },
    {
      title: 'Bài Quiz Hoàn Thành',
      value: stats.quizzesCompleted.toLocaleString(),
      subValue: 'Tổng lượt nộp bài kiểm tra',
    },
    {
      title: 'Điểm Quiz Trung Bình',
      value: `${stats.averageQuizScore}`,
      suffix: '/ 100',
      subValue: 'Điểm trung bình toàn bộ bài thi',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c, idx) => (
        <Card key={idx} className="p-4 min-h-[112px] flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {c.title}
            </span>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {c.value}
              </span>
              {c.suffix && (
                <span className="text-xs font-medium text-slate-400">{c.suffix}</span>
              )}
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">{c.subValue}</p>
        </Card>
      ))}
    </div>
  );
};
