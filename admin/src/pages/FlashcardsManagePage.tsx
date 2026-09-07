import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Trash2,
  Edit3,
  Search,
  Layers,
  ChevronLeft,
  ChevronRight,
  Code,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { adminLearningService } from '@/services/adminLearningService';
import { FlashcardItem } from '@/types';

export const FlashcardsManagePage: React.FC = () => {
  const [flashcards, setFlashcards] = useState<FlashcardItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTech, setSelectedTech] = useState('ALL');

  // Pagination
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(9);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Create / Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Partial<FlashcardItem> | null>(null);

  // Delete Confirmation Modal
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadFlashcards = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminLearningService.getFlashcards({
        page: currentPage,
        size: pageSize,
        tech: selectedTech === 'ALL' ? undefined : selectedTech,
      });

      if (res.data) {
        const list = res.data.content || res.data.items || [];
        setFlashcards(list);
        setTotalElements(res.data.totalElements ?? list.length);
        setTotalPages(res.data.totalPages ?? 1);
      }
    } catch (e) {
      console.error('Failed to load flashcards:', e);
      setFlashcards([]);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, pageSize, selectedTech]);

  useEffect(() => {
    loadFlashcards();
  }, [loadFlashcards]);

  const handleSaveCard = async () => {
    if (!editingCard?.frontQuestion?.trim() || !editingCard?.backAnswer?.trim()) return;

    setIsSubmitting(true);
    try {
      if (editingCard.id) {
        // Update API
        await adminLearningService.updateFlashcard(editingCard.id, {
          frontQuestion: editingCard.frontQuestion,
          backAnswer: editingCard.backAnswer,
          codeExample: editingCard.codeExample,
        });
      } else {
        // Create API
        await adminLearningService.createFlashcard({
          frontQuestion: editingCard.frontQuestion,
          backAnswer: editingCard.backAnswer,
          codeExample: editingCard.codeExample,
        });
      }
      setIsModalOpen(false);
      loadFlashcards();
    } catch (e) {
      console.error('Failed to save flashcard:', e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingId) return;
    setIsSubmitting(true);
    try {
      await adminLearningService.deleteFlashcard(deletingId);
      setDeletingId(null);
      loadFlashcards();
    } catch (e) {
      console.error('Failed to delete flashcard:', e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredCards = flashcards.filter((f) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      f.frontQuestion.toLowerCase().includes(q) ||
      f.backAnswer.toLowerCase().includes(q) ||
      (f.technology && f.technology.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Kho Thẻ Flashcards
            </h1>
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-brand-500/15 text-brand-400 border border-brand-500/30">
              {totalElements} THẺ DATABASE
            </span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Quản trị ngân hàng thẻ ghi nhớ kiến thức kỹ thuật lập trình & phỏng vấn
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => loadFlashcards()}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Làm mới
          </Button>

          <Button
            variant="primary"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => {
              setEditingCard({
                technology: 'Java',
                frontQuestion: '',
                backAnswer: '',
                codeExample: '',
              });
              setIsModalOpen(true);
            }}
          >
            Thêm Thẻ Mới
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <Card className="p-4 bg-slate-900/40 border-slate-800">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-8">
            <Input
              placeholder="Tìm kiếm nội dung câu hỏi, đáp án, công nghệ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="w-4 h-4 text-slate-400" />}
            />
          </div>

          <div className="md:col-span-4">
            <div className="relative">
              <select
                value={selectedTech}
                onChange={(e) => {
                  setSelectedTech(e.target.value);
                  setCurrentPage(0);
                }}
                aria-label="Lọc theo công nghệ"
                className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition cursor-pointer"
              >
                <option value="ALL">Tất cả công nghệ</option>
                <option value="Java">Java</option>
                <option value="Spring Boot">Spring Boot</option>
                <option value="React">React</option>
                <option value="JavaScript">JavaScript</option>
                <option value="PostgreSQL">PostgreSQL</option>
                <option value="Docker">Docker</option>
              </select>
            </div>
          </div>
        </div>
      </Card>

      {/* Flashcards Grid */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 space-y-3">
          <span className="w-10 h-10 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-400">Đang tải danh sách thẻ flashcard...</p>
        </div>
      ) : filteredCards.length === 0 ? (
        <Card className="py-16 text-center space-y-3 bg-slate-900/60 border-slate-800">
          <Layers className="w-10 h-10 mx-auto text-slate-600" />
          <p className="text-base font-semibold text-slate-300">Không tìm thấy thẻ flashcard nào.</p>
          <p className="text-xs text-slate-500">Thử thay đổi bộ lọc hoặc tạo thẻ mới vào kho.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCards.map((card) => (
            <Card
              key={card.id}
              hoverEffect
              className="flex flex-col justify-between space-y-4 bg-slate-900/60 border-slate-800 hover:border-brand-500/30 transition-all duration-300 group"
            >
              <div className="space-y-3">
                {/* Tech & Set Title */}
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-brand-500/15 text-brand-400 border border-brand-500/30">
                    {card.technology || 'Chung'}
                  </span>
                  <span className="text-[11px] font-medium text-slate-400">
                    {card.setTitle || 'Bộ đề chuẩn'}
                  </span>
                </div>

                {/* Front Question */}
                <div className="space-y-1">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-400" /> Mặt trước (Câu hỏi)
                  </p>
                  <h3 className="text-sm font-bold text-white line-clamp-3 leading-snug">
                    {card.frontQuestion}
                  </h3>
                </div>

                {/* Back Answer */}
                <div className="space-y-1">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Mặt sau (Giải thích)
                  </p>
                  <p className="text-xs text-slate-300 line-clamp-4 leading-relaxed bg-slate-800/40 p-3 rounded-xl border border-slate-800">
                    {card.backAnswer}
                  </p>
                </div>

                {/* Code Example preview if available */}
                {card.codeExample && (
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <Code className="w-3 h-3 text-sky-400" /> Ví dụ code
                    </p>
                    <pre className="text-[11px] font-mono text-emerald-300 bg-slate-950 p-2.5 rounded-xl border border-slate-800 overflow-x-auto max-h-24">
                      <code>{card.codeExample}</code>
                    </pre>
                  </div>
                )}
              </div>

              {/* Bottom Actions */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span className="text-[11px] text-slate-500 truncate max-w-[150px]">
                  {card.targetPosition || 'All Levels'}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCard(card);
                      setIsModalOpen(true);
                    }}
                    className="p-2 rounded-xl text-slate-400 hover:text-brand-400 hover:bg-slate-800 transition"
                    title="Chỉnh sửa thẻ này"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeletingId(card.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition"
                    title="Xóa thẻ khỏi DB"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <Card className="p-4 bg-slate-900/60 border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>
            Trang <strong>{currentPage + 1}</strong> trên <strong>{totalPages}</strong> trang ({totalElements} thẻ)
          </span>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage === 0 || isLoading}
              onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
              leftIcon={<ChevronLeft className="w-3.5 h-3.5" />}
            >
              Trước
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage >= totalPages - 1 || isLoading}
              onClick={() => setCurrentPage((p) => p + 1)}
              rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
            >
              Tiếp theo
            </Button>
          </div>
        </Card>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCard?.id ? 'Chỉnh sửa Flashcard' : 'Tạo mới Flashcard'}
        maxWidth="lg"
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">
              Mặt trước (Nội dung câu hỏi) *
            </label>
            <textarea
              rows={3}
              value={editingCard?.frontQuestion || ''}
              onChange={(e) => setEditingCard({ ...editingCard, frontQuestion: e.target.value })}
              placeholder="Nhập câu hỏi hoặc khái niệm kỹ thuật..."
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">
              Mặt sau (Giải thích / Câu trả lời chi tiết) *
            </label>
            <textarea
              rows={4}
              value={editingCard?.backAnswer || ''}
              onChange={(e) => setEditingCard({ ...editingCard, backAnswer: e.target.value })}
              placeholder="Nhập phần giải thích kiến thức..."
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">
              Ví dụ Code minh họa (Tùy chọn)
            </label>
            <textarea
              rows={3}
              value={editingCard?.codeExample || ''}
              onChange={(e) => setEditingCard({ ...editingCard, codeExample: e.target.value })}
              placeholder="Nhập đoạn mã minh họa (nếu có)..."
              className="w-full p-3 rounded-xl bg-slate-950 font-mono text-emerald-300 border border-slate-700 text-xs outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)} disabled={isSubmitting}>
              Hủy
            </Button>
            <Button
              variant="primary"
              onClick={handleSaveCard}
              isLoading={isSubmitting}
              disabled={!editingCard?.frontQuestion?.trim() || !editingCard?.backAnswer?.trim()}
            >
              {editingCard?.id ? 'Lưu thay đổi' : 'Tạo thẻ ngay'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingId)}
        onClose={() => setDeletingId(null)}
        title="Xóa Thẻ Flashcard"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-300">
            Bạn có chắc chắn muốn xóa vĩnh viễn thẻ Flashcard này khỏi cơ sở dữ liệu?
          </p>
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <Button variant="secondary" onClick={() => setDeletingId(null)} disabled={isSubmitting}>
              Hủy
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete} isLoading={isSubmitting}>
              Xác nhận xóa
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
