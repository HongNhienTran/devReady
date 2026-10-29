import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  BookOpen,
  FileText,
  Clock,
  Award,
  MoreHorizontal,
  Pencil,
  Eye,
  Settings,
  Upload,
  BarChart2,
  Plus,
  ChevronDown,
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
  onAddNewQuestion: () => void;
  onOpenPoolPicker: () => void;
  onOpenImport: () => void;
}

export const QuizSetDetailHeader: React.FC<QuizSetDetailHeaderProps> = ({
  onOpenSidebar,
  onNavigateBack,
  title = '',
  topic = 'TypeScript',
  totalQuestions = 0,
  durationMinutes = 45,
  passingScore = 70,
  activeTab,
  onTabChange,
  onAddNewQuestion,
  onOpenPoolPicker,
  onOpenImport,
}) => {
  const [isAddDropdownOpen, setIsAddDropdownOpen] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  const addDropdownRef = useRef<HTMLDivElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        addDropdownRef.current &&
        !addDropdownRef.current.contains(e.target as Node)
      ) {
        setIsAddDropdownOpen(false);
      }
      if (
        moreMenuRef.current &&
        !moreMenuRef.current.contains(e.target as Node)
      ) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const displayTitle = (typeof title === 'string' && title.trim())
    ? title.trim()
    : 'Bộ đề trắc nghiệm';

  return (
    <div className="space-y-4">
      {/* 1. Top Breadcrumb Bar */}
      <div className="flex items-center gap-2 text-xs">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold shadow-2xs transition cursor-pointer"
          title="Mở kho đề"
        >
          <ChevronLeft className="h-3.5 w-3.5 text-slate-500 shrink-0" />
          <BookOpen className="h-3.5 w-3.5 text-blue-600 shrink-0" />
        </button>

        <button
          type="button"
          onClick={onOpenSidebar}
          className="font-medium text-slate-500 hover:text-blue-600 transition cursor-pointer"
        >
          Kho đề
        </button>
        <ChevronRight className="h-3 w-3 text-slate-400 shrink-0" />

        <button
          type="button"
          onClick={onNavigateBack}
          className="font-medium text-slate-500 hover:text-blue-600 transition cursor-pointer"
        >
          Ngân hàng đề Quiz
        </button>
        <ChevronRight className="h-3 w-3 text-slate-400 shrink-0" />

        <span className="font-bold text-slate-900 truncate max-w-sm sm:max-w-lg">
          {displayTitle}
        </span>
      </div>

      {/* 2. Hero Set Overview Card */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        {/* Left: Icon, Title, Subtitle, Topic */}
        <div className="flex items-start gap-4">
          <div className="w-13 h-13 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100/80 shadow-2xs">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
              {displayTitle}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Quản lý nội dung và cấu hình bộ đề trắc nghiệm
            </p>

          </div>
        </div>

        {/* Right: 3 Metric Stat Boxes + More Options button */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Metric 1: Câu hỏi */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-3 px-4 min-w-[115px] sm:min-w-[125px] shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 mb-1">
              <FileText className="w-4 h-4 text-blue-600" />
              <span>Câu hỏi</span>
            </div>
            <div className="text-xl font-bold text-slate-900">
              {totalQuestions}
            </div>
          </div>

          {/* Metric 2: Thời lượng */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-3 px-4 min-w-[115px] sm:min-w-[125px] shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 mb-1">
              <Clock className="w-4 h-4 text-blue-600" />
              <span>Thời lượng</span>
            </div>
            <div className="text-xl font-bold text-slate-900">
              {durationMinutes} phút
            </div>
          </div>

          {/* Metric 3: Chuẩn đạt */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-3 px-4 min-w-[115px] sm:min-w-[125px] shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 mb-1">
              <Award className="w-4 h-4 text-emerald-600" />
              <span>Chuẩn đạt</span>
            </div>
            <div className="text-xl font-bold text-slate-900">
              {passingScore}%
            </div>
          </div>

          {/* More options (···) */}
          <div ref={moreMenuRef} className="relative">

            {isMoreMenuOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-48 rounded-xl border border-slate-200 bg-white shadow-lg py-1 z-30 animate-fadeIn">
                <button
                  type="button"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    onTabChange('SETTINGS');
                  }}
                  className="w-full px-3 py-2 text-left text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5 text-slate-500" />
                  <span>Cài đặt bộ đề</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    onTabChange('PREVIEW');
                  }}
                  className="w-full px-3 py-2 text-left text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-slate-500" />
                  <span>Xem trước đề thi</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. Horizontal Tab Navigation & Action Bar */}
      <div className="rounded-2xl border border-slate-200/90 bg-white px-3 sm:px-5 flex items-center justify-between gap-4 shadow-2xs overflow-x-auto">
        {/* Left: View Tabs */}
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => onTabChange('EDITOR')}
            className={`flex items-center gap-2 py-3.5 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap ${activeTab === 'EDITOR'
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
            className={`flex items-center gap-2 py-3.5 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap ${activeTab === 'PREVIEW'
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
            className={`flex items-center gap-2 py-3.5 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap ${activeTab === 'SETTINGS'
              ? 'text-blue-600 border-blue-600 font-bold'
              : 'text-slate-500 border-transparent hover:text-slate-800'
              }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Cài đặt đề thi</span>
          </button>
        </div>

        {/* Right: Action Buttons */}
        <div className="flex items-center gap-2.5 py-2">
          <button
            type="button"
            onClick={onOpenImport}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs transition cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5 text-blue-600" />
            <span>Nhập file</span>
          </button>

          <button
            type="button"
            onClick={onOpenPoolPicker}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs transition cursor-pointer whitespace-nowrap"
          >
            <BarChart2 className="w-3.5 h-3.5 text-blue-600" />
            <span>Chọn từ kho</span>
          </button>

          {/* Add Question Button with Dropdown Chevron */}
          <div ref={addDropdownRef} className="relative inline-flex items-center">
            <button
              type="button"
              onClick={onAddNewQuestion}
              className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-l-xl bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white shadow-xs transition cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm câu hỏi</span>
            </button>
            <button
              type="button"
              onClick={() => setIsAddDropdownOpen(!isAddDropdownOpen)}
              className="inline-flex items-center justify-center h-8 px-2 rounded-r-xl bg-blue-700 hover:bg-blue-800 text-white border-l border-blue-500 shadow-xs transition cursor-pointer"
              title="Lựa chọn thêm câu hỏi"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {isAddDropdownOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-52 rounded-xl border border-slate-200 bg-white shadow-lg py-1 z-30 animate-fadeIn">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddDropdownOpen(false);
                    onAddNewQuestion();
                  }}
                  className="w-full px-3 py-2 text-left text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-600 flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm câu hỏi mới</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddDropdownOpen(false);
                    onOpenPoolPicker();
                  }}
                  className="w-full px-3 py-2 text-left text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-600 flex items-center gap-2 cursor-pointer"
                >
                  <BarChart2 className="w-3.5 h-3.5" />
                  <span>Chọn từ kho câu hỏi</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddDropdownOpen(false);
                    onOpenImport();
                  }}
                  className="w-full px-3 py-2 text-left text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-600 flex items-center gap-2 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Nhập từ file Excel / JSON</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
