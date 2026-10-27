import React, { useState, useRef, useEffect } from 'react';
import {
  PanelLeftOpen,
  ChevronRight,
  ChevronDown,
  Library,
  Save,
  Upload,
} from 'lucide-react';
import { FlashcardSetItem } from '@/types';

interface FlashcardSetDetailHeaderProps {
  isSidebarOpen: boolean;
  onOpenSidebar: () => void;
  onNavigateBack: () => void;
  title: string;
  topic: string;
  cardCount: number;
  allSets: FlashcardSetItem[];
  currentSetId: string | undefined;
  onSelectSet: (id: string) => void;
  onOpenImport: () => void;
  onOpenPicker: () => void;
  onAddCard?: () => void;
  onSave: () => void;
  isSaving: boolean;
  isCreatingNewSet?: boolean;
}

export const FlashcardSetDetailHeader: React.FC<FlashcardSetDetailHeaderProps> = ({
  isSidebarOpen,
  onOpenSidebar,
  onNavigateBack,
  title,
  topic,
  cardCount,
  allSets,
  currentSetId,
  onSelectSet,
  onOpenImport,
  onOpenPicker,
  onSave,
  isSaving,
  isCreatingNewSet = false,
}) => {
  const [isSwitcherDropdownOpen, setIsSwitcherDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Lắng nghe sự kiện click ra ngoài để đóng dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsSwitcherDropdownOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header className="shrink-0 border-b border-slate-200 bg-white px-4 py-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
      {/* Left: Sidebar Toggle, Breadcrumb & Quick Switcher */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={onOpenSidebar}
          className={`flex items-center gap-1.5 h-8 px-2.5 rounded-lg border transition shadow-2xs cursor-pointer ${
            isSidebarOpen
              ? 'border-blue-500 bg-blue-50 text-blue-700 font-bold'
              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-blue-600'
          }`}
          title={isSidebarOpen ? 'Đang mở danh sách kho bộ thẻ' : 'Mở danh sách kho bộ thẻ'}
        >
          <PanelLeftOpen className="h-4 w-4 text-blue-600 shrink-0" />
          <span className="text-xs font-bold hidden sm:inline">Kho thẻ</span>
        </button>

        {/* Breadcrumb link */}
        <div className="flex items-center gap-1.5 text-xs">
          <button
            onClick={onNavigateBack}
            className="font-medium text-slate-500 hover:text-blue-600 transition cursor-pointer"
          >
            Kho Flashcard
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-slate-300" />

          {/* Quick Switcher Dropdown hoặc Title */}
          <div className="relative" ref={dropdownRef}>
            {isCreatingNewSet ? (
              <h3 className="text-sm font-bold text-slate-800">
                {title.trim() ? title : 'Tạo bộ Flashcard mới'}
              </h3>
            ) : (
              <button
                type="button"
                onClick={() => setIsSwitcherDropdownOpen(!isSwitcherDropdownOpen)}
                className="flex items-center gap-1 text-sm font-semibold text-slate-700 hover:text-blue-600 transition cursor-pointer"
                title="Bấm để đổi nhanh bộ thẻ khác"
              >
                <span>{title || 'Chưa đặt tên'}</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>
            )}

            {isSwitcherDropdownOpen && !isCreatingNewSet && (
              <div className="absolute left-0 top-full mt-1 w-64 max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xl z-30">
                <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Chuyển sang bộ khác:
                </p>
                {allSets.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setIsSwitcherDropdownOpen(false);
                      onSelectSet(s.id);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-left transition cursor-pointer ${
                      s.id === currentSetId
                        ? 'bg-blue-50 font-bold text-blue-700'
                        : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span className="truncate pr-2">{s.title}</span>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      {s.total || s.cardsCount || 0} thẻ
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Status Tags */}
          <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 border border-blue-100">
            {topic}
          </span>

          <span
            className={`flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold ${
              cardCount >= 5
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-amber-50 text-amber-700 border border-amber-200'
            }`}
          >
            {cardCount >= 5 ? `${cardCount} thẻ` : `Thiếu ${5 - cardCount} thẻ`}
          </span>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Pick from Pool */}
        <button
          type="button"
          onClick={onOpenPicker}
          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 shadow-2xs whitespace-nowrap transition cursor-pointer"
        >
          <Library className="h-3.5 w-3.5 text-blue-600 shrink-0" />
          <span>Kho thẻ lẻ</span>
        </button>

        {/* Import from file */}
        <button
          type="button"
          onClick={onOpenImport}
          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 shadow-2xs whitespace-nowrap transition cursor-pointer"
        >
          <Upload className="h-3.5 w-3.5 text-blue-600 shrink-0" />
          <span>Nhập từ file</span>
        </button>

        {/* Save */}
        <button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white shadow-xs whitespace-nowrap transition disabled:opacity-50 cursor-pointer"
        >
          <Save className="h-3.5 w-3.5 shrink-0" />
          <span>{isSaving ? 'Đang lưu...' : isCreatingNewSet ? 'Tạo bộ thẻ' : 'Lưu thay đổi'}</span>
        </button>
      </div>
    </header>
  );
};