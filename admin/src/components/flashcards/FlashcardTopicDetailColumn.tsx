import React, { useState, useEffect, useRef } from 'react';
import { MoreVertical, Pencil, Trash2, Plus } from 'lucide-react';
import clsx from 'clsx';
import { FlashcardSetItem } from '@/types';
import { formatPositionToVietnamese } from '@/utils/positionUtils';
import { FlashcardTopicGroup } from './flashcardDashboardTypes';

interface FlashcardTopicDetailColumnProps {
  group: FlashcardTopicGroup | null;
  selectedSetId: string; // 'ALL' or set.id
  cardCountBySetId: Record<string, number>;
  onSelectSet: (setId: string) => void;
  onEditSet: (setId: string) => void;
  onDeleteSet: (set: FlashcardSetItem) => void;
  onCreateSetInTopic: (topicName: string) => void;
  onCreateStandaloneCard: () => void;
}

export const FlashcardTopicDetailColumn: React.FC<FlashcardTopicDetailColumnProps> = ({
  group,
  selectedSetId,
  cardCountBySetId,
  onSelectSet,
  onEditSet,
  onDeleteSet,
  onCreateSetInTopic,
  onCreateStandaloneCard,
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
        <p className="text-xs text-slate-500">Chọn một bộ thẻ ở cột bên trái.</p>
      </section>
    );
  }

  const formattedPositions =
    group.positions.length > 0
      ? group.positions.map((pos) => formatPositionToVietnamese(pos)).join(', ')
      : 'Tất cả vị trí';

  return (
    <section
      aria-label="Thông tin bộ thẻ và danh sách chủ đề"
      className="bg-white rounded-2xl border border-slate-300 shadow-sm flex flex-col min-w-0"
    >
      {/* Group Overview Header */}
      <div className="px-4 pt-3.5 pb-3 border-b border-slate-200">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-[15px] font-bold text-slate-900 leading-snug break-words text-balance">
            {group.name}
          </h2>
          <span className="text-xs font-semibold text-slate-500 tabular-nums shrink-0">
            {group.totalCards.toLocaleString('vi-VN')} thẻ
          </span>
        </div>

        <div className="mt-1 text-xs text-slate-500 leading-relaxed space-y-0.5">
          {group.isUnassigned ? (
            <p className="tabular-nums">Số lượng: {group.totalCards} thẻ độc lập</p>
          ) : (
            <>
              <p>
                Vị trí: <span className="text-slate-700 font-medium">{formattedPositions}</span>
              </p>
              {group.totalAttempts > 0 && (
                <p className="tabular-nums">
                  Lượt học: <span className="text-slate-700 font-medium">{group.totalAttempts.toLocaleString('vi-VN')}</span>
                </p>
              )}
            </>
          )}
        </div>
      </div>

      {/* Sub-topics / Sets List */}
      {group.isUnassigned ? (
        <div className="p-4 space-y-3">
          <p className="text-xs text-slate-500 leading-relaxed text-pretty">
            Các thẻ chưa gán vào bộ. Tạo thêm thẻ lẻ mới hoặc gán vào chủ đề khi soạn thảo.
          </p>
          <button
            type="button"
            onClick={onCreateStandaloneCard}
            className="w-full h-9 pl-3 pr-3.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-[background-color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Thêm thẻ lẻ</span>
          </button>
        </div>
      ) : (
        <div ref={menuContainerRef}>
          <div className="px-4 pt-3 pb-1.5 flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Chủ đề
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
              <p className="text-xs text-slate-500">Chưa có chủ đề nào.</p>
              <button
                type="button"
                onClick={() => onCreateSetInTopic(group.name)}
                className="h-8 pl-2.5 pr-3 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100 inline-flex items-center gap-1 transition-[background-color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Tạo chủ đề</span>
              </button>
            </div>
          ) : (
            <div className="p-2.5 pt-1.5 space-y-1.5">
              {group.sets.map((set) => {
                const setIdStr = String(set.id);
                const isSelected = selectedSetId === setIdStr;
                const count =
                  cardCountBySetId[setIdStr] ?? set.total ?? set.cardsCount ?? 0;
                const canDelete = (set.attemptCount ?? 0) === 0;
                const isMenuOpen = openMenuSetId === setIdStr;

                return (
                  <div
                    key={set.id}
                    className={clsx(
                      'relative group rounded-xl border px-3 py-2.5 flex items-center justify-between gap-2 transition-colors duration-150',
                      isSelected
                        ? 'bg-blue-50 border-blue-300'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectSet(isSelected ? 'ALL' : setIdStr)}
                      className="flex-1 min-w-0 flex items-center gap-2 text-left cursor-pointer"
                    >
                      <span
                        aria-hidden="true"
                        className={clsx(
                          'w-1.5 h-1.5 rounded-full shrink-0 transition-colors duration-150',
                          isSelected ? 'bg-blue-600' : 'bg-slate-300 group-hover:bg-slate-400'
                        )}
                      />

                      <div className="min-w-0 flex-1 text-[13px] leading-snug break-words">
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
                            <span>Sửa chủ đề</span>
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuSetId(null);
                              onDeleteSet(set);
                            }}
                            className={clsx(
                              'w-full px-2.5 py-1.5 rounded-lg text-left text-xs font-medium flex items-center gap-2 transition-colors duration-150 cursor-pointer',
                              canDelete
                                ? 'text-rose-600 hover:bg-rose-50'
                                : 'text-slate-400 hover:bg-slate-50'
                            )}
                          >
                            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                            <span>Xóa chủ đề</span>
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
      )}
    </section>
  );
};
