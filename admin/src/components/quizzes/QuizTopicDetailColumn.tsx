import React, { useState, useEffect, useRef } from 'react';
import {
  Folder,
  ListFilter,
  ChevronRight,
  MoreVertical,
  Pencil,
  Trash2,
  BookOpen,
} from 'lucide-react';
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
      <section className="bg-white rounded-2xl border border-[#E2E8F0] p-4 text-center">
        <p className="text-xs text-[#64748B]">Chọn một nhóm đề ở cột bên trái để xem chi tiết.</p>
      </section>
    );
  }

  const formattedPositions =
    group.positions.length > 0
      ? group.positions.map((pos) => formatPositionToVietnamese(pos)).join(', ')
      : 'Tất cả vị trí';

  return (
    <section
      aria-label="Thông tin nhóm đề và danh sách bộ đề Quiz"
      className="bg-white rounded-2xl border border-[#E2E8F0] p-4 flex flex-col min-w-0"
    >
      {/* Compact Group Header */}
      <div className="flex items-start gap-3 pb-3.5 border-b border-[#F1F5F9]">
        <div className="w-9 h-9 rounded-xl bg-[#EEF4FF] border border-[#DBEAFE] flex items-center justify-center shrink-0 mt-0.5">
          <Folder className="w-[18px] h-[18px] text-[#2563EB] fill-[#2563EB]/15" strokeWidth={2} />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-[15px] font-bold text-[#0F172A] leading-snug break-words">
            {group.name} ({group.totalQuestions} câu)
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B] leading-relaxed">
            Vị trí: {formattedPositions}
          </p>
        </div>
      </div>

      {/* Quiz Sets List */}
      <div className="pt-3.5" ref={menuContainerRef}>
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <ListFilter className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
            <h3 className="text-[12.5px] font-bold text-[#0F172A] truncate">
              Bộ đề trong chủ đề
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
                {group.sets.length} bộ đề
              </span>
            )}
          </div>
        </div>

        {group.sets.length === 0 ? (
          <div className="py-6 text-center space-y-2.5">
            <p className="text-xs text-[#64748B]">Chưa có bộ đề nào trong nhóm này.</p>
            <button
              type="button"
              onClick={onCreateSet}
              className="h-8 px-3 rounded-lg bg-[#EEF4FF] text-[#2563EB] text-xs font-semibold hover:bg-[#DBEAFE] transition-colors cursor-pointer"
            >
              + Tạo bộ đề mới
            </button>
          </div>
        ) : (
          <div className="space-y-1.5">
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
                    'relative group rounded-xl border px-3 py-2.5 flex items-center justify-between gap-2 transition-colors duration-150',
                    isSelected
                      ? 'bg-[#EEF4FF] border-[#BFDBFE]'
                      : 'bg-white border-[#F1F5F9] hover:border-[#E2E8F0] hover:bg-[#F8FAFC]'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onSelectSet(isSelected ? 'ALL' : setIdStr)}
                    className="flex-1 min-w-0 flex items-start gap-2.5 text-left cursor-pointer"
                  >
                    <div
                      className={clsx(
                        'w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5',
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
                      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[11.5px] text-[#64748B] leading-snug">
                        <span>
                          Thời gian: <strong className="font-medium text-[#475569]">{duration} phút</strong>
                        </span>
                        <span>
                          Điểm đạt: <strong className="font-medium text-[#475569]">{passing}%</strong>
                        </span>
                        <span>
                          Cấp bậc: <strong className="font-medium text-[#475569]">{levelLabel}</strong>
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
                        setOpenMenuSetId(isMenuOpen ? null : setIdStr);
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
                      onClick={() => onSelectSet(isSelected ? 'ALL' : setIdStr)}
                      className={clsx(
                        'w-3.5 h-3.5 cursor-pointer transition-transform',
                        isSelected ? 'text-[#2563EB] translate-x-0.5' : 'text-[#94A3B8]'
                      )}
                    />
                  </div>

                  {/* Dropdown Menu for Editing / Deleting Quiz Set */}
                  {isMenuOpen && (
                    <div className="absolute right-2 top-full mt-1 z-30 w-40 rounded-xl bg-white border border-[#E2E8F0] shadow-lg py-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuSetId(null);
                          onEditSet(setIdStr);
                        }}
                        className="w-full px-3 py-1.5 text-left text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC] flex items-center gap-2 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5 text-[#2563EB]" />
                        <span>Sửa bộ đề</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuSetId(null);
                          onDeleteSet(set);
                        }}
                        className="w-full px-3 py-1.5 text-left text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Xóa bộ đề</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
