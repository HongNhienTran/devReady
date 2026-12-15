import React, { useRef, useEffect } from 'react';
import { PanelLeftClose, Plus, Search } from 'lucide-react';
import { FlashcardSetItem } from '@/types';

interface FlashcardSetDetailSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  allSets: FlashcardSetItem[];
  isLoading: boolean;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  currentSetId: string | undefined;
  onSelectSet: (id: string) => void;
  onOpenQuickCreate: () => void;
}

export const FlashcardSetDetailSidebar: React.FC<FlashcardSetDetailSidebarProps> = ({
  isOpen,
  onClose,
  allSets,
  isLoading,
  searchQuery,
  onSearchChange,
  currentSetId,
  onSelectSet,
  onOpenQuickCreate,
}) => {
  const sidebarRef = useRef<HTMLDivElement>(null);

  // Lắng nghe sự kiện click ra ngoài và phím Escape để tự thu gọn sidebar
  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (sidebarRef.current && !sidebarRef.current.contains(event.target as Node)) {
        onClose();
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    const timer = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('keydown', handleKeyDown);
    }, 50);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const filteredSets = allSets.filter((s) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return s.title.toLowerCase().includes(q) || (s.topic && s.topic.toLowerCase().includes(q));
  });

  return (
    <>
      {/* Backdrop mờ phía sau khi sidebar mở */}
      {isOpen && (
        <div
          className="absolute inset-0 z-40 bg-slate-900/15 backdrop-blur-[1px] transition-opacity duration-300"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Floating Drawer Sidebar */}
      <aside
        ref={sidebarRef}
        className={`absolute top-0 bottom-0 left-0 z-50 w-72 sm:w-80 border-r border-slate-300 bg-white shadow-2xl flex flex-col overflow-hidden transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full pointer-events-none'
        }`}
      >
        {/* Sidebar Header */}
        <div className="border-b border-slate-200 p-2.5 px-3 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              title="Thu gọn danh sách kho bộ thẻ"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200 hover:text-blue-600 transition cursor-pointer"
            >
              <PanelLeftClose className="h-4 w-4 text-blue-600" />
            </button>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Kho Flashcard
            </span>
            <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700">
              {allSets.length}
            </span>
          </div>

          <button
            onClick={() => {
              onOpenQuickCreate();
              onClose();
            }}
            title="Tạo bộ thẻ mới"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {/* Sidebar Search */}
        <div className="p-2 border-b border-slate-100">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Tìm nhanh bộ thẻ..."
              className="w-full rounded-lg border border-slate-300 bg-slate-50/60 pl-8 pr-2.5 py-1 text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Sets List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-1.5">
          {isLoading ? (
            <div className="flex h-32 items-center justify-center text-xs text-slate-400">
              Đang tải danh sách...
            </div>
          ) : filteredSets.length === 0 ? (
            <div className="flex h-32 items-center justify-center text-xs text-slate-400">
              Không có bộ thẻ nào
            </div>
          ) : (
            filteredSets.map((s) => {
              const isCurrent = s.id === currentSetId;
              const cardCount = s.total || s.cardsCount || 0;
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    onSelectSet(s.id);
                    onClose();
                  }}
                  className={`flex w-full flex-col text-left rounded-xl p-2.5 transition cursor-pointer ${
                    isCurrent
                      ? 'bg-blue-50/90 border border-blue-200 text-blue-950 font-bold shadow-xs'
                      : 'hover:bg-slate-50/80 text-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5 mb-1">
                    <span
                      className={`rounded px-1.5 py-0.2 text-[10px] font-bold ${
                        isCurrent ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {s.topic || 'IT'}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">{cardCount} thẻ</span>
                  </div>
                  <p className="text-xs line-clamp-1 leading-snug">{s.title}</p>
                </button>
              );
            })
          )}
        </div>
      </aside>
    </>
  );
};
