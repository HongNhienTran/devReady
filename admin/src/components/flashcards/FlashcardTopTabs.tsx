import React from 'react';
import { Upload, Plus } from 'lucide-react';
import { TabDropdown, TabDropdownItem } from '@/components/ui/TabDropdown';

interface FlashcardTopTabsProps {
  activeTab: 'SETS' | 'CARDS';
  onTabChange: (tab: 'SETS' | 'CARDS') => void;
  totalSets: number;
  totalCards: number;
  onOpenImportModal: () => void;
  onOpenCreateSetModal: () => void;
  onAddNewCard?: () => void;
}

export const FlashcardTopTabs: React.FC<FlashcardTopTabsProps> = ({
  activeTab,
  onTabChange,
  totalSets,
  totalCards,
  onOpenImportModal,
  onOpenCreateSetModal,
  onAddNewCard,
}) => {
  const tabItems: TabDropdownItem<'SETS' | 'CARDS'>[] = [
    { id: 'SETS', label: 'Bộ thẻ Flashcard', count: totalSets },
    { id: 'CARDS', label: 'Kho thẻ lẻ', count: totalCards },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {/* Left: Dropdown Switcher */}
      <TabDropdown items={tabItems} activeId={activeTab} onChange={onTabChange} />

      {/* Right: Actions */}
      <div className="flex flex-wrap items-center gap-2.5">
        {activeTab === 'SETS' ? (
          <>
            {/* Import File Button */}
            <button
              type="button"
              onClick={onOpenImportModal}
              className="inline-flex items-center gap-2 h-9 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs whitespace-nowrap transition cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5 text-blue-600 shrink-0" />
              <span>Nhập từ file</span>
            </button>

            {/* Create Set Button */}
            <button
              type="button"
              onClick={onOpenCreateSetModal}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white shadow-2xs whitespace-nowrap transition cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 shrink-0" />
              <span>Tạo bộ thẻ mới</span>
            </button>
          </>
        ) : (
          /* Nút Thêm thẻ mới khi ở Tab Kho thẻ lẻ (vị trí tương ứng với Tạo bộ mới) */
          onAddNewCard && (
            <button
              type="button"
              onClick={onAddNewCard}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white shadow-2xs whitespace-nowrap transition cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 shrink-0" />
              <span>Thêm thẻ mới</span>
            </button>
          )
        )}
      </div>
    </div>
  );
};
