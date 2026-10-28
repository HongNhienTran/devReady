import React from 'react';
import { Card } from '@/components/ui/Card';
import { DashboardStats } from '@/types';

interface DashboardRecentActivitySectionProps {
  stats: DashboardStats | null;
}

export const DashboardRecentActivitySection: React.FC<DashboardRecentActivitySectionProps> = ({
  stats,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Quick System Resources (5 cols) */}
      <div className="lg:col-span-5 space-y-3">
        <Card className="p-4 bg-white border-slate-200/90 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500">Ngân hàng câu hỏi Quiz</p>
          <h4 className="text-lg font-bold text-slate-900 mt-0.5">
            {stats?.totalQuizQuestions ?? 0} câu hỏi chuẩn hóa
          </h4>
          <p className="text-xs text-slate-500 mt-1">
            Bao gồm các bộ đề Java, Python, React, TypeScript, SQL...
          </p>
        </Card>

        <Card className="p-4 bg-white border-slate-200/90 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500">Kho thẻ Flashcards</p>
          <h4 className="text-lg font-bold text-slate-900 mt-0.5">
            {stats?.totalFlashcardSets ?? 0} bộ thẻ • {stats?.totalFlashcards ?? 0} thẻ học tập
          </h4>
          <p className="text-xs text-slate-500 mt-1">
            Luyện tập và ghi nhớ theo phương pháp Spaced Repetition
          </p>
        </Card>
      </div>

      {/* Right: Recent Activities (7 cols) */}
      <Card className="lg:col-span-7 p-4 bg-white border-slate-200/90 shadow-2xs space-y-3">
        <div className="border-b border-slate-100 pb-2.5">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Nhật ký Hoạt động Gần đây
          </h3>
        </div>

        {!stats?.recentActivities || stats.recentActivities.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400">
            Chưa có hoạt động nào được ghi nhận gần đây.
          </div>
        ) : (
          <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
            {stats.recentActivities.slice(0, 4).map((act) => {
              return (
                <div
                  key={act.id}
                  className="p-2.5 rounded-xl bg-slate-50/70 border border-slate-200/70 hover:border-slate-300 transition flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                    <span className="font-bold text-slate-800 truncate">{act.title}</span>
                    <span className="text-slate-400 truncate hidden sm:inline">
                      • {act.userEmail}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-slate-400 shrink-0">
                    {act.timestamp}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
};
