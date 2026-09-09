import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  CheckCircle2,
  Clock,
  Award,
  HelpCircle,
  Eye,
  Edit3,
  Settings,
  Library,
  Upload,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface QuizSetDetailHeaderProps {
  title: string;
  topic: string;
  level?: string;
  targetPosition?: string;
  durationMinutes: number;
  passingScore?: number;
  totalQuestions: number;
  activeTab: 'EDITOR' | 'PREVIEW' | 'SETTINGS';
  onTabChange: (tab: 'EDITOR' | 'PREVIEW' | 'SETTINGS') => void;
  onSave: () => void;
  isSaving: boolean;
  saveSuccess: boolean;
  onAddNewQuestion: () => void;
  onOpenPoolPicker: () => void;
  onOpenImport: () => void;
}

export const QuizSetDetailHeader: React.FC<QuizSetDetailHeaderProps> = ({
  title,
  topic,
  level,
  targetPosition,
  durationMinutes,
  passingScore = 70,
  totalQuestions,
  activeTab,
  onTabChange,
  onSave,
  isSaving,
  saveSuccess,
  onAddNewQuestion,
  onOpenPoolPicker,
  onOpenImport,
}) => {
  const navigate = useNavigate();

  return (
    <div className="bg-white border-b border-slate-200 p-5 space-y-4">
      {/* Top Row: Back button, Title & Save button */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/quizzes')}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition cursor-pointer border border-slate-200"
            title="Quay lại danh sách đề thi"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-md text-xs font-black bg-purple-50 text-purple-700 border border-purple-200/60">
                {topic}
              </span>
              {level && (
                <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                  {level}
                </span>
              )}
              {targetPosition && (
                <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-slate-50 text-slate-600 border border-slate-100">
                  {targetPosition.replace(/_/g, ' ')}
                </span>
              )}
            </div>
            <h1 className="text-lg sm:text-xl font-black text-slate-900 leading-tight">
              {title || 'Chi Tiết Bộ Đề Thi Trắc Nghiệm'}
            </h1>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex flex-wrap items-center gap-2 self-end lg:self-auto">
          <Button
            variant="secondary"
            size="sm"
            onClick={onAddNewQuestion}
            className="h-9 text-xs font-bold border-purple-200 bg-purple-50 hover:bg-purple-100 text-purple-700"
          >
            + Thêm Câu Hỏi
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={onOpenPoolPicker}
            leftIcon={<Library className="w-3.5 h-3.5 text-purple-600" />}
            className="h-9 text-xs font-bold border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
          >
            Chọn từ Kho
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={onOpenImport}
            leftIcon={<Upload className="w-3.5 h-3.5" />}
            className="h-9 text-xs font-semibold border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
          >
            Nhập File
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={onSave}
            disabled={isSaving}
            leftIcon={
              saveSuccess ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              ) : (
                <Save className="w-4 h-4" />
              )
            }
            className={`h-9 text-xs font-bold transition-all shadow-md ${
              saveSuccess
                ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20'
                : 'bg-purple-600 hover:bg-purple-700 shadow-purple-500/20'
            }`}
          >
            {isSaving ? 'Đang lưu...' : saveSuccess ? 'Đã Lưu Thành Công!' : 'Lưu Thay Đổi'}
          </Button>
        </div>
      </div>

      {/* Meta Specs & Navigation Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onTabChange('EDITOR')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'EDITOR'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Soạn Câu Hỏi ({totalQuestions})</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('PREVIEW')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'PREVIEW'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Xem Trước Bài Thi</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('SETTINGS')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'SETTINGS'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Cài Đặt Đề Thi</span>
          </button>
        </div>

        {/* Quick Specs */}
        <div className="flex items-center gap-4 text-xs font-bold text-slate-600">
          <span className="flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-purple-600" /> {totalQuestions} câu hỏi
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-blue-600" /> {durationMinutes} phút
          </span>
          <span className="flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-emerald-600" /> Chuẩn đạt {passingScore}%
          </span>
        </div>
      </div>
    </div>
  );
};
