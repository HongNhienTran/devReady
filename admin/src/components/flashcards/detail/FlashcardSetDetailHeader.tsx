import React from 'react';
import {
  PanelLeftOpen,
  ChevronRight,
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
  allSets?: FlashcardSetItem[];
  currentSetId?: string | undefined;
  onSelectSet?: (id: string) => void;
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
  onOpenImport,
  onOpenPicker,
  onSave,
  isSaving,
  isCreatingNewSet = false,
}) => {
  return (
    <header className="shrink-0 border-b border-slate-200 bg-white px-4 py-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
      {/* Left: Sidebar Toggle & Breadcrumb */}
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

          {/* Title */}
          <h3 className="text-sm font-bold text-slate-800">
            {title.trim() ? title : (isCreatingNewSet ? 'Tạo bộ Flashcard mới' : 'Chưa đặt tên')}
          </h3>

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