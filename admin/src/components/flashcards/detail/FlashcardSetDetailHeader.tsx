import React, { useState } from 'react';
import {
  PanelLeftOpen,
  ChevronRight,
  ChevronDown,
  Download,
  Upload,
  Library,
  Plus,
  Save,
  FileSpreadsheet,
  FileText,
  Code,
} from 'lucide-react';
import { FlashcardSetItem } from '@/types';
import {
  downloadFlashcardsCsv,
  downloadFlashcardsXlsx,
  downloadFlashcardsJson,
} from '@/utils/flashcardTemplateUtils';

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
  onAddCard: () => void;
  onSave: () => void;
  isSaving: boolean;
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
  onAddCard,
  onSave,
  isSaving,
}) => {
  const [isSwitcherDropdownOpen, setIsSwitcherDropdownOpen] = useState(false);
  const [showTemplateDropdown, setShowTemplateDropdown] = useState(false);

  return (
    <header className="shrink-0 border-b border-slate-200 bg-white px-4 py-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
      {/* Left: Sidebar Toggle, Breadcrumb & Quick Switcher */}
      <div className="flex items-center gap-2 flex-wrap">
        {!isSidebarOpen && (
          <button
            onClick={onOpenSidebar}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition shadow-2xs cursor-pointer"
            title="Mở danh sách kho bộ thẻ"
          >
            <PanelLeftOpen className="h-4 w-4 text-blue-600" />
          </button>
        )}

        {/* Breadcrumb link */}
        <div className="flex items-center gap-1.5 text-xs">
          <button
            onClick={onNavigateBack}
            className="font-medium text-slate-500 hover:text-blue-600 transition cursor-pointer"
          >
            Kho Flashcard
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-slate-300" />

          {/* Quick Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsSwitcherDropdownOpen(!isSwitcherDropdownOpen)}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-1 text-xs font-bold text-slate-900 hover:bg-slate-100 transition max-w-[260px] truncate cursor-pointer"
            >
              <span className="truncate">{title || 'Chọn bộ thẻ...'}</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            </button>

            {isSwitcherDropdownOpen && (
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
            {cardCount >= 5 ? 'Đủ 5+ thẻ' : `Thiếu ${5 - cardCount} thẻ`}
          </span>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Template Download */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowTemplateDropdown(!showTemplateDropdown)}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs whitespace-nowrap transition cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-blue-600 shrink-0" />
            <span>Mẫu</span>
          </button>

          {showTemplateDropdown && (
            <div className="absolute right-0 top-full mt-1.5 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl z-20">
              <button
                onClick={() => {
                  downloadFlashcardsXlsx();
                  setShowTemplateDropdown(false);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition cursor-pointer"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
                Excel (.xlsx)
              </button>
              <button
                onClick={() => {
                  downloadFlashcardsCsv();
                  setShowTemplateDropdown(false);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5 text-blue-600" />
                CSV (.csv)
              </button>
              <button
                onClick={() => {
                  downloadFlashcardsJson();
                  setShowTemplateDropdown(false);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition cursor-pointer"
              >
                <Code className="h-3.5 w-3.5 text-amber-600" />
                JSON (.json)
              </button>
            </div>
          )}
        </div>

        {/* Import */}
        <button
          type="button"
          onClick={onOpenImport}
          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs whitespace-nowrap transition cursor-pointer"
        >
          <Upload className="h-3.5 w-3.5 text-blue-600 shrink-0" />
          <span>Import</span>
        </button>

        {/* Pick from Pool */}
        <button
          type="button"
          onClick={onOpenPicker}
          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs whitespace-nowrap transition cursor-pointer"
        >
          <Library className="h-3.5 w-3.5 text-blue-600 shrink-0" />
          <span>Kho thẻ lẻ</span>
        </button>

        {/* Add Card */}
        <button
          type="button"
          onClick={onAddCard}
          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-xl border border-blue-200 bg-blue-50/70 hover:bg-blue-100 text-xs font-semibold text-blue-700 shadow-2xs whitespace-nowrap transition cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5 shrink-0" />
          <span>Thêm thẻ</span>
        </button>

        {/* Save */}
        <button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white shadow-2xs whitespace-nowrap transition disabled:opacity-50 cursor-pointer"
        >
          <Save className="h-3.5 w-3.5 shrink-0" />
          <span>{isSaving ? 'Đang lưu...' : 'Lưu'}</span>
        </button>
      </div>
    </header>
  );
};
