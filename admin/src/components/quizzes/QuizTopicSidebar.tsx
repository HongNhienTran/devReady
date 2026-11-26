import React, { useState, useMemo } from 'react';
import {
  HelpCircle,
  Search,
  Folder,
  Inbox,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  X,
} from 'lucide-react';
import clsx from 'clsx';
import { QuizTopicGroup } from './quizDashboardTypes';

interface QuizTopicSidebarProps {
  groups: QuizTopicGroup[];
  selectedGroupKey: string;
  onSelectGroup: (groupKey: string) => void;
  isLoading?: boolean;
}

const INITIAL_VISIBLE_COUNT = 10;

export const QuizTopicSidebar: React.FC<QuizTopicSidebarProps> = ({
  groups,
  selectedGroupKey,
  onSelectGroup,
  isLoading = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  const regularGroups = useMemo(
    () => groups.filter((g) => !g.isUnassigned),
    [groups]
  );

  const unassignedGroup = useMemo(
    () => groups.find((g) => g.isUnassigned),
    [groups]
  );

  const filteredRegularGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return regularGroups;
    return regularGroups.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.sets.some((s) => s.title.toLowerCase().includes(q))
    );
  }, [regularGroups, searchQuery]);

  const showUnassigned = useMemo(() => {
    if (!unassignedGroup) return false;
    const hasQuestionsOrActive =
      unassignedGroup.totalQuestions > 0 || selectedGroupKey === unassignedGroup.key;
    if (!hasQuestionsOrActive) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return unassignedGroup.name.toLowerCase().includes(q);
  }, [unassignedGroup, searchQuery, selectedGroupKey]);

  const visibleRegularGroups = useMemo(() => {
    if (isExpanded || searchQuery.trim()) return filteredRegularGroups;
    return filteredRegularGroups.slice(0, INITIAL_VISIBLE_COUNT);
  }, [filteredRegularGroups, isExpanded, searchQuery]);

  const canToggleExpand =
    !searchQuery.trim() && filteredRegularGroups.length > INITIAL_VISIBLE_COUNT;

  return (
    <aside
      aria-label="Danh sách nhóm đề Quiz"
      className="bg-white rounded-2xl border border-[#E2E8F0] p-3.5 flex flex-col min-w-0"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-1 pb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <HelpCircle className="w-4 h-4 text-[#2563EB] shrink-0" strokeWidth={2.2} />
          <h2 className="text-[13.5px] font-bold text-[#0F172A] truncate">
            Bộ đề Quiz
          </h2>
        </div>
        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-[#EEF4FF] text-[#2563EB] text-[11px] font-bold shrink-0">
          {regularGroups.length}
        </span>
      </div>

      {/* Compact Search Box */}
      <div className="relative mb-2">
        <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Tìm bộ đề..."
          aria-label="Tìm bộ đề"
          className="w-full h-8 pl-8 pr-7 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Xóa tìm kiếm bộ đề"
            className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded text-[#94A3B8] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Groups List */}
      {isLoading && groups.length === 0 ? (
        <div className="py-10 flex flex-col items-center justify-center gap-2 text-center">
          <div className="w-5 h-5 rounded-full border-2 border-[#2563EB] border-t-transparent animate-spin motion-reduce:animate-none" />
          <span className="text-[11.5px] font-medium text-[#64748B]">Đang tải bộ đề...</span>
        </div>
      ) : visibleRegularGroups.length === 0 && !showUnassigned ? (
        <div className="py-8 px-2 text-center">
          <p className="text-xs text-[#64748B]">Không có bộ đề phù hợp.</p>
        </div>
      ) : (
        <nav aria-label="Chọn nhóm công nghệ Quiz" className="space-y-0.5">
          {visibleRegularGroups.map((group) => {
            const isSelected = group.key === selectedGroupKey;
            return (
              <button
                key={group.key}
                type="button"
                onClick={() => onSelectGroup(group.key)}
                className={clsx(
                  'w-full min-h-[38px] px-2.5 py-2 rounded-xl flex items-center justify-between gap-2 text-left transition-colors duration-150 cursor-pointer border-l-[3px]',
                  isSelected
                    ? 'bg-[#EEF4FF] border-l-[#2563EB] text-[#1D4ED8]'
                    : 'bg-transparent border-l-transparent text-[#0F172A] hover:bg-[#F8FAFC]'
                )}
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <Folder
                    className={clsx(
                      'w-4 h-4 shrink-0',
                      isSelected
                        ? 'text-[#2563EB] fill-[#2563EB]/15'
                        : 'text-[#2563EB]'
                    )}
                    strokeWidth={1.9}
                  />
                  <span
                    className={clsx(
                      'text-[13px] leading-snug break-words line-clamp-2',
                      isSelected ? 'font-bold text-[#1D4ED8]' : 'font-medium text-[#0F172A]'
                    )}
                    title={group.name}
                  >
                    {group.name}
                  </span>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <span
                    className={clsx(
                      'inline-flex items-center justify-center min-w-[26px] px-2 py-0.5 rounded-full text-[11px]',
                      isSelected
                        ? 'bg-[#DBEAFE] text-[#1D4ED8] font-bold'
                        : 'bg-[#F1F5F9] text-[#475569] font-semibold'
                    )}
                  >
                    {group.totalQuestions}
                  </span>
                  {isSelected && (
                    <ChevronRight className="w-3.5 h-3.5 text-[#2563EB]" />
                  )}
                </div>
              </button>
            );
          })}

          {/* Unassigned / Standalone Questions Pool Item */}
          {showUnassigned && unassignedGroup && (
            <div className="pt-1.5 mt-1.5 border-t border-[#F1F5F9]">
              {(() => {
                const isSelected = unassignedGroup.key === selectedGroupKey;
                return (
                  <button
                    type="button"
                    onClick={() => onSelectGroup(unassignedGroup.key)}
                    className={clsx(
                      'w-full min-h-[38px] px-2.5 py-2 rounded-xl flex items-center justify-between gap-2 text-left transition-colors duration-150 cursor-pointer border-l-[3px]',
                      isSelected
                        ? 'bg-[#EEF4FF] border-l-[#2563EB] text-[#1D4ED8]'
                        : 'bg-transparent border-l-transparent text-[#0F172A] hover:bg-[#F8FAFC]'
                    )}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <Inbox
                        className={clsx(
                          'w-4 h-4 shrink-0',
                          isSelected ? 'text-[#2563EB]' : 'text-[#64748B]'
                        )}
                        strokeWidth={1.9}
                      />
                      <span
                        className={clsx(
                          'text-[13px] leading-snug',
                          isSelected ? 'font-bold text-[#1D4ED8]' : 'font-medium text-[#334155]'
                        )}
                      >
                        {unassignedGroup.name}
                      </span>
                    </div>

                    <span
                      className={clsx(
                        'inline-flex items-center justify-center min-w-[26px] px-2 py-0.5 rounded-full text-[11px] shrink-0',
                        isSelected
                          ? 'bg-[#DBEAFE] text-[#1D4ED8] font-bold'
                          : 'bg-[#F1F5F9] text-[#475569] font-semibold'
                      )}
                    >
                      {unassignedGroup.totalQuestions}
                    </span>
                  </button>
                );
              })()}
            </div>
          )}
        </nav>
      )}

      {/* Expand / Collapse Footer */}
      {canToggleExpand && (
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="mt-2 pt-2 border-t border-[#F1F5F9] w-full min-h-[34px] inline-flex items-center justify-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] transition-colors cursor-pointer"
        >
          <span>
            {isExpanded
              ? 'Thu gọn'
              : `Xem thêm (${filteredRegularGroups.length - INITIAL_VISIBLE_COUNT})`}
          </span>
          {isExpanded ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </button>
      )}
    </aside>
  );
};
