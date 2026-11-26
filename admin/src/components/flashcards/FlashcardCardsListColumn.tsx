import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Search,
  X,
  MoreVertical,
  Pencil,
  Trash2,
  FolderOpen,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Plus,
  ArrowUpDown,
  Eye,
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
        ? `Tất cả thẻ — ${group.name}`
        : 'Danh sách thẻ';

  const showSetTagInRow = !activeSet && !group?.isUnassigned;

  return (
    <section
      aria-label="Danh sách thẻ học trong chủ đề"
      className="bg-white rounded-2xl border border-slate-300 shadow-sm flex flex-col min-w-0"
    >
      {/* Header + Toolbar */}
      <div className="px-4 pt-3.5 pb-3 border-b border-slate-200 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2 min-w-0">
            <h2 className="text-[15px] font-bold text-slate-900 truncate text-balance">
              {headerTitle}
            </h2>
            <span className="text-xs font-semibold text-slate-500 tabular-nums shrink-0">
              ({totalElements.toLocaleString('vi-VN')})
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {group?.isUnassigned && onCreateStandaloneCard && (
              <button
                type="button"
                onClick={onCreateStandaloneCard}
                className="h-8 pl-2.5 pr-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 hover:border-slate-400 text-slate-700 hover:text-slate-900 text-xs font-semibold inline-flex items-center gap-1.5 transition-[background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-blue-600" strokeWidth={2} />
                <span>Thêm thẻ lẻ</span>
              </button>
            )}

            {activeSet && (
              <button
                type="button"
                onClick={() => onOpenSetDetail(String(activeSet.id))}
                aria-label="Sửa chủ đề này"
                className="h-8 pl-2.5 pr-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 hover:border-slate-400 text-slate-700 hover:text-slate-900 text-xs font-medium inline-flex items-center gap-1.5 transition-[background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5 text-slate-500" strokeWidth={1.75} />
                <span>Sửa</span>
              </button>
            )}

            {sortedCards.length > 0 && (
              <button
                type="button"
                onClick={() => onPreviewCard(sortedCards[0], sortedCards)}
                className="h-8 pl-2.5 pr-3 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100/80 text-blue-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-[background-color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Xem trước</span>
              </button>
            )}
          </div>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={
                group?.isUnassigned
                  ? 'Tìm trong kho thẻ lẻ...'
                  : 'Tìm nội dung thẻ...'
              }
              aria-label="Tìm kiếm thẻ"
              className="w-full h-8 pl-8 pr-8 rounded-lg border border-slate-300 bg-slate-50/70 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:outline-none transition-colors duration-150"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 size-6 rounded inline-flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors duration-150 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            )}
          </div>

          <div className="relative sm:w-[156px] shrink-0">
            <ArrowUpDown
              className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.75}
            />
            <select
              value={sortMode}
              onChange={(e) => onSortModeChange(e.target.value as CardListSortMode)}
              aria-label="Sắp xếp danh sách thẻ"
              className="w-full h-8 pl-8 pr-7 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none appearance-none cursor-pointer"
            >
              <option value="DEFAULT">Thứ tự gốc</option>
              <option value="TERM_AZ">Câu hỏi A → Z</option>
              <option value="TERM_ZA">Câu hỏi Z → A</option>
            </select>
            <ChevronDown
              className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.75}
            />
          </div>
        </div>
      </div>

      {/* Bordered Rows List */}
      <div ref={listContainerRef} className="p-3 flex-1">
        {isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2">
            <div className="w-5 h-5 rounded-full border-2 border-blue-600 border-t-transparent animate-spin motion-reduce:animate-none" />
            <p className="text-xs text-slate-500">Đang tải danh sách thẻ...</p>
          </div>
        ) : pagedCards.length === 0 ? (
          <div className="py-10 px-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/50 text-center">
            <p className="text-[13px] font-semibold text-slate-800">
              {searchQuery.trim() ? 'Không khớp kết quả nào' : 'Chưa có thẻ học'}
            </p>
            <p className="mt-1 text-xs text-slate-500 text-pretty">
              {searchQuery.trim()
                ? 'Thử từ khóa ngắn gọn hơn.'
                : 'Danh mục đang chọn chưa có thẻ nào.'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {pagedCards.map((card, idx) => {
              const displayIndex = safePage * pageSize + idx + 1;
              const isMenuOpen = openMenuCardId === card.id;

              return (
                <article
                  key={card.id}
                  onClick={() => onPreviewCard(card, sortedCards)}
                  className="group relative rounded-xl border border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50/60 px-3.5 py-2.5 flex items-start justify-between gap-3 transition-colors duration-150 cursor-pointer"
                >
                  {/* Left: Tabular Number + Term */}
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <span className="w-6 pt-0.5 text-right text-xs font-semibold text-slate-400 tabular-nums select-none shrink-0">
                      {displayIndex}.
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="text-[13.5px] font-medium text-slate-900 leading-relaxed break-words text-pretty">
                        <InlineCodeText text={card.term || '(Trống mặt trước)'} />
                      </div>

                      {showSetTagInRow && card.setTitle && (
                        <p className="mt-0.5 text-xs text-slate-500">
                          Chủ đề: <span className="font-medium text-slate-700">{card.setTitle}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right: Context Menu */}
                  <div
                    className="relative shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenMenuCardId(isMenuOpen ? null : card.id)}
                      aria-label="Tùy chọn thẻ"
                      className="relative size-7 after:absolute after:-inset-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 inline-flex items-center justify-center transition-colors duration-150 cursor-pointer"
                    >
                      <MoreVertical className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>

                    {isMenuOpen && (
                      <div className="absolute right-0 top-full mt-1 z-30 w-40 rounded-xl bg-white border border-slate-300 shadow-lg p-1">
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuCardId(null);
                            onPreviewCard(card, sortedCards);
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg text-left text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center gap-2 transition-colors duration-150 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-slate-500" strokeWidth={1.75} />
                          <span>Xem trước</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuCardId(null);
                            onEditCard(card);
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg text-left text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center gap-2 transition-colors duration-150 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5 text-slate-500" strokeWidth={1.75} />
                          <span>Chỉnh sửa</span>
                        </button>

                        {card.setId && (
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuCardId(null);
                              onOpenSetDetail(card.setId!);
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg text-left text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center gap-2 transition-colors duration-150 cursor-pointer"
                          >
                            <FolderOpen className="w-3.5 h-3.5 text-slate-500" strokeWidth={1.75} />
                            <span>Mở chủ đề gốc</span>
                          </button>
                        )}

                        <div className="my-1 border-t border-slate-200" />

                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuCardId(null);
                            onDeleteCard(card);
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg text-left text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors duration-150 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                          <span>Xóa thẻ</span>
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Pagination Footer */}
      {totalElements > 0 && (
        <nav
          aria-label="Phân trang thẻ học"
          className="px-4 py-2.5 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2.5"
        >
          <span className="text-xs text-slate-500 tabular-nums">
            {startItem}–{endItem} / {totalElements.toLocaleString('vi-VN')} thẻ
          </span>

          <div className="flex items-center gap-1 flex-wrap justify-center">
            <button
              type="button"
              disabled={safePage <= 0}
              onClick={() => onPageChange(safePage - 1)}
              aria-label="Trang trước"
              className="size-8 rounded-lg border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center transition-[background-color,color,transform] duration-150 ease-out active:not-disabled:scale-[0.96] cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>

            {pageTokens.map((token) => {
              if (token === 'ellipsis-left' || token === 'ellipsis-right') {
                return (
                  <span
                    key={token}
                    aria-hidden="true"
                    className="px-1 text-xs font-medium text-slate-400 select-none"
                  >
                    …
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
                    'min-w-[32px] h-8 px-2 rounded-lg text-xs tabular-nums inline-flex items-center justify-center transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer',
                    isActive
                      ? 'bg-blue-600 border border-blue-600 text-white font-semibold'
                      : 'bg-white border border-slate-300 text-slate-700 font-medium hover:bg-slate-50'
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
              className="size-8 rounded-lg border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center transition-[background-color,color,transform] duration-150 ease-out active:not-disabled:scale-[0.96] cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>
        </nav>
      )}
    </section>
  );
};
