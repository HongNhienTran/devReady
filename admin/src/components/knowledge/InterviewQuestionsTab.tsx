import React, { useState, useEffect, useCallback, useRef } from 'react';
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
import { AdminQuestionBankItem } from '@/types';
import { adminQuestionBankService } from '@/services/adminQuestionBankService';
import { InterviewQuestionCard } from './InterviewQuestionCard';
import { QuestionBankPagination } from './QuestionBankPagination';

const PAGE_SIZE = 20;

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
  const listTopRef = useRef<HTMLDivElement>(null);

  const [questions, setQuestions] = useState<AdminQuestionBankItem[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Backend Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedPosition, setSelectedPosition] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedLevel, setSelectedLevel] = useState('ALL');
  const [selectedType, setSelectedType] = useState('ALL');
  const [availableCategories, setAvailableCategories] = useState<string[]>([]);

  // Lazy-loaded detail cache per question ID (chỉ tải sampleAnswer, codeExamples, expectedKeywords khi mở chi tiết)
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [detailById, setDetailById] = useState<Record<string, AdminQuestionBankItem>>({});
  const [loadingDetailIds, setLoadingDetailIds] = useState<Record<string, boolean>>({});
  const [detailErrorById, setDetailErrorById] = useState<Record<string, string | null>>({});

  // Tải danh sách danh mục cho bộ lọc Backend
  useEffect(() => {
    let active = true;
    adminQuestionBankService
      .getStats()
      .then((res) => {
        if (active && Array.isArray(res.data?.categories)) {
          setAvailableCategories(
            res.data.categories.filter((c): c is string => typeof c === 'string' && Boolean(c.trim()))
          );
        }
      })
      .catch(() => {
        // Bỏ qua nếu không tải được thống kê danh mục
      });
    return () => {
      active = false;
    };
  }, []);

  // Debounce từ khóa tìm kiếm trước khi gọi API phân trang ở Backend
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const loadQuestions = useCallback(
    async (page: number) => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await adminQuestionBankService.getQuestions({
          search: debouncedSearch || undefined,
          position: selectedPosition !== 'ALL' ? selectedPosition : undefined,
          category: selectedCategory !== 'ALL' ? selectedCategory : undefined,
          level: selectedLevel !== 'ALL' ? selectedLevel : undefined,
          questionType: selectedType !== 'ALL' ? selectedType : undefined,
          page,
          size: PAGE_SIZE,
        });

        const pageData = res.data;
        const items = pageData?.content || pageData?.items || [];
        setQuestions(items);
        setTotalElements(pageData?.totalElements || 0);
        setTotalPages(Math.max(1, pageData?.totalPages || 1));
        setCurrentPage(page);
      } catch (err: any) {
        console.error('Failed to load questions:', err);
        setError(err?.response?.data?.message || 'Không thể tải danh sách câu hỏi phỏng vấn.');
      } finally {
        setIsLoading(false);
      }
    },
    [debouncedSearch, selectedPosition, selectedCategory, selectedLevel, selectedType]
  );

  // Khi bộ lọc hoặc từ khóa tìm kiếm thay đổi, luôn tải lại từ trang đầu tiên (page = 0)
  useEffect(() => {
    loadQuestions(0);
  }, [loadQuestions]);

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 0 || nextPage >= totalPages || nextPage === currentPage) return;
    loadQuestions(nextPage);
    listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleToggleExpand = async (id: string) => {
    const willExpand = !expandedIds[id];
    setExpandedIds((prev) => ({ ...prev, [id]: willExpand }));

    if (!willExpand || detailById[id] || loadingDetailIds[id]) {
      return;
    }

    setLoadingDetailIds((prev) => ({ ...prev, [id]: true }));
    setDetailErrorById((prev) => ({ ...prev, [id]: null }));

    try {
      const res = await adminQuestionBankService.getById(id);
      if (res.data) {
        setDetailById((prev) => ({ ...prev, [id]: res.data }));
      }
    } catch (err: any) {
      setDetailErrorById((prev) => ({
        ...prev,
        [id]: err?.response?.data?.message || 'Không thể tải chi tiết câu hỏi.',
      }));
    } finally {
      setLoadingDetailIds((prev) => ({ ...prev, [id]: false }));
    }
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
      const targetPage =
        questions.length === 1 && currentPage > 0 ? currentPage - 1 : currentPage;
      loadQuestions(targetPage);
    } catch (err: any) {
      console.error('Failed to delete question:', err);
      alert(err?.response?.data?.message || 'Xóa câu hỏi thất bại.');
    }
  };

  return (
    <div ref={listTopRef} className="space-y-4">
      {/* 1. Header Filter Bar (Tìm kiếm kết hợp bộ lọc trực tiếp ở Backend) */}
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
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
          >
            {POSITIONS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>

          {/* Category */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
          >
            <option value="ALL">Tất cả danh mục</option>
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {/* Level */}
          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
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
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
          >
            {QUESTION_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>

          {/* Total Count Pill */}
          <div className="ml-auto text-xs font-semibold text-slate-500">
            Tìm thấy <strong className="text-blue-600">{totalElements.toLocaleString('vi-VN')}</strong> câu hỏi
          </div>
        </div>
      </Card>

      {/* 2. Questions List (20 câu / trang) */}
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
              detail={detailById[q.id]}
              isLoadingDetail={Boolean(loadingDetailIds[q.id])}
              detailError={detailErrorById[q.id]}
              isExpanded={Boolean(expandedIds[q.id])}
              onToggleExpand={() => handleToggleExpand(q.id)}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}

          {/* 3. Pagination Bar */}
          <QuestionBankPagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalElements={totalElements}
            pageSize={PAGE_SIZE}
            currentCount={questions.length}
            isLoading={isLoading}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
};
