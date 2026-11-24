import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  HelpCircle,
  Loader2,
  AlertCircle,
  Filter,
  X,
  RotateCcw,
  FileSpreadsheet,
} from 'lucide-react';
import clsx from 'clsx';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FeedbackModal } from '@/components/ui/FeedbackModal';
import { AdminQuestionBankItem, AdminQuestionBankRequest } from '@/types';
import { adminQuestionBankService } from '@/services/adminQuestionBankService';
import { InterviewQuestionCard } from './InterviewQuestionCard';
import { QuestionBankPagination } from './QuestionBankPagination';
import { InterviewQuestionImportModal } from './InterviewQuestionImportModal';

const PAGE_SIZE = 20;

const POSITION_LABELS: Record<string, string> = {
  BACKEND_DEVELOPER: 'Backend',
  FRONTEND_DEVELOPER: 'Frontend',
  FULLSTACK_DEVELOPER: 'Fullstack',
  MOBILE_DEVELOPER: 'Mobile',
  DEVOPS_ENGINEER: 'DevOps',
  AI_ENGINEER: 'AI Engineer',
  QA_AUTOMATION: 'QA Automation',
  DATA_ENGINEER: 'Data Engineer',
};

const LEVELS = [
  { value: 'ALL', label: 'Tất cả cấp bậc' },
  { value: 'INTERN', label: 'Intern' },
  { value: 'FRESHER', label: 'Fresher' },
  { value: 'JUNIOR', label: 'Junior' },
];

const QUESTION_TYPE_LABELS: Record<string, string> = {
  TECHNICAL: 'Chuyên môn (Technical)',
  SITUATIONAL: 'Tình huống sự cố (Scenario)',
  BEHAVIORAL: 'Hành vi (STAR)',
  WARM_UP: 'Khởi động (Warm-up)',
  CODING: 'Lập trình / Live Code',
};

interface InterviewQuestionsTabProps {
  onQuestionsChanged?: () => void;
  openImportTrigger?: number;
}

export const InterviewQuestionsTab: React.FC<InterviewQuestionsTabProps> = ({
  onQuestionsChanged,
  openImportTrigger,
}) => {
  const navigate = useNavigate();
  const listTopRef = useRef<HTMLDivElement>(null);
  const requestSeqRef = useRef(0);

  const [questions, setQuestions] = useState<AdminQuestionBankItem[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(0);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Trạng thái tìm kiếm & bộ lọc truy vấn trực tiếp xuống CSDL ở Backend
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [selectedPosition, setSelectedPosition] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedLevel, setSelectedLevel] = useState('ALL');
  const [selectedType, setSelectedType] = useState('ALL');

  // Tùy chọn bộ lọc động lấy từ CSDL Backend
  const [dbCategories, setDbCategories] = useState<string[]>([]);
  const [dbPositions, setDbPositions] = useState<string[]>([]);
  const [dbQuestionTypes, setDbQuestionTypes] = useState<string[]>([]);

  // Cache chi tiết theo từng ID (chỉ tải sampleAnswer, codeExamples, expectedKeywords khi mở chi tiết)
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [detailById, setDetailById] = useState<Record<string, AdminQuestionBankItem>>({});
  const [loadingDetailIds, setLoadingDetailIds] = useState<Record<string, boolean>>({});
  const [detailErrorById, setDetailErrorById] = useState<Record<string, string | null>>({});

  // Excel Batch Import Modal
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isImportingBatch, setIsImportingBatch] = useState(false);
  const [importSuccessModal, setImportSuccessModal] = useState<{
    title: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (openImportTrigger && openImportTrigger > 0) {
      setIsImportModalOpen(true);
    }
  }, [openImportTrigger]);

  // Tải danh sách danh mục, vị trí, loại câu hỏi thực tế từ CSDL
  useEffect(() => {
    let active = true;
    adminQuestionBankService
      .getStats()
      .then((res) => {
        if (!active || !res.data) return;
        if (Array.isArray(res.data.categories)) {
          setDbCategories(
            res.data.categories.filter((c): c is string => typeof c === 'string' && Boolean(c.trim()))
          );
        }
        if (Array.isArray(res.data.positions)) {
          setDbPositions(
            res.data.positions.filter((p): p is string => typeof p === 'string' && Boolean(p.trim()))
          );
        }
        if (Array.isArray(res.data.questionTypes)) {
          setDbQuestionTypes(
            res.data.questionTypes.filter((t): t is string => typeof t === 'string' && Boolean(t.trim()))
          );
        }
      })
      .catch(() => {
        // Giữ danh sách mặc định nếu lỗi kết nối
      });
    return () => {
      active = false;
    };
  }, []);

  const positionOptions = useMemo(() => {
    const keys = new Set<string>(Object.keys(POSITION_LABELS));
    dbPositions.forEach((p) => keys.add(p.toUpperCase()));
    return Array.from(keys).map((value) => ({
      value,
      label: POSITION_LABELS[value] || value,
    }));
  }, [dbPositions]);

  const questionTypeOptions = useMemo(() => {
    const keys = new Set<string>(Object.keys(QUESTION_TYPE_LABELS));
    dbQuestionTypes.forEach((t) => keys.add(t.toUpperCase()));
    return Array.from(keys).map((value) => ({
      value,
      label: QUESTION_TYPE_LABELS[value] || value,
    }));
  }, [dbQuestionTypes]);

  // Debounce từ khóa tìm kiếm 350ms trước khi gửi truy vấn xuống Backend DB
  useEffect(() => {
    const timer = setTimeout(() => {
      setAppliedSearch(searchInput.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const queryQuestionsFromDb = useCallback(
    async (
      page: number,
      overrideSearch?: string
    ) => {
      const requestId = ++requestSeqRef.current;
      setIsFetching(true);
      setError(null);

      const effectiveSearch =
        overrideSearch !== undefined ? overrideSearch.trim() : appliedSearch;

      try {
        const res = await adminQuestionBankService.getQuestions({
          search: effectiveSearch || undefined,
          position: selectedPosition !== 'ALL' ? selectedPosition : undefined,
          category: selectedCategory !== 'ALL' ? selectedCategory : undefined,
          level: selectedLevel !== 'ALL' ? selectedLevel : undefined,
          questionType: selectedType !== 'ALL' ? selectedType : undefined,
          page,
          size: PAGE_SIZE,
        });

        // Bỏ qua kết quả cũ nếu đã có truy vấn mới hơn đang chạy
        if (requestId !== requestSeqRef.current) return;

        const pageData = res.data;
        const items = pageData?.content || pageData?.items || [];
        setQuestions(items);
        setTotalElements(pageData?.totalElements ?? 0);
        setTotalPages(Math.max(1, pageData?.totalPages || 1));
        setCurrentPage(page);
      } catch (err: any) {
        if (requestId !== requestSeqRef.current) return;
        console.error('Failed to query question bank from backend:', err);
        setError(err?.response?.data?.message || 'Không thể truy vấn danh sách câu hỏi từ máy chủ.');
      } finally {
        if (requestId === requestSeqRef.current) {
          setIsFetching(false);
          setIsInitialLoading(false);
        }
      }
    },
    [appliedSearch, selectedPosition, selectedCategory, selectedLevel, selectedType]
  );

  // Mỗi khi từ khóa tìm kiếm hoặc bộ lọc thay đổi -> truy vấn lại DB từ trang 0
  useEffect(() => {
    queryQuestionsFromDb(0);
  }, [queryQuestionsFromDb]);

  // Bấm Enter hoặc nút "Tìm kiếm" -> gửi truy vấn xuống DB ngay lập tức
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (trimmed === appliedSearch) {
      queryQuestionsFromDb(0, trimmed);
    } else {
      setAppliedSearch(trimmed);
    }
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setAppliedSearch('');
  };

  const hasActiveFilter =
    Boolean(searchInput.trim()) ||
    selectedPosition !== 'ALL' ||
    selectedCategory !== 'ALL' ||
    selectedLevel !== 'ALL' ||
    selectedType !== 'ALL';

  const handleResetAllFilters = () => {
    setSearchInput('');
    setAppliedSearch('');
    setSelectedPosition('ALL');
    setSelectedCategory('ALL');
    setSelectedLevel('ALL');
    setSelectedType('ALL');
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 0 || nextPage >= totalPages || nextPage === currentPage) return;
    queryQuestionsFromDb(nextPage);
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

  const handleBatchImport = async (
    batchItems: AdminQuestionBankRequest[],
    overwriteDuplicates: boolean
  ) => {
    setIsImportingBatch(true);
    try {
      const res = await adminQuestionBankService.importBatch({
        questions: batchItems,
        overwriteDuplicates,
      });
      const summary = res.data;
      setIsImportModalOpen(false);
      setDetailById({});
      queryQuestionsFromDb(0);
      onQuestionsChanged?.();

      setImportSuccessModal({
        title: 'Import Excel thành công',
        message: `Đã xử lý ${summary?.totalReceived ?? batchItems.length} dòng: thêm mới ${summary?.importedCount ?? 0} câu hỏi, cập nhật ${summary?.updatedCount ?? 0} câu hỏi, bỏ qua ${summary?.skippedCount ?? 0} câu trùng.`,
      });
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Import danh sách câu hỏi thất bại. Vui lòng thử lại.');
    } finally {
      setIsImportingBatch(false);
    }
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
      queryQuestionsFromDb(targetPage);
    } catch (err: any) {
      console.error('Failed to delete question:', err);
      alert(err?.response?.data?.message || 'Xóa câu hỏi thất bại.');
    }
  };

  return (
    <div ref={listTopRef} className="space-y-4">
      {/* 1. Thanh Tìm kiếm & Bộ lọc (Truy vấn trực tiếp CSDL ở Backend) */}
      <Card className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs space-y-3.5">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5"
        >
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm trong toàn bộ CSDL theo câu hỏi, đáp án, từ khóa, danh mục..."
              className="w-full pl-9.5 pr-9 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
            {searchInput && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="submit"
              variant="outline"
              disabled={isFetching}
              className="rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold border-blue-200 text-blue-700 hover:bg-blue-50 cursor-pointer"
            >
              {isFetching ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              <span>Tìm kiếm</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => setIsImportModalOpen(true)}
              className="rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold border-emerald-300 text-emerald-700 hover:bg-emerald-50 flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Import Excel</span>
            </Button>

            <Button
              type="button"
              onClick={handleAddNew}
              className="rounded-xl px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shrink-0 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm câu hỏi mới</span>
            </Button>
          </div>
        </form>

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
            <option value="ALL">Tất cả vị trí</option>
            {positionOptions.map((p) => (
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
            {dbCategories.map((cat) => (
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
            <option value="ALL">Tất cả loại câu hỏi</option>
            {questionTypeOptions.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleResetAllFilters}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-blue-600 hover:bg-blue-50 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Đặt lại</span>
            </button>
          )}

          {/* Total Count Pill */}
          <div className="ml-auto flex items-center gap-2 text-xs font-semibold text-slate-500">
            {isFetching && !isInitialLoading && (
              <Loader2 className="w-3.5 h-3.5 text-blue-600 animate-spin" />
            )}
            <span>
              Tìm thấy <strong className="text-blue-600">{totalElements.toLocaleString('vi-VN')}</strong> câu hỏi
            </span>
          </div>
        </div>
      </Card>

      {/* 2. Questions List (20 câu / trang từ Backend DB) */}
      {isInitialLoading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-500 text-sm">
          <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
          <span>Đang tải danh sách câu hỏi phỏng vấn từ CSDL...</span>
        </div>
      ) : error ? (
        <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm text-center flex items-center justify-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      ) : questions.length === 0 ? (
        <div className="py-16 text-center text-slate-500 space-y-2">
          <HelpCircle className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="font-bold text-slate-800">Không tìm thấy câu hỏi phù hợp trong CSDL</p>
          <p className="text-xs text-slate-400">
            Thử thay đổi từ khóa tìm kiếm, đặt lại bộ lọc hoặc nhấn nút "Thêm câu hỏi mới".
          </p>
        </div>
      ) : (
        <div
          className={clsx(
            'space-y-4 transition-opacity duration-150',
            isFetching && 'opacity-65 pointer-events-none'
          )}
        >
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
            isLoading={isFetching}
            onPageChange={handlePageChange}
          />
        </div>
      )}

      {/* 4. Excel Batch Import Modal */}
      <InterviewQuestionImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        isSubmitting={isImportingBatch}
        onConfirmImport={handleBatchImport}
      />

      {/* 5. Import Result Feedback Modal */}
      <FeedbackModal
        isOpen={Boolean(importSuccessModal)}
        onClose={() => setImportSuccessModal(null)}
        type="success"
        title={importSuccessModal?.title || 'Import thành công'}
        message={importSuccessModal?.message}
        confirmText="Đóng"
        onConfirm={() => setImportSuccessModal(null)}
      />
    </div>
  );
};
