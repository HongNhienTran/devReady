import React from 'react';
import { Flame, Layers, Award, Users } from 'lucide-react';
import { Card } from '@/components/ui/Card';

interface LearningStatsData {
  activeStreakCandidates: number;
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
      title: 'Duy trì Chuỗi học (Streak)',
      value: `${stats.activeStreakCandidates} học viên`,
      subValue: 'Đang duy trì streak liên tục từ 3 ngày trở lên',
      icon: Flame,
      iconColor: 'text-amber-500',
      iconBg: 'bg-amber-50',
    },
    {
      title: 'Lượt Ôn Thẻ Flashcards',
      value: stats.totalFlashcardsReviewed.toLocaleString(),
      subValue: `Tỷ lệ ghi nhớ vững đạt ${stats.retentionRate}%`,
      icon: Layers,
      iconColor: 'text-blue-600',
      iconBg: 'bg-blue-50',
    },
    {
      title: 'Bài Quiz Hoàn Thành',
      value: stats.quizzesCompleted.toLocaleString(),
      subValue: `Điểm trung bình toàn sàn: ${stats.averageQuizScore} / 100`,
      icon: Award,
      iconColor: 'text-emerald-600',
      iconBg: 'bg-emerald-50',
    },
    {
      title: 'Mức độ Chuyên cần',
      value: '78.5%',
      subValue: 'Tỷ lệ học viên mở thẻ/làm quiz hàng tuần',
      icon: Users,
      iconColor: 'text-purple-600',
      iconBg: 'bg-purple-50',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c, idx) => {
        const Icon = c.icon;
        return (
          <Card
            key={idx}
            className="p-5 bg-white border-slate-200/90 shadow-2xs hover:border-slate-300 transition-all duration-200"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">{c.title}</span>
              <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${c.iconBg}`}>
                <Icon className={`w-4.5 h-4.5 ${c.iconColor}`} />
              </div>
            </div>

            <div className="mt-2">
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">{c.value}</h3>
              <p className="text-[11.5px] font-medium text-slate-500 mt-1">{c.subValue}</p>
            </div>
          </Card>
        );
      })}
    </div>
  );
};
