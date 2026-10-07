import React, { useEffect, useState } from 'react';
import { Target, History, CheckCircle2, ArrowRight, RotateCcw } from 'lucide-react';
import { flashcardService, FlashcardChallengeResponse, FlashcardId } from '@/services/flashcardService';

interface FlashcardSidebarProps {
  inProgressSets?: FlashcardStudySet[];
  completedSets?: FlashcardStudySet[];
  onStartStudy?: (setId: FlashcardId) => void;
  onStartChallenge?: (challengeId: FlashcardId) => void;
}

export interface FlashcardStudySet {
  id: FlashcardId;
  logo: string;
  title: string;
  total: number;
  completed: number;
}

export const FlashcardSidebar: React.FC<FlashcardSidebarProps> = ({ completedSets = [], inProgressSets = [], onStartStudy, onStartChallenge }) => {
  const [challenge, setChallenge] = useState<FlashcardChallengeResponse | null>(null);
  const [challengeLoading, setChallengeLoading] = useState(true);
  const [challengeError, setChallengeError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    flashcardService.getOrCreateTodayChallenge()
      .then((data) => {
        if (active) setChallenge(data);
      })
      .catch(() => {
        if (active) setChallengeError('Không thể tải thử thách hôm nay.');
      })
      .finally(() => {
        if (active) setChallengeLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const challengeStatus = challenge?.status === 'COMPLETED'
    ? 'Đã hoàn thành'
    : challenge?.status === 'IN_PROGRESS'
      ? 'Đang học'
      : 'Sẵn sàng';

  return (
    <div className="space-y-6">
      
      {/* Block 1: 🎯 Thử thách hôm nay */}
      <div className="rounded-2xl bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-amber-500/15 dark:from-amber-950/40 dark:via-slate-900 dark:to-amber-900/30 border border-amber-300/80 dark:border-amber-700/60 p-5 space-y-3.5 shadow-sm">
        <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300 font-bold text-base">
          <Target className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          <span>Thử thách hôm nay</span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900/90 border border-amber-200 dark:border-amber-800/80 space-y-3 shadow-xs">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
            {challengeLoading ? 'Đang chuẩn bị thử thách...' : challenge?.title || 'Thử thách flashcard hôm nay'}
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {challengeError || challenge?.description || 'Các thẻ bạn chưa thuộc được chọn cho hôm nay.'}
          </p>

          <div className="flex items-center justify-between pt-1 text-xs">
            <span className="font-semibold text-amber-700 dark:text-amber-400">
              {challengeLoading ? 'Đang tải...' : `${challenge?.itemCount ?? 0} thẻ · ${challengeStatus}`}
            </span>
            <button
              type="button"
              disabled={challengeLoading || !challenge || Boolean(challengeError)}
              onClick={() => challenge && onStartChallenge?.(challenge.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-amber-500 hover:bg-amber-600 text-white transition shadow-sm cursor-pointer active:scale-95"
            >
              <span>{challenge?.status === 'COMPLETED' ? 'Xem lại' : challenge?.status === 'IN_PROGRESS' ? 'Tiếp tục' : 'Học ngay'}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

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

        <div className="max-h-[17rem] space-y-2.5 overflow-y-auto pr-1">
          {inProgressSets.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-300 px-3 py-4 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
              Chưa có bộ flashcard đang học.
            </p>
          )}

          {inProgressSets.map((set) => {
            const progress = set.total > 0 ? Math.round((set.completed / set.total) * 100) : 0;

            return (
              <div key={set.id} className="p-3 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-2 shadow-2xs">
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
                    className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-600 hover:text-white dark:bg-slate-800 dark:hover:bg-brand-600 dark:text-slate-200 transition cursor-pointer"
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

        <div className="max-h-[17rem] space-y-2.5 overflow-y-auto pr-1">
          {completedSets.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-300 px-3 py-4 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
              Chưa có bộ flashcard hoàn thành.
            </p>
          )}

          {completedSets.map((set) => (
            <div key={set.id} className="p-3 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-2 shadow-2xs">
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
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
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
