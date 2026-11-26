import React, { useState, useEffect, useRef } from 'react';
import {
  Folder,
  Inbox,
  ListFilter,
  ChevronRight,
  MoreVertical,
  Pencil,
  Trash2,
  Plus,
  BookOpen,
} from 'lucide-react';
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
      <section className="bg-white rounded-2xl border border-[#E2E8F0] p-4 text-center">
        <p className="text-xs text-[#64748B]">Chọn một bộ thẻ ở cột bên trái để xem chi tiết.</p>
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
      className="bg-white rounded-2xl border border-[#E2E8F0] p-4 flex flex-col min-w-0"
    >
      {/* Compact Group Header */}
      <div className="flex items-start gap-3 pb-3.5 border-b border-[#F1F5F9]">
        <div className="w-9 h-9 rounded-xl bg-[#EEF4FF] border border-[#DBEAFE] flex items-center justify-center shrink-0 mt-0.5">
          {group.isUnassigned ? (
            <Inbox className="w-[18px] h-[18px] text-[#2563EB]" strokeWidth={2} />
          ) : (
            <Folder className="w-[18px] h-[18px] text-[#2563EB] fill-[#2563EB]/15" strokeWidth={2} />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-[15px] font-bold text-[#0F172A] leading-snug break-words">
            {group.name} ({group.totalCards} thẻ)
          </h2>
          <div className="mt-0.5 text-xs text-[#64748B] leading-relaxed space-y-0.5">
            {group.isUnassigned ? (
              <p>Số lượng: {group.totalCards} thẻ độc lập</p>
            ) : (
              <>
                <p>Vị trí: {formattedPositions}</p>
                {group.totalAttempts > 0 && <p>Lượt học: {group.totalAttempts}</p>}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Sub-topics / Sets List */}
      {group.isUnassigned ? (
        <div className="pt-3.5 space-y-3">
          <p className="text-xs text-[#64748B] leading-relaxed">
            Quản lý các thẻ học độc lập hoặc tạo thêm thẻ lẻ mới vào kho chung.
          </p>
          <button
            type="button"
            onClick={onCreateStandaloneCard}
            className="w-full h-9 px-3.5 rounded-xl border border-[#BFDBFE] bg-[#EEF4FF] hover:bg-[#DBEAFE] text-[#1D4ED8] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm thẻ lẻ mới</span>
          </button>
        </div>
      ) : (
        <div className="pt-3.5" ref={menuContainerRef}>
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <ListFilter className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
              <h3 className="text-[12.5px] font-bold text-[#0F172A] truncate">
                Chủ đề trong bộ thẻ
              </h3>
            </div>

            <div className="flex items-center gap-2 shrink-0 text-[11.5px]">
              {selectedSetId !== 'ALL' ? (
                <button
                  type="button"
                  onClick={() => onSelectSet('ALL')}
                  className="font-semibold text-[#2563EB] hover:text-[#1D4ED8] transition-colors cursor-pointer"
                >
                  Tất cả ({group.sets.length})
                </button>
              ) : (
                <span className="font-medium text-[#64748B]">
                  {group.sets.length} chủ đề
                </span>
              )}
            </div>
          </div>

          {group.sets.length === 0 ? (
            <div className="py-6 text-center space-y-2.5">
              <p className="text-xs text-[#64748B]">Chưa có chủ đề nào trong bộ thẻ này.</p>
              <button
                type="button"
                onClick={() => onCreateSetInTopic(group.name)}
                className="h-8 px-3 rounded-lg bg-[#EEF4FF] text-[#2563EB] text-xs font-semibold hover:bg-[#DBEAFE] transition-colors cursor-pointer"
              >
                + Tạo chủ đề mới
              </button>
            </div>
          ) : (
            <div className="space-y-1.5">
              {group.sets.map((set) => {
                const isSelected = selectedSetId === String(set.id);
                const count =
                  cardCountBySetId[String(set.id)] ?? set.total ?? set.cardsCount ?? 0;
                const canDelete = (set.attemptCount ?? 0) === 0;
                const isMenuOpen = openMenuSetId === String(set.id);

                return (
                  <div
                    key={set.id}
                    className={clsx(
                      'relative group rounded-xl border px-3 py-2.5 flex items-center justify-between gap-2 transition-colors duration-150',
                      isSelected
                        ? 'bg-[#EEF4FF] border-[#BFDBFE]'
                        : 'bg-white border-[#F1F5F9] hover:border-[#E2E8F0] hover:bg-[#F8FAFC]'
                    )}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onSelectSet(isSelected ? 'ALL' : String(set.id))
                      }
                      className="flex-1 min-w-0 flex items-center gap-2.5 text-left cursor-pointer"
                    >
                      <div
                        className={clsx(
                          'w-7 h-7 rounded-lg flex items-center justify-center shrink-0',
                          isSelected
                            ? 'bg-[#DBEAFE] text-[#1D4ED8]'
                            : 'bg-[#F1F5F9] text-[#64748B]'
                        )}
                      >
                        <BookOpen className="w-3.5 h-3.5" strokeWidth={2} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div
                          className={clsx(
                            'text-[13px] leading-snug break-words',
                            isSelected
                              ? 'font-bold text-[#1D4ED8]'
                              : 'font-semibold text-[#0F172A]'
                          )}
                        >
                          {set.title}{' '}
                          <span
                            className={clsx(
                              'font-medium',
                              isSelected ? 'text-[#2563EB]' : 'text-[#64748B]'
                            )}
                          >
                            ({count})
                          </span>
                        </div>
                      </div>
                    </button>

                    {/* Compact Actions */}
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuSetId(isMenuOpen ? null : String(set.id));
                        }}
                        aria-label={`Tùy chọn cho ${set.title}`}
                        className={clsx(
                          'w-7 h-7 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer',
                          isSelected
                            ? 'text-[#1D4ED8] hover:bg-[#DBEAFE]'
                            : 'text-[#94A3B8] hover:text-[#0F172A] hover:bg-[#E2E8F0]/60'
                        )}
                      >
                        <MoreVertical className="w-3.5 h-3.5" />
                      </button>

                      <ChevronRight
                        onClick={() =>
                          onSelectSet(isSelected ? 'ALL' : String(set.id))
                        }
                        className={clsx(
                          'w-3.5 h-3.5 cursor-pointer transition-transform',
                          isSelected ? 'text-[#2563EB] translate-x-0.5' : 'text-[#94A3B8]'
                        )}
                      />
                    </div>

                    {/* Dropdown Menu for Editing / Deleting Set */}
                    {isMenuOpen && (
                      <div className="absolute right-2 top-full mt-1 z-30 w-40 rounded-xl bg-white border border-[#E2E8F0] shadow-lg py-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuSetId(null);
                            onEditSet(String(set.id));
                          }}
                          className="w-full px-3 py-1.5 text-left text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC] flex items-center gap-2 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5 text-[#2563EB]" />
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
                            'w-full px-3 py-1.5 text-left text-xs font-medium flex items-center gap-2 cursor-pointer',
                            canDelete
                              ? 'text-rose-600 hover:bg-rose-50'
                              : 'text-[#94A3B8] hover:bg-[#F8FAFC]'
                          )}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Xóa chủ đề</span>
                        </button>
                      </div>
                    )}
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
