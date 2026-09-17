import React from 'react';
import { Upload, Plus } from 'lucide-react';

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
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200">
      {/* Left: 2 Clean Management Tabs with Bottom Border Indicator */}
      <div className="flex items-center gap-6 -mb-px">
        <button
          type="button"
          onClick={() => onTabChange('SETS')}
          className={`flex items-center gap-2 pb-3 pt-1 text-sm transition-all cursor-pointer border-b-2 font-medium ${
            activeTab === 'SETS'
              ? 'border-blue-600 text-blue-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
          }`}
        >
          <span>Bộ đề trắc nghiệm</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-bold transition-colors ${
              activeTab === 'SETS' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'
            }`}
          >
            {totalSets}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('QUESTIONS')}
          className={`flex items-center gap-2 pb-3 pt-1 text-sm transition-all cursor-pointer border-b-2 font-medium ${
            activeTab === 'QUESTIONS'
              ? 'border-blue-600 text-blue-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
          }`}
        >
          <span>Kho câu hỏi lẻ</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-bold transition-colors ${
              activeTab === 'QUESTIONS' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'
            }`}
          >
            {totalQuestions}
          </span>
        </button>
      </div>

      {/* Right: Actions - Horizontal Single Row */}
      <div className="flex flex-wrap items-center gap-2.5 pb-2">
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
