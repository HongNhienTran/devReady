import React from 'react';
import {
  ArrowLeft,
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
  isSidebarOpen: _isSidebarOpen,
  onOpenSidebar: _onOpenSidebar,
  onNavigateBack,
  title,
  topic: _topic,
  cardCount: _cardCount,
  onOpenImport,
  onOpenPicker,
  onSave,
  isSaving,
  isCreatingNewSet = false,
}) => {
  return (
    <header className="shrink-0 border-b border-slate-200 bg-white px-4 py-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
      {/* Left: Nút quay lại & Breadcrumb */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={onNavigateBack}
          className="flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition shadow-2xs cursor-pointer font-bold text-xs"
          title="Quay lại danh sách bộ thẻ"
        >
          <ArrowLeft className="h-4 w-4 text-slate-600 shrink-0" />
        </button>

        {/* Breadcrumb link */}
        <div className="flex items-center gap-1.5 text-xs">
          {/* Title */}
          <h3 className="text-sm font-bold text-slate-800">
            {title.trim() ? title : (isCreatingNewSet ? 'Tạo bộ Flashcard mới' : 'Chưa đặt tên')}
          </h3>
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