import React from 'react';
import {
  Layers,
  HelpCircle,
  Plus,
  RefreshCw,
  Upload,
  Sparkles,
  FileQuestion,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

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
  onRefresh,
  onCreateSet,
  onCreateQuestion,
  onOpenImport,
}) => {
  return (
    <div className="space-y-6">
      {/* 1. Header Banner & Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 border border-purple-100 shadow-2xs">
              <FileQuestion className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Ngân Hàng Đề & Câu Hỏi Trắc Nghiệm IT
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                Quản lý toàn diện các bộ đề thi đánh giá năng lực phỏng vấn và ngân hàng câu hỏi trắc nghiệm kỹ thuật.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={onRefresh}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            className="border-slate-200 bg-white hover:bg-slate-50 text-slate-700 h-9 text-xs font-semibold shadow-xs"
          >
            Làm mới
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={onOpenImport}
            leftIcon={<Upload className="w-3.5 h-3.5 text-purple-600" />}
            className="border-purple-200 bg-purple-50/60 hover:bg-purple-100/80 text-purple-700 h-9 text-xs font-bold shadow-xs"
          >
            Nhập File (Excel/JSON)
          </Button>

          {activeTab === 'SETS' ? (
            <Button
              variant="primary"
              size="sm"
              onClick={onCreateSet}
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              className="h-9 text-xs font-bold bg-purple-600 hover:bg-purple-700 shadow-xs"
            >
              + Tạo Bộ Đề Mới
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              onClick={onCreateQuestion}
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              className="h-9 text-xs font-bold bg-purple-600 hover:bg-purple-700 shadow-xs"
            >
              + Thêm Câu Hỏi Lẻ
            </Button>
          )}
        </div>
      </div>

      {/* 2. Top Navigation Tabs */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b border-slate-200 pb-1">
        <div className="flex items-center gap-2">
          {/* Tab 1: Quản lý theo Bộ Đề */}
          <button
            type="button"
            onClick={() => onTabChange('SETS')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl font-bold text-sm transition-all cursor-pointer ${
              activeTab === 'SETS'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-500/20'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Quản Lý Theo Bộ Đề</span>
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-black ${
                activeTab === 'SETS'
                  ? 'bg-purple-700 text-purple-100'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {totalSets}
            </span>
          </button>

          {/* Tab 2: Kho Câu Hỏi Lẻ */}
          <button
            type="button"
            onClick={() => onTabChange('QUESTIONS')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl font-bold text-sm transition-all cursor-pointer ${
              activeTab === 'QUESTIONS'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-500/20'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>Kho Câu Hỏi Lẻ</span>
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-black ${
                activeTab === 'QUESTIONS'
                  ? 'bg-purple-700 text-purple-100'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {totalQuestions}
            </span>
          </button>
        </div>

        {/* Quick Hint / Stat */}
        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium px-2 py-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>
            {activeTab === 'SETS'
              ? 'Tổ chức thành các bài thi tính giờ hoàn chỉnh (EXAM / PRACTICE)'
              : 'Ngân hàng câu hỏi trắc nghiệm IT đa dạng để lắp ghép vào các đề thi'}
          </span>
        </div>
      </div>
    </div>
  );
};
