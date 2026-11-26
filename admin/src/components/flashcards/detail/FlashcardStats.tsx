
import React from 'react';

interface FlashcardStatsProps {
    totalSets: number;
    totalTopics: number;
    totalCards: number;
}

export const FlashcardStats: React.FC<
    FlashcardStatsProps
> = ({
    totalSets,
    totalTopics,
    totalCards,
}) => {
        const stats = [

            {
                label: 'Chủ đề',
                value: totalTopics,
            },
            {
                label: 'Tổng bộ flashcard',
                value: totalSets,
            },
            {
                label: 'Tổng số thẻ',
                value: totalCards,
            },
        ];

        return (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {stats.map((stat) => {
                    return (
                        <div
                            key={stat.label}
                            className="
                        rounded-2xl p-5
                        flex items-center justify-between
                        bg-gradient-to-r from-blue-300 to-white
                        shadow-sm
                    "
                        >
                            <div className="min-w-0">
                                <p className="text-sm font-medium ">
                                    {stat.label}
                                </p>

                                <p className="text-xl font-bold  leading-7">
                                    {stat.value.toLocaleString('vi-VN')}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };
