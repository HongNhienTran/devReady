import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit3, Search, Filter } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { adminLearningService } from '@/services/adminLearningService';
import { FlashcardItem } from '@/types';

export const FlashcardsManagePage: React.FC = () => {
  const [flashcards, setFlashcards] = useState<FlashcardItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTech, setSelectedTech] = useState('ALL');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Partial<FlashcardItem> | null>(null);

  useEffect(() => {
    loadFlashcards();
  }, [selectedTech]);

  const loadFlashcards = async () => {
    setIsLoading(true);
    try {
      const res = await adminLearningService.getFlashcards({
        tech: selectedTech === 'ALL' ? undefined : selectedTech,
      });
      if (res.data?.items) {
        setFlashcards(res.data.items);
      }
    } catch (e) {
      // Mock Fallback
      setFlashcards([
        {
          id: 'fc-1',
          technology: 'React',
          category: 'Core Concepts',
          level: 'JUNIOR',
          frontQuestion: 'Virtual DOM là gì và cách thức React Diffing Algorithm hoạt động?',
          backAnswer:
            'Virtual DOM là bản sao nhẹ của Real DOM trong bộ nhớ. React so sánh VDOM mới và cũ qua thuật toán Reconciliation để chỉ cập nhật những phần tử thay đổi trên Real DOM.',
          tags: ['React', 'VDOM', 'Reconciliation'],
          createdAt: '2026-08-20T00:00:00Z',
        },
        {
          id: 'fc-2',
          technology: 'Java Spring',
          category: 'Architecture',
          level: 'MIDDLE',
          frontQuestion: 'Giải thích cơ chế hoạt động của Spring Security Filter Chain?',
          backAnswer:
            'Security Filter Chain là một chuỗi các servlet filter tuần tự (như SecurityContextPersistenceFilter, UsernamePasswordAuthenticationFilter...) dùng để chặn và xác thực request trước khi đến DispatcherServlet.',
          tags: ['Spring Boot', 'Security', 'Filters'],
          createdAt: '2026-08-22T00:00:00Z',
        },
        {
          id: 'fc-3',
          technology: 'Docker',
          category: 'DevOps',
          level: 'FRESHER',
          frontQuestion: 'Phân biệt Docker Image và Docker Container?',
          backAnswer:
            'Docker Image là template chỉ đọc chứa code và dependencies. Docker Container là một instance đang chạy thực tế của image.',
          tags: ['Docker', 'Containers'],
          createdAt: '2026-08-24T00:00:00Z',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveCard = async () => {
    if (!editingCard?.frontQuestion || !editingCard?.backAnswer) return;

    if (editingCard.id) {
      // Update
      setFlashcards((prev) =>
        prev.map((f) => (f.id === editingCard.id ? ({ ...f, ...editingCard } as FlashcardItem) : f))
      );
    } else {
      // Create new
      const newCard: FlashcardItem = {
        id: `fc-${Date.now()}`,
        technology: editingCard.technology || 'React',
        category: editingCard.category || 'General',
        level: editingCard.level || 'JUNIOR',
        frontQuestion: editingCard.frontQuestion,
        backAnswer: editingCard.backAnswer,
        tags: editingCard.tags || ['General'],
        createdAt: new Date().toISOString(),
      };
      setFlashcards([newCard, ...flashcards]);
    }
    setIsModalOpen(false);
  };

  const handleDeleteCard = (id: string) => {
    setFlashcards((prev) => prev.filter((f) => f.id !== id));
  };

  const filteredCards = flashcards.filter(
    (f) =>
      f.frontQuestion.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.technology.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Quản lý Kho Flashcards
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Thêm mới, cập nhật và quản lý ngân hàng thẻ học tập ngắt quãng (Spaced Repetition)
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => {
            setEditingCard({ technology: 'React', level: 'JUNIOR', category: 'Core' });
            setIsModalOpen(true);
          }}
        >
          Thêm thẻ Flashcard mới
        </Button>
      </div>

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="w-full sm:max-w-md">
            <Input
              placeholder="Tìm kiếm câu hỏi, công nghệ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={selectedTech}
              onChange={(e) => setSelectedTech(e.target.value)}
              className="h-11 px-3.5 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition cursor-pointer shadow-2xs"
            >
              <option value="ALL">Tất cả công nghệ</option>
              <option value="React">React</option>
              <option value="Java Spring">Java Spring</option>
              <option value="Docker">Docker</option>
              <option value="TypeScript">TypeScript</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Flashcards Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <span className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCards.map((card) => (
          <Card key={card.id} hoverEffect className="flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="primary">{card.technology}</Badge>
                <span className="text-xs font-semibold text-slate-400">{card.level}</span>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Mặt trước (Câu hỏi):</p>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1 line-clamp-3">
                  {card.frontQuestion}
                </h3>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Mặt sau (Đáp án):</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-3 leading-relaxed">
                  {card.backAnswer}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">{card.category}</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditingCard(card);
                    setIsModalOpen(true);
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-brand-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  title="Chỉnh sửa"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCard(card.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition"
                  title="Xóa"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>)}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCard?.id ? 'Chỉnh sửa Flashcard' : 'Tạo mới Flashcard'}
        maxWidth="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Công nghệ"
              value={editingCard?.technology || ''}
              onChange={(e) => setEditingCard({ ...editingCard, technology: e.target.value })}
              placeholder="VD: React, Spring Boot..."
            />
            <Input
              label="Chủ đề / Danh mục"
              value={editingCard?.category || ''}
              onChange={(e) => setEditingCard({ ...editingCard, category: e.target.value })}
              placeholder="VD: Core, Hooks, Lifecycle..."
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Mặt trước (Câu hỏi)
            </label>
            <textarea
              rows={3}
              value={editingCard?.frontQuestion || ''}
              onChange={(e) => setEditingCard({ ...editingCard, frontQuestion: e.target.value })}
              placeholder="Nhập câu hỏi hoặc thuật ngữ..."
              className="w-full p-3 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Mặt sau (Giải thích / Đáp án)
            </label>
            <textarea
              rows={4}
              value={editingCard?.backAnswer || ''}
              onChange={(e) => setEditingCard({ ...editingCard, backAnswer: e.target.value })}
              placeholder="Nhập câu trả lời chi tiết..."
              className="w-full p-3 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Hủy
            </Button>
            <Button variant="primary" onClick={handleSaveCard}>
              Lưu Flashcard
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
