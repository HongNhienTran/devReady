import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  BookOpen,
  ListOrdered,
  Clock,
  Award,
  Pencil,
  Eye,
  Settings,
} from 'lucide-react';

interface QuizSetDetailHeaderProps {
  onOpenSidebar: () => void;
  onNavigateBack: () => void;
  title: string;
  topic?: string;
  totalQuestions: number;
  durationMinutes: number;
  passingScore: number;
  activeTab: 'EDITOR' | 'PREVIEW' | 'SETTINGS';
  onTabChange: (tab: 'EDITOR' | 'PREVIEW' | 'SETTINGS') => void;
}

export const QuizSetDetailHeader: React.FC<QuizSetDetailHeaderProps> = ({
  onOpenSidebar,
  onNavigateBack,
  title,
  topic = 'TypeScript',
  totalQuestions,
  durationMinutes,
  passingScore,
  activeTab,
  onTabChange,
}) => {
  return (
    <div className="space-y-4">
      {/* 1. Top Navigation Bar: Button Kho de + Single Breadcrumb */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs transition cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4 text-slate-500 shrink-0" />
          <span>Kho đề</span>
        </button>

        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={onNavigateBack}
            className="font-medium text-slate-500 hover:text-blue-600 transition cursor-pointer"
          >
            Ngân hàng đề Quiz
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span className="font-bold text-slate-900 line-clamp-1">
            {title.trim() ? title : 'Trắc nghiệm TypeScript – Nâng cao'}
          </span>
        </div>
      </div>

      {/* 2. Hero Set Overview Card */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        {/* Left: Icon, Title, Subtitle, Topic badge */}
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
              {title.trim() ? title : 'Trắc nghiệm TypeScript – Nâng cao'}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Quản lý nội dung và cấu hình bộ đề trắc nghiệm
            </p>
            <div className="mt-2.5 flex items-center gap-2">
              <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 border border-blue-100">
                {topic}
              </span>
            </div>
          </div>
        </div>

        {/* Right: 3 Metric Stat Boxes */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Box 1: Câu hỏi */}
          <div className="rounded-xl border border-slate-200/80 bg-white p-3 px-4 min-w-[110px] sm:min-w-[125px] shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 mb-1">
              <ListOrdered className="w-3.5 h-3.5 text-blue-600" />
              <span>Câu hỏi</span>
            </div>
            <div className="text-xl font-bold text-slate-900">
              {totalQuestions}
            </div>
          </div>

          {/* Box 2: Thời lượng */}
          <div className="rounded-xl border border-slate-200/80 bg-white p-3 px-4 min-w-[110px] sm:min-w-[125px] shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs font-medium text-blue-600 mb-1">
              <Clock className="w-3.5 h-3.5" />
              <span>Thời lượng</span>
            </div>
            <div className="text-xl font-bold text-slate-900">
              {durationMinutes} phút
            </div>
          </div>

          {/* Box 3: Chuẩn đạt */}
          <div className="rounded-xl border border-slate-200/80 bg-white p-3 px-4 min-w-[110px] sm:min-w-[125px] shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 mb-1">
              <Award className="w-3.5 h-3.5" />
              <span>Chuẩn đạt</span>
            </div>
            <div className="text-xl font-bold text-slate-900">
              {passingScore}%
            </div>
          </div>
        </div>
      </div>

      {/* 3. Horizontal Tab Navigation Bar */}
      <div className="rounded-2xl border border-slate-200/90 bg-white px-2 sm:px-4 flex items-center shadow-2xs overflow-x-auto">
        <button
          type="button"
          onClick={() => onTabChange('EDITOR')}
          className={`flex items-center gap-2 px-4 sm:px-6 py-3.5 text-xs font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'EDITOR'
              ? 'text-blue-600 border-blue-600 font-bold'
              : 'text-slate-500 border-transparent hover:text-slate-800'
          }`}
        >
          <Pencil className="w-3.5 h-3.5" />
          <span>Soạn câu hỏi ({totalQuestions})</span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('PREVIEW')}
          className={`flex items-center gap-2 px-4 sm:px-6 py-3.5 text-xs font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'PREVIEW'
              ? 'text-blue-600 border-blue-600 font-bold'
              : 'text-slate-500 border-transparent hover:text-slate-800'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Xem trước</span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('SETTINGS')}
          className={`flex items-center gap-2 px-4 sm:px-6 py-3.5 text-xs font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'SETTINGS'
              ? 'text-blue-600 border-blue-600 font-bold'
              : 'text-slate-500 border-transparent hover:text-slate-800'
          }`}
        >
          <Settings className="w-3.5 h-3.5" />
          <span>Cài đặt đề thi</span>
        </button>
      </div>
    </div>
  );
};
