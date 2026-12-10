import React, { useState, useMemo } from 'react';
import {
  Search,
  Folder,
  Inbox,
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
      className="bg-white rounded-2xl border border-slate-300 shadow-sm flex flex-col min-w-0"
    >
      {/* Header + Search */}
      <div className="px-3.5 pt-3.5 pb-3 border-b border-slate-200 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            Chủ đề Quiz
          </h2>
          <span className="text-xs font-semibold text-slate-500 tabular-nums">
            {regularGroups.length}
          </span>
        </div>

        <div className="relative">
          <Search
            className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.75}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm chủ đề..."
            aria-label="Tìm chủ đề Quiz"
            className="w-full h-8 pl-8 pr-7 rounded-lg border border-slate-300 bg-slate-50/70 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:outline-none transition-colors duration-150"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Xóa tìm kiếm"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 size-6 rounded inline-flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors duration-150 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          )}
        </div>
      </div>

      {/* Groups List */}
      <div className="p-2">
        {isLoading && groups.length === 0 ? (
          <div className="py-8 flex flex-col items-center justify-center gap-2 text-center">
            <div className="w-4 h-4 rounded-full border-2 border-blue-600 border-t-transparent animate-spin motion-reduce:animate-none" />
            <span className="text-xs text-slate-500">Đang tải...</span>
          </div>
        ) : visibleRegularGroups.length === 0 && !showUnassigned ? (
          <div className="py-8 px-2 text-center">
            <p className="text-xs text-slate-500">Không có chủ đề phù hợp.</p>
          </div>
        ) : (
          <nav aria-label="Chọn chủ đề công nghệ Quiz" className="space-y-1">
            {visibleRegularGroups.map((group) => {
              const isSelected = group.key === selectedGroupKey;
              return (
                <button
                  key={group.key}
                  type="button"
                  onClick={() => onSelectGroup(group.key)}
                  className={clsx(
                    'w-full min-h-[38px] px-2.5 py-1.5 rounded-lg border flex items-center justify-between gap-2 text-left transition-colors duration-150 cursor-pointer',
                    isSelected
                      ? 'bg-blue-50 border-blue-300 text-blue-700'
                      : 'bg-white border-transparent text-slate-700 hover:bg-slate-50 hover:border-slate-200 hover:text-slate-900'
                  )}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <Folder
                      className={clsx(
                        'w-4 h-4 shrink-0 transition-colors duration-150',
                        isSelected
                          ? 'text-blue-600 fill-blue-600/15'
                          : 'text-slate-400'
                      )}
                      strokeWidth={isSelected ? 2 : 1.75}
                    />
                    <span
                      className={clsx(
                        'text-[13px] leading-snug break-words line-clamp-2',
                        isSelected ? 'font-semibold text-blue-700' : 'font-medium'
                      )}
                      title={group.name}
                    >
                      {group.name}
                    </span>
                  </div>

                  <span
                    className={clsx(
                      'text-[11.5px] tabular-nums shrink-0 px-1.5 py-0.5 rounded-md border',
                      isSelected
                        ? 'bg-blue-100/80 border-blue-200 text-blue-700 font-semibold'
                        : 'bg-slate-100 border-slate-200 text-slate-600 font-medium'
                    )}
                  >
                    {group.sets.length}
                  </span>
                </button>
              );
            })}

            {/* Unassigned / Standalone Questions Pool Item */}
            {showUnassigned && unassignedGroup && (
              <div className="pt-2 mt-2 border-t border-slate-200">
                {(() => {
                  const isSelected = unassignedGroup.key === selectedGroupKey;
                  return (
                    <button
                      type="button"
                      onClick={() => onSelectGroup(unassignedGroup.key)}
                      className={clsx(
                        'w-full min-h-[38px] px-2.5 py-1.5 rounded-lg border flex items-center justify-between gap-2 text-left transition-colors duration-150 cursor-pointer',
                        isSelected
                          ? 'bg-blue-50 border-blue-300 text-blue-700'
                          : 'bg-white border-transparent text-slate-700 hover:bg-slate-50 hover:border-slate-200 hover:text-slate-900'
                      )}
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <Inbox
                          className={clsx(
                            'w-4 h-4 shrink-0',
                            isSelected ? 'text-blue-600' : 'text-slate-400'
                          )}
                          strokeWidth={isSelected ? 2 : 1.75}
                        />
                        <span
                          className={clsx(
                            'text-[13px] leading-snug',
                            isSelected ? 'font-semibold text-blue-700' : 'font-medium'
                          )}
                        >
                          {unassignedGroup.name}
                        </span>
                      </div>

                      <span
                        className={clsx(
                          'text-[11.5px] tabular-nums shrink-0 px-1.5 py-0.5 rounded-md border',
                          isSelected
                            ? 'bg-blue-100/80 border-blue-200 text-blue-700 font-semibold'
                            : 'bg-slate-100 border-slate-200 text-slate-600 font-medium'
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
      </div>

      {/* Expand / Collapse Footer */}
      {canToggleExpand && (
        <div className="px-2 pb-2 pt-1 border-t border-slate-200">
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className="w-full h-8 rounded-lg inline-flex items-center justify-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors duration-150 cursor-pointer"
          >
            <span className="tabular-nums">
              {isExpanded
                ? 'Thu gọn'
                : `Xem thêm (${filteredRegularGroups.length - INITIAL_VISIBLE_COUNT})`}
            </span>
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5" strokeWidth={1.75} />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.75} />
            )}
          </button>
        </div>
      )}
    </aside>
  );
};
