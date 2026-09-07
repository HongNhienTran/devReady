import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Layers,
  Search,
  ChevronLeft,
  ChevronRight,
  Plus,
  HelpCircle,
} from 'lucide-react';
import { QuizSetItem } from '@/types';

interface QuizSetDetailSidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  sets: QuizSetItem[];
  currentSetId?: string;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onCreateNew: () => void;
}

export const QuizSetDetailSidebar: React.FC<QuizSetDetailSidebarProps> = ({
  isOpen,
  onToggle,
  sets,
  currentSetId,
  searchQuery,
  onSearchChange,
  onCreateNew,
}) => {
  const navigate = useNavigate();

  const filteredSets = sets.filter((s) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return s.title.toLowerCase().includes(q) || s.topic.toLowerCase().includes(q);
  });

  return (
    <aside
      className={`bg-white border-r border-slate-200 flex flex-col transition-all duration-300 shrink-0 ${
        isOpen ? 'w-80' : 'w-14'
      }`}
    >
      {/* Top Sidebar Header */}
      <div className="p-3.5 border-b border-slate-200 flex items-center justify-between">
        {isOpen ? (
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-purple-50 text-purple-600">
              <Layers className="w-4 h-4" />
            </div>
            <span className="font-bold text-xs text-slate-900">Danh Sách Bộ Đề</span>
            <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 text-[10px] font-black">
              {sets.length}
            </span>
          </div>
        ) : (
          <div className="mx-auto p-1.5 rounded-lg bg-purple-50 text-purple-600">
            <Layers className="w-4 h-4" />
          </div>
        )}

        <button
          type="button"
          onClick={onToggle}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          title={isOpen ? 'Thu gọn sidebar' : 'Mở rộng sidebar'}
        >
          {isOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      </div>

      {isOpen && (
        <>
          {/* Search + Create action */}
          <div className="p-3 space-y-2 border-b border-slate-100">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Tìm bộ đề khác..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full h-8.5 pl-8 pr-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium focus:ring-1 focus:ring-purple-500 outline-none"
              />
            </div>

            <button
              type="button"
              onClick={onCreateNew}
              className="w-full py-1.5 px-3 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer border border-purple-200/60"
            >
              <Plus className="w-3.5 h-3.5" /> Tạo Bộ Đề Mới
            </button>
          </div>

          {/* List of sets */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1 divide-y divide-slate-50">
            {filteredSets.map((s) => {
              const isSelected = s.id === currentSetId;
              const qCount =
                s.totalQuestions || s.total || s.questionsCount || s.questions?.length || 0;
              return (
                <div
                  key={s.id}
                  onClick={() => navigate(`/quizzes/sets/${s.id}`)}
                  className={`p-2.5 rounded-xl cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-purple-50 border border-purple-200 shadow-2xs'
                      : 'hover:bg-slate-50 border border-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-white text-purple-700 border border-purple-100">
                      {s.topic}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                      <HelpCircle className="w-2.5 h-2.5 text-purple-400" /> {qCount} câu
                    </span>
                  </div>
                  <h4
                    className={`text-xs font-bold leading-snug line-clamp-2 ${
                      isSelected ? 'text-purple-900' : 'text-slate-700'
                    }`}
                  >
                    {s.title}
                  </h4>
                </div>
              );
            })}
          </div>
        </>
      )}
    </aside>
  );
};
