import React from 'react';
import { History, CheckCircle2, RotateCcw } from 'lucide-react';
import { FlashcardId } from '@/services/flashcardService';

interface FlashcardSidebarProps {
  inProgressSets?: FlashcardStudySet[];
  completedSets?: FlashcardStudySet[];
  onStartStudy?: (setId: FlashcardId) => void;
}

export interface FlashcardStudySet {
  id: FlashcardId;
  logo: string;
  title: string;
  total: number;
  completed: number;
}

export const FlashcardSidebar: React.FC<FlashcardSidebarProps> = ({ completedSets = [], inProgressSets = [], onStartStudy }) => {
  return (
    <div className="space-y-6">

      {/* Block 2: 🕒 Lịch sử đang học */}
      <div className="rounded-2xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 p-5 space-y-3.5 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2.5">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm sm:text-base">
            <History className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            <span>Lịch sử đang học</span>
          </div>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
            {inProgressSets.length} bộ
          </span>
        </div>

        <div className="space-y-2.5 lg:max-h-[17rem] lg:overflow-y-auto lg:pr-1">
          {inProgressSets.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-300 px-3 py-4 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
              Chưa có bộ flashcard đang học.
            </p>
          )}

          {inProgressSets.map((set) => {
            const progress = set.total > 0 ? Math.round((set.completed / set.total) * 100) : 0;

            return (
              <div key={set.id} className="p-3 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm">
                <div className="flex items-start gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-yellow-100 dark:bg-yellow-950/80 text-yellow-800 dark:text-yellow-300 font-extrabold text-[11px] flex items-center justify-center shrink-0">
                    {set.logo}
                  </span>
                  <div className="flex-1 min-w-0">
                    <h5 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {set.title}
                    </h5>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
                      <div className="bg-brand-500 h-full rounded-full" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-500 dark:text-slate-400">Tiến độ: <strong>{set.completed}/{set.total}</strong></span>
                  <button
                    type="button"
                    onClick={() => onStartStudy?.(set.id)}
                    className="inline-flex min-h-[44px] items-center px-3 py-1 text-xs font-semibold rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-600 hover:text-white dark:bg-slate-800 dark:hover:bg-brand-600 dark:text-slate-200 transition cursor-pointer"
                  >
                    Tiếp tục
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Block 3: ✅ Flashcard hoàn thành */}
      <div className="rounded-2xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 p-5 space-y-3.5 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2.5">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm sm:text-base">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Flashcard hoàn thành</span>
          </div>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300">
            {completedSets.length} bộ
          </span>
        </div>

        <div className="space-y-2.5 lg:max-h-[17rem] lg:overflow-y-auto lg:pr-1">
          {completedSets.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-300 px-3 py-4 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
              Chưa có bộ flashcard hoàn thành.
            </p>
          )}

          {completedSets.map((set) => (
            <div key={set.id} className="p-3 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm">
              <div className="flex items-start gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 font-extrabold text-[11px] flex items-center justify-center shrink-0">
                  {set.logo}
                </span>
                <div className="flex-1 min-w-0">
                  <h5 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {set.title}
                  </h5>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
                    Đã thành thạo {set.completed}/{set.total} thẻ
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-slate-400 text-[11px]">Đã hoàn thành</span>
                <button
                  type="button"
                  onClick={() => onStartStudy?.(set.id)}
                  className="inline-flex min-h-[44px] items-center gap-1 px-3 py-1 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>Học lại</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
