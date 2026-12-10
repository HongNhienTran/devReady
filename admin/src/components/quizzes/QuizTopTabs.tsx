import React from 'react';
import { Upload, Plus } from 'lucide-react';
import { TabDropdown, TabDropdownItem } from '@/components/ui/TabDropdown';

interface QuizTopTabsProps {
  activeTab: 'SETS' | 'QUESTIONS';
  onTabChange: (tab: 'SETS' | 'QUESTIONS') => void;
  totalSets: number;
  totalQuestions: number;
  onRefresh: () => void;
  onCreateSet: () => void;
  onCreateQuestion: () => void;
  onOpenImport: () => void;
}

export const QuizTopTabs: React.FC<QuizTopTabsProps> = ({
  activeTab,
  onTabChange,
  totalSets,
  totalQuestions,
  onCreateSet,
  onCreateQuestion,
  onOpenImport,
}) => {
  const tabItems: TabDropdownItem<'SETS' | 'QUESTIONS'>[] = [
    { id: 'SETS', label: 'Bộ đề trắc nghiệm', count: totalSets },
    { id: 'QUESTIONS', label: 'Kho câu hỏi lẻ', count: totalQuestions },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {/* Left: Dropdown Switcher */}
      <TabDropdown items={tabItems} activeId={activeTab} onChange={onTabChange} />

      {/* Right: Actions - Horizontal Single Row */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Import File Button */}
        <button
          type="button"
          onClick={onOpenImport}
          className="inline-flex items-center gap-2 h-9 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs whitespace-nowrap transition cursor-pointer"
        >
          <Upload className="h-3.5 w-3.5 text-blue-600 shrink-0" />
          <span>Nhập từ file</span>
        </button>

        {/* Create Button */}
        {activeTab === 'SETS' ? (
          <button
            type="button"
            onClick={onCreateSet}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white shadow-2xs whitespace-nowrap transition cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" />
            <span>Tạo bộ đề mới</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onCreateQuestion}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white shadow-2xs whitespace-nowrap transition cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" />
            <span>Thêm câu hỏi lẻ</span>
          </button>
        )}
      </div>
    </div>
  );
};
