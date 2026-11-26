import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Search,
  X,
  Play,
  MoreVertical,
  Pencil,
  Trash2,
  FolderOpen,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  FileText,
  Inbox,
  Plus,
  ArrowUpDown,
} from 'lucide-react';
import clsx from 'clsx';
import { FlashcardSetItem } from '@/types';
import { InlineCodeText } from './InlineCodeText';
import { FlashcardDisplayCard, FlashcardTopicGroup } from './flashcardDashboardTypes';

export type CardListSortMode = 'DEFAULT' | 'TERM_AZ' | 'TERM_ZA';

interface FlashcardCardsListColumnProps {
  group: FlashcardTopicGroup | null;
  activeSet: FlashcardSetItem | null;
  cards: FlashcardDisplayCard[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  sortMode: CardListSortMode;
  onSortModeChange: (mode: CardListSortMode) => void;
  currentPage: number; // 0-based
  pageSize: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
  onPreviewCard: (card: FlashcardDisplayCard, filteredList: FlashcardDisplayCard[]) => void;
  onEditCard: (card: FlashcardDisplayCard) => void;
  onDeleteCard: (card: FlashcardDisplayCard) => void;
  onOpenSetDetail: (setId: string) => void;
  onCreateStandaloneCard?: () => void;
}

type PageToken = number | 'ellipsis-left' | 'ellipsis-right';

function buildCompactPageTokens(currentOneBased: number, totalPages: number): PageToken[] {
  if (totalPages <= 6) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }
  if (currentOneBased <= 3) {
    return [1, 2, 3, 'ellipsis-right', totalPages];
  }
  if (currentOneBased >= totalPages - 2) {
    return [1, 'ellipsis-left', totalPages - 2, totalPages - 1, totalPages];
  }
  return [
    1,
    'ellipsis-left',
    currentOneBased - 1,
    currentOneBased,
    currentOneBased + 1,
    'ellipsis-right',
    totalPages,
  ];
}

export const FlashcardCardsListColumn: React.FC<FlashcardCardsListColumnProps> = ({
  group,
  activeSet,
  cards,
  searchQuery,
  onSearchChange,
  sortMode,
  onSortModeChange,
  currentPage,
  pageSize,
  onPageChange,
  isLoading = false,
  onPreviewCard,
  onEditCard,
  onDeleteCard,
  onOpenSetDetail,
  onCreateStandaloneCard,
}) => {
  const [openMenuCardId, setOpenMenuCardId] = useState<string | null>(null);
  const listContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openMenuCardId) return;

    const handleOutsideClick = (e: MouseEvent) => {
      if (listContainerRef.current && !listContainerRef.current.contains(e.target as Node)) {
        setOpenMenuCardId(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenuCardId(null);
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [openMenuCardId]);

  const sortedCards = useMemo(() => {
    if (sortMode === 'DEFAULT') return cards;
    const copy = [...cards];
    if (sortMode === 'TERM_AZ') {
      return copy.sort((a, b) => a.term.localeCompare(b.term, 'vi'));
    }
    return copy.sort((a, b) => b.term.localeCompare(a.term, 'vi'));
  }, [cards, sortMode]);

  const totalElements = sortedCards.length;
  const totalPages = Math.max(1, Math.ceil(totalElements / pageSize));
  const safePage = Math.min(currentPage, totalPages - 1);

  const pagedCards = useMemo(() => {
    const start = safePage * pageSize;
    return sortedCards.slice(start, start + pageSize);
  }, [sortedCards, safePage, pageSize]);

  const startItem = totalElements === 0 ? 0 : safePage * pageSize + 1;
  const endItem =
    totalElements === 0 ? 0 : Math.min(totalElements, safePage * pageSize + pagedCards.length);

  const pageTokens = useMemo(
    () => buildCompactPageTokens(safePage + 1, totalPages),
    [safePage, totalPages]
  );

  const headerTitle = activeSet
    ? activeSet.title
    : group?.isUnassigned
      ? 'Kho thẻ lẻ'
      : group
        ? `Tất cả chủ đề — ${group.name}`
        : 'Danh sách Flashcard';

  const headerSub = activeSet
    ? `${totalElements} thẻ • ${group?.name || ''}`
    : group?.isUnassigned
      ? `${totalElements} thẻ độc lập chưa gán vào bộ thẻ`
      : `${totalElements} thẻ${group ? ` • ${group.sets.length} chủ đề` : ''}`;

  const showSetTagInRow = !activeSet && !group?.isUnassigned;

  return (
    <section
      aria-label="Danh sách thẻ học trong chủ đề"
      className="bg-white rounded-2xl border border-[#E2E8F0] p-4 flex flex-col min-w-0"
    >
      {/* Active Topic / Set Header */}
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#F1F5F9]">
        <div className="flex items-start gap-2.5 min-w-0 flex-1">
          <div className="w-9 h-9 rounded-xl bg-[#EEF4FF] border border-[#DBEAFE] flex items-center justify-center shrink-0 mt-0.5">
            {group?.isUnassigned ? (
              <Inbox className="w-[18px] h-[18px] text-[#2563EB]" strokeWidth={2} />
            ) : (
              <FileText className="w-[18px] h-[18px] text-[#2563EB]" strokeWidth={2} />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-[15px] font-bold text-[#0F172A] leading-snug break-words">
              {headerTitle}
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">{headerSub}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {group?.isUnassigned && onCreateStandaloneCard && (
            <button
              type="button"
              onClick={onCreateStandaloneCard}
              className="h-8 px-3 rounded-lg border border-[#BFDBFE] bg-white hover:bg-[#EEF4FF] text-[#2563EB] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm thẻ lẻ</span>
            </button>
          )}

          {activeSet && (
            <button
              type="button"
              onClick={() => onOpenSetDetail(String(activeSet.id))}
              title="Chỉnh sửa chủ đề này"
              aria-label="Chỉnh sửa chủ đề này"
              className="h-8 w-8 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#475569] hover:text-[#2563EB] inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          )}

          {sortedCards.length > 0 && (
            <button
              type="button"
              onClick={() => onPreviewCard(sortedCards[0], sortedCards)}
              className="h-8 px-3 rounded-lg bg-[#EEF4FF] hover:bg-[#DBEAFE] text-[#2563EB] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" strokeWidth={2.2} />
              <span>Xem trước</span>
            </button>
          )}
        </div>
      </div>

      {/* Compact Local Search & Sort Bar */}
      <div className="mt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="relative flex-1 min-w-0">
          <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={
              group?.isUnassigned
                ? 'Tìm kiếm trong kho thẻ lẻ...'
                : 'Tìm kiếm thẻ trong chủ đề...'
            }
            aria-label="Tìm kiếm thẻ trong chủ đề"
            className="w-full h-9 pl-9 pr-8 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[12.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-[#94A3B8] hover:text-[#0F172A] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="relative sm:w-[165px] shrink-0">
          <ArrowUpDown className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            value={sortMode}
            onChange={(e) => onSortModeChange(e.target.value as CardListSortMode)}
            aria-label="Sắp xếp danh sách thẻ"
            className="w-full h-9 pl-9 pr-7 rounded-xl border border-[#E2E8F0] bg-white text-xs font-medium text-[#0F172A] focus:border-[#2563EB] focus:outline-none appearance-none cursor-pointer"
          >
            <option value="DEFAULT">Thứ tự gốc</option>
            <option value="TERM_AZ">Câu hỏi A → Z</option>
            <option value="TERM_ZA">Câu hỏi Z → A</option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-[#64748B] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* Cards List */}
      <div className="mt-3 space-y-2" ref={listContainerRef}>
        {isLoading ? (
          <div className="py-14 flex flex-col items-center justify-center gap-2">
            <div className="w-6 h-6 rounded-full border-2 border-[#2563EB] border-t-transparent animate-spin motion-reduce:animate-none" />
            <p className="text-xs font-medium text-[#64748B]">Đang tải danh sách thẻ...</p>
          </div>
        ) : pagedCards.length === 0 ? (
          <div className="py-12 px-4 rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC]/60 text-center">
            <p className="text-[13px] font-semibold text-[#0F172A]">
              Không tìm thấy thẻ học nào
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              {searchQuery.trim()
                ? 'Thử đổi từ khóa tìm kiếm khác.'
                : 'Chưa có thẻ học nào trong danh mục đang chọn.'}
            </p>
          </div>
        ) : (
          pagedCards.map((card, idx) => {
            const displayIndex = safePage * pageSize + idx + 1;
            const isMenuOpen = openMenuCardId === card.id;

            return (
              <article
                key={card.id}
                onClick={() => onPreviewCard(card, sortedCards)}
                className="relative rounded-xl border border-[#E2E8F0] bg-white hover:border-[#93C5FD] hover:bg-[#F8FAFC]/50 px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors duration-150 cursor-pointer"
              >
                {/* Left: Index Circle + Full Question Content */}
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <span className="w-6 h-6 rounded-full bg-[#EEF4FF] text-[#2563EB] text-[11px] font-bold inline-flex items-center justify-center shrink-0 mt-0.5">
                    {displayIndex}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-medium text-[#0F172A] leading-relaxed break-words">
                      <InlineCodeText text={card.term || '(Chưa có nội dung câu hỏi)'} />
                    </div>

                    {showSetTagInRow && card.setTitle && (
                      <span className="mt-1 inline-block text-[11px] font-medium text-[#2563EB]">
                        {card.setTitle}
                      </span>
                    )}
                  </div>
                </div>

                {/* Right: Compact Preview + More Actions */}
                <div
                  className="flex items-center gap-1 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => onPreviewCard(card, sortedCards)}
                    aria-label="Xem trước thẻ"
                    title="Xem trước mặt trước và mặt sau"
                    className="w-8 h-8 max-sm:w-10 max-sm:h-10 rounded-full bg-[#EEF4FF] hover:bg-[#DBEAFE] text-[#2563EB] inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 translate-x-[0.5px]" strokeWidth={2.2} />
                  </button>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setOpenMenuCardId(isMenuOpen ? null : card.id)}
                      aria-label="Thao tác với thẻ"
                      className="w-8 h-8 max-sm:w-10 max-sm:h-10 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] inline-flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <MoreVertical className="w-3.5 h-3.5" />
                    </button>

                    {isMenuOpen && (
                      <div className="absolute right-0 top-full mt-1 z-30 w-44 rounded-xl bg-white border border-[#E2E8F0] shadow-lg py-1">
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuCardId(null);
                            onPreviewCard(card, sortedCards);
                          }}
                          className="w-full px-3 py-1.5 text-left text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC] flex items-center gap-2 cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 text-[#2563EB]" />
                          <span>Xem trước thẻ</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuCardId(null);
                            onEditCard(card);
                          }}
                          className="w-full px-3 py-1.5 text-left text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC] flex items-center gap-2 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5 text-[#2563EB]" />
                          <span>Chỉnh sửa thẻ</span>
                        </button>

                        {card.setId && (
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuCardId(null);
                              onOpenSetDetail(card.setId!);
                            }}
                            className="w-full px-3 py-1.5 text-left text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC] flex items-center gap-2 cursor-pointer"
                          >
                            <FolderOpen className="w-3.5 h-3.5 text-[#64748B]" />
                            <span>Mở bộ thẻ gốc</span>
                          </button>
                        )}

                        <div className="my-1 border-t border-[#F1F5F9]" />

                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuCardId(null);
                            onDeleteCard(card);
                          }}
                          className="w-full px-3 py-1.5 text-left text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Xóa thẻ</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Compact Pagination Footer */}
      {totalElements > 0 && (
        <nav
          aria-label="Phân trang thẻ học"
          className="mt-3.5 pt-3 border-t border-[#F1F5F9] flex flex-col sm:flex-row items-center justify-between gap-2.5"
        >
          <span className="text-xs text-[#64748B]">
            Hiển thị {startItem} – {endItem} trong {totalElements} thẻ
          </span>

          <div className="flex items-center gap-1 flex-wrap justify-center">
            <button
              type="button"
              disabled={safePage <= 0}
              onClick={() => onPageChange(safePage - 1)}
              aria-label="Trang trước"
              className="w-7 h-7 max-sm:w-9 max-sm:h-9 rounded-lg border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#93C5FD] hover:text-[#0F172A] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            {pageTokens.map((token) => {
              if (token === 'ellipsis-left' || token === 'ellipsis-right') {
                return (
                  <span
                    key={token}
                    aria-hidden="true"
                    className="px-1 text-xs font-medium text-[#64748B] select-none"
                  >
                    ...
                  </span>
                );
              }

              const pageIdx = token - 1;
              const isActive = pageIdx === safePage;

              return (
                <button
                  key={token}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => onPageChange(pageIdx)}
                  className={clsx(
                    'min-w-[28px] h-7 max-sm:min-w-[36px] max-sm:h-9 px-2 rounded-lg text-xs inline-flex items-center justify-center transition-colors cursor-pointer',
                    isActive
                      ? 'bg-[#2563EB] border border-[#2563EB] text-white font-bold'
                      : 'bg-white border border-[#E2E8F0] text-[#334155] font-medium hover:border-[#93C5FD] hover:bg-[#F8FAFC]'
                  )}
                >
                  {token}
                </button>
              );
            })}

            <button
              type="button"
              disabled={safePage >= totalPages - 1}
              onClick={() => onPageChange(safePage + 1)}
              aria-label="Trang sau"
              className="w-7 h-7 max-sm:w-9 max-sm:h-9 rounded-lg border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#93C5FD] hover:text-[#0F172A] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </nav>
      )}
    </section>
  );
};
