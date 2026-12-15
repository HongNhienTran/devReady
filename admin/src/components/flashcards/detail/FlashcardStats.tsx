import React from 'react';
import { Card } from '@/components/ui/Card';

interface FlashcardStatsProps {
  totalSets: number;
  totalTopics: number;
  totalCards: number;
  unassignedCardsCount?: number;
  isLoading?: boolean;
}

export const FlashcardStats: React.FC<FlashcardStatsProps> = ({
  totalSets,
  totalTopics,
  totalCards,
  unassignedCardsCount = 0,
  isLoading = false,
}) => {
  const stats = [
    {
      label: 'Nhóm công nghệ',
      value: totalTopics,
      meta: null,
    },
    {
      label: 'Chủ đề học',
      value: totalSets,
      meta: null,
    },
    {
      label: 'Tổng số thẻ',
      value: totalCards,
      meta:
        unassignedCardsCount > 0
          ? `${unassignedCardsCount.toLocaleString('vi-VN')} thẻ lẻ`
          : null,
    },
  ];

  return (
    <section
      aria-label="Thống kê kho Flashcard"
      className="grid grid-cols-1 sm:grid-cols-3 gap-4"
    >
      {stats.map((stat) => (
        <Card
          key={stat.label}
          className="p-4 min-h-[112px] flex flex-col justify-between min-w-0"
        >
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider truncate">
            {stat.label}
          </span>

          <div className="flex items-baseline gap-2 mt-1">
            {isLoading ? (
              <span className="inline-block w-12 h-7 rounded-md bg-slate-100 animate-pulse" />
            ) : (
              <>
                <span className="text-2xl font-extrabold tracking-tight text-slate-900 leading-none">
                  {stat.value.toLocaleString('vi-VN')}
                </span>
                {stat.meta && (
                  <span className="text-xs font-medium text-slate-500">
                    ({stat.meta})
                  </span>
                )}
              </>
            )}
          </div>
        </Card>
      ))}
    </section>
  );
};
