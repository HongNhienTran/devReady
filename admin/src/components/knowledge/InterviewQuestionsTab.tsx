import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  HelpCircle,
  Loader2,
  AlertCircle,
  Filter,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { AdminQuestionBankItem, AdminQuestionBankRequest } from '@/types';
import { adminQuestionBankService } from '@/services/adminQuestionBankService';
import { InterviewQuestionModal } from './InterviewQuestionModal';
import { InterviewQuestionCard } from './InterviewQuestionCard';

const POSITIONS = [
  { value: 'ALL', label: 'Tất cả vị trí' },
  { value: 'BACKEND_DEVELOPER', label: 'Backend' },
  { value: 'FRONTEND_DEVELOPER', label: 'Frontend' },
  { value: 'FULLSTACK_DEVELOPER', label: 'Fullstack' },
  { value: 'MOBILE_DEVELOPER', label: 'Mobile' },
  { value: 'DEVOPS_ENGINEER', label: 'DevOps' },
  { value: 'AI_ENGINEER', label: 'AI Engineer' },
  { value: 'QA_AUTOMATION', label: 'QA Automation' },
  { value: 'DATA_ENGINEER', label: 'Data Engineer' },
];

const LEVELS = [
  { value: 'ALL', label: 'Tất cả cấp bậc' },
  { value: 'INTERN', label: 'Intern' },
  { value: 'FRESHER', label: 'Fresher' },
  { value: 'CƠ BẢN', label: 'Cơ bản (Intern)' },
  { value: 'TRUNG BÌNH', label: 'Trung bình (Fresher)' },
];

const QUESTION_TYPES = [
  { value: 'ALL', label: 'Tất cả loại câu hỏi' },
  { value: 'TECHNICAL', label: 'Chuyên môn (Technical)' },
  { value: 'SITUATIONAL', label: 'Tình huống sự cố (Scenario)' },
  { value: 'BEHAVIORAL', label: 'Hành vi (STAR)' },
  { value: 'WARM_UP', label: 'Khởi động (Warm-up)' },
  { value: 'CODING', label: 'Lập trình / Live Code' },
];

export const InterviewQuestionsTab: React.FC = () => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<AdminQuestionBankItem[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPosition, setSelectedPosition] = useState('ALL');
  const [selectedLevel, setSelectedLevel] = useState('ALL');
  const [selectedType, setSelectedType] = useState('ALL');

  // Expanded card IDs
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<AdminQuestionBankItem | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const loadQuestions = useCallback(async (page = 0) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await adminQuestionBankService.getQuestions({
        search: searchTerm.trim() || undefined,
        position: selectedPosition !== 'ALL' ? selectedPosition : undefined,
        level: selectedLevel !== 'ALL' ? selectedLevel : undefined,
        questionType: selectedType !== 'ALL' ? selectedType : undefined,
        page,
        size: 15,
      });

      const pageData = res.data;
      const items = pageData?.content || pageData?.items || [];
      setQuestions(items);
      setTotalElements(pageData?.totalElements || 0);
      setTotalPages(pageData?.totalPages || 1);
      setCurrentPage(page);
    } catch (err: any) {
      console.error('Failed to load questions:', err);
      setError(err?.response?.data?.message || 'Không thể tải danh sách câu hỏi phỏng vấn.');
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm, selectedPosition, selectedLevel, selectedType]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadQuestions(0);
    }, 250);
    return () => clearTimeout(timer);
  }, [loadQuestions]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddNew = () => {
    navigate('/knowledge/questions/new');
  };

  const handleEdit = (q: AdminQuestionBankItem) => {
    navigate(`/knowledge/questions/${q.id}`);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa câu hỏi này khỏi ngân hàng câu hỏi?')) {
      return;
    }
    try {
      await adminQuestionBankService.delete(id);
      loadQuestions(currentPage);
    } catch (err: any) {
      console.error('Failed to delete question:', err);
      alert(err?.response?.data?.message || 'Xóa câu hỏi thất bại.');
    }
  };

  const handleSave = async (payload: AdminQuestionBankRequest, existingId?: string) => {
    setIsSaving(true);
    try {
      if (existingId) {
        await adminQuestionBankService.update(existingId, payload);
      } else {
        await adminQuestionBankService.create(payload);
      }
      setIsModalOpen(false);
      setEditingQuestion(null);
      loadQuestions(currentPage);
    } catch (err: any) {
      console.error('Failed to save question:', err);
      alert(err?.response?.data?.message || 'Lưu câu hỏi thất bại.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. Header Filter Bar */}
      <Card className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs space-y-3.5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm kiếm câu hỏi, từ khóa, chuyên mục..."
              className="w-full pl-9.5 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          {/* Add Question Button */}
          <Button
            type="button"
            onClick={handleAddNew}
            className="rounded-xl px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shrink-0 shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm câu hỏi mới</span>
          </Button>
        </div>

        {/* Filters Dropdown Row */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1 border-t border-slate-100">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold mr-1">
            <Filter className="w-3.5 h-3.5" />
            <span>Bộ lọc:</span>
          </div>

          {/* Position */}
          <select
            value={selectedPosition}
            onChange={(e) => setSelectedPosition(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            {POSITIONS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>

          {/* Level */}
          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            {LEVELS.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>

          {/* Question Type */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            {QUESTION_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>

          {/* Total Count Pill */}
          <div className="ml-auto text-xs font-semibold text-slate-500">
            Tìm thấy <strong className="text-blue-600">{totalElements}</strong> câu hỏi
          </div>
        </div>
      </Card>

      {/* 2. Questions List */}
      {isLoading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-500 text-sm">
          <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
          <span>Đang tải danh sách câu hỏi phỏng vấn...</span>
        </div>
      ) : error ? (
        <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm text-center flex items-center justify-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      ) : questions.length === 0 ? (
        <div className="py-16 text-center text-slate-500 space-y-2">
          <HelpCircle className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="font-bold text-slate-800">Không tìm thấy câu hỏi phù hợp</p>
          <p className="text-xs text-slate-400">
            Thử thay đổi bộ lọc tìm kiếm hoặc nhấn nút "Thêm câu hỏi mới" ở trên.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((q) => (
            <InterviewQuestionCard
              key={q.id}
              question={q}
              isExpanded={Boolean(expandedIds[q.id])}
              onToggleExpand={() => toggleExpand(q.id)}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pt-4 flex items-center justify-between text-xs text-slate-500">
              <span>
                Trang {currentPage + 1} / {totalPages} (Tổng số {totalElements} câu hỏi)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={currentPage === 0}
                  onClick={() => loadQuestions(currentPage - 1)}
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold"
                >
                  Trang trước
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={currentPage >= totalPages - 1}
                  onClick={() => loadQuestions(currentPage + 1)}
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold"
                >
                  Trang sau
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Modal Form */}
      <InterviewQuestionModal
        isOpen={isModalOpen}
        onClose={() => {
          if (!isSaving) {
            setIsModalOpen(false);
            setEditingQuestion(null);
          }
        }}
        question={editingQuestion}
        isSaving={isSaving}
        onSave={handleSave}
      />
    </div>
  );
};
