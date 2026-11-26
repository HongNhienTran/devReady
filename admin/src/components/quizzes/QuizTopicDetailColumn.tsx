import React, { useState, useEffect, useRef } from 'react';
import { MoreVertical, Pencil, Trash2, Plus } from 'lucide-react';
import clsx from 'clsx';
import { QuizSetItem } from '@/types';
import { formatPositionToVietnamese } from '@/utils/positionUtils';
import { formatLevelToVietnamese } from '@/utils/levelUtils';
import { QuizTopicGroup } from './quizDashboardTypes';

interface QuizTopicDetailColumnProps {
  group: QuizTopicGroup | null;
  selectedSetId: string; // 'ALL' or set.id
  questionCountBySetId: Record<string, number>;
  onSelectSet: (setId: string) => void;
  onEditSet: (setId: string) => void;
  onDeleteSet: (set: QuizSetItem) => void;
  onCreateSet: () => void;
}

export const QuizTopicDetailColumn: React.FC<QuizTopicDetailColumnProps> = ({
  group,
  selectedSetId,
  questionCountBySetId,
  onSelectSet,
  onEditSet,
  onDeleteSet,
  onCreateSet,
}) => {
  const [openMenuSetId, setOpenMenuSetId] = useState<string | null>(null);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openMenuSetId) return;

    const handleOutsideClick = (e: MouseEvent) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target as Node)) {
        setOpenMenuSetId(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenuSetId(null);
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [openMenuSetId]);

  if (!group) {
    return (
      <section className="bg-white rounded-2xl border border-slate-300 shadow-sm p-6 text-center">
        <p className="text-xs text-slate-500">Chọn một chủ đề ở cột bên trái.</p>
      </section>
    );
  }

  const formattedPositions =
    group.positions.length > 0
      ? group.positions.map((pos) => formatPositionToVietnamese(pos)).join(', ')
      : 'Tất cả vị trí';

  return (
    <section
      aria-label="Thông tin chủ đề và danh sách bộ đề Quiz"
      className="bg-white rounded-2xl border border-slate-300 shadow-sm flex flex-col min-w-0"
    >
      {/* Group Overview Header */}
      <div className="px-4 pt-3.5 pb-3 border-b border-slate-200">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-[15px] font-bold text-slate-900 leading-snug break-words text-balance">
            {group.name}
          </h2>
          <span className="text-xs font-semibold text-slate-500 tabular-nums shrink-0">
            {group.totalQuestions.toLocaleString('vi-VN')} câu
          </span>
        </div>

        <p className="mt-1 text-xs text-slate-500 leading-relaxed">
          Vị trí: <span className="text-slate-700 font-medium">{formattedPositions}</span>
        </p>
      </div>

      {/* Quiz Sets List */}
      <div ref={menuContainerRef}>
        <div className="px-4 pt-3 pb-1.5 flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            Bộ đề
          </h3>

          <div className="flex items-center gap-2 shrink-0 text-xs">
            {selectedSetId !== 'ALL' ? (
              <button
                type="button"
                onClick={() => onSelectSet('ALL')}
                className="font-semibold text-blue-600 hover:text-blue-700 tabular-nums transition-colors duration-150 cursor-pointer"
              >
                Tất cả ({group.sets.length})
              </button>
            ) : (
              <span className="font-semibold text-slate-500 tabular-nums">
                {group.sets.length}
              </span>
            )}
          </div>
        </div>

        {group.sets.length === 0 ? (
          <div className="px-4 py-6 text-center space-y-2.5">
            <p className="text-xs text-slate-500">Chưa có bộ đề nào.</p>
            <button
              type="button"
              onClick={onCreateSet}
              className="h-8 pl-2.5 pr-3 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100 inline-flex items-center gap-1 transition-[background-color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2} />
              <span>Tạo bộ đề</span>
            </button>
          </div>
        ) : (
          <div className="p-2.5 pt-1.5 space-y-1.5">
            {group.sets.map((set) => {
              const setIdStr = String(set.id);
              const isSelected = selectedSetId === setIdStr;
              const count =
                questionCountBySetId[setIdStr] ??
                set.totalQuestions ??
                set.total ??
                set.questionsCount ??
                0;
              const duration = set.durationMinutes || 20;
              const passing = set.passingScore ?? 70;
              const levelLabel = formatLevelToVietnamese(set.level);
              const isMenuOpen = openMenuSetId === setIdStr;

              return (
                <div
                  key={set.id}
                  className={clsx(
                    'relative group rounded-xl border px-3 py-2.5 flex items-start justify-between gap-2 transition-colors duration-150',
                    isSelected
                      ? 'bg-blue-50 border-blue-300'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onSelectSet(isSelected ? 'ALL' : setIdStr)}
                    className="flex-1 min-w-0 flex items-start gap-2 text-left cursor-pointer"
                  >
                    <span
                      aria-hidden="true"
                      className={clsx(
                        'w-1.5 h-1.5 rounded-full shrink-0 mt-1.5 transition-colors duration-150',
                        isSelected ? 'bg-blue-600' : 'bg-slate-300 group-hover:bg-slate-400'
                      )}
                    />

                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] leading-snug break-words">
                        <span
                          className={clsx(
                            isSelected
                              ? 'font-semibold text-blue-700'
                              : 'font-medium text-slate-800'
                          )}
                        >
                          {set.title}
                        </span>{' '}
                        <span
                          className={clsx(
                            'tabular-nums text-xs',
                            isSelected ? 'text-blue-600 font-medium' : 'text-slate-500'
                          )}
                        >
                          ({count})
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[11.5px] text-slate-500 leading-snug tabular-nums">
                        <span>
                          Thời gian: <strong className="font-medium text-slate-700">{duration} phút</strong>
                        </span>
                        <span>
                          Điểm đạt: <strong className="font-medium text-slate-700">{passing}%</strong>
                        </span>
                        <span>
                          Cấp bậc: <strong className="font-medium text-slate-700">{levelLabel}</strong>
                        </span>
                      </div>
                    </div>
                  </button>

                  {/* Actions Menu Trigger */}
                  <div className="relative shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenuSetId(isMenuOpen ? null : setIdStr);
                      }}
                      aria-label={`Tùy chọn cho ${set.title}`}
                      className={clsx(
                        'relative size-7 after:absolute after:-inset-1 rounded-md inline-flex items-center justify-center transition-colors duration-150 cursor-pointer',
                        isSelected
                          ? 'text-blue-600 hover:bg-blue-100/80'
                          : 'text-slate-400 hover:text-slate-700 hover:bg-slate-200/60'
                      )}
                    >
                      <MoreVertical className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>

                    {isMenuOpen && (
                      <div className="absolute right-0 top-full mt-1 z-30 w-36 rounded-xl bg-white border border-slate-300 shadow-lg p-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuSetId(null);
                            onEditSet(setIdStr);
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg text-left text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center gap-2 transition-colors duration-150 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5 text-slate-500" strokeWidth={1.75} />
                          <span>Sửa bộ đề</span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuSetId(null);
                            onDeleteSet(set);
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg text-left text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors duration-150 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                          <span>Xóa bộ đề</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
