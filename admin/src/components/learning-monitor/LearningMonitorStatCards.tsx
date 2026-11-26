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
        <Card key={idx} className="p-5">
          <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
            {c.title}
          </span>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-slate-900 tracking-tight tabular-nums">
              {c.value}
            </span>
            {c.suffix && (
              <span className="text-sm font-bold text-slate-400">{c.suffix}</span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-2">{c.subValue}</p>
        </Card>
      ))}
    </div>
  );
};
