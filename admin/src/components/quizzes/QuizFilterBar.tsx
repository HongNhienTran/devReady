import React from 'react';
import { Plus, Search, RefreshCw } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface QuizFilterBarProps {
  totalElements: number;
  onRefresh: () => void;
  onAddNew: () => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  selectedTech: string;
  onTechChange: (val: string) => void;
  selectedLevel: string;
  onLevelChange: (val: string) => void;
}

export const QuizFilterBar: React.FC<QuizFilterBarProps> = ({
  totalElements,
  onRefresh,
  onAddNew,
  searchQuery,
  onSearchChange,
  selectedTech,
  onTechChange,
  selectedLevel,
  onLevelChange,
}) => {
  return (
    <Card className="p-3.5 bg-white border-slate-200 shadow-xs">
      <div className="flex flex-col md:flex-row items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100">
            Tổng cộng: {totalElements} câu hỏi
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={onRefresh}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            className="border-slate-200 bg-white hover:bg-slate-50 text-slate-700 h-8 text-xs shadow-xs"
          >
            Làm mới
          </Button>

          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            onClick={onAddNew}
            className="h-8 text-xs shadow-xs"
          >
            Thêm Câu Hỏi Mới
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6">
          <Input
            placeholder="Tìm kiếm nội dung câu hỏi, từ khóa kỹ thuật..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            leftIcon={<Search className="w-4 h-4 text-slate-400" />}
            className="bg-white"
          />
        </div>

        <div className="md:col-span-3">
          <div className="relative">
            <select
              value={selectedTech}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onTechChange(e.target.value)}
              aria-label="Lọc theo công nghệ hoặc chủ đề"
              className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
            >
              <option value="ALL">Tất cả công nghệ</option>
              <option value="Java">Java</option>
              <option value="Python">Python</option>
              <option value="TypeScript">TypeScript</option>
              <option value="React">React</option>
              <option value="Architecture">Architecture</option>
              <option value="HTML">HTML</option>
              <option value="CSS">CSS</option>
            </select>
          </div>
        </div>

        <div className="md:col-span-3">
          <div className="relative">
            <select
              value={selectedLevel}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onLevelChange(e.target.value)}
              aria-label="Lọc theo cấp độ"
              className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
            >
              <option value="ALL">Tất cả cấp độ</option>
              <option value="INTERN">Intern</option>
              <option value="FRESHER">Fresher</option>
              <option value="JUNIOR">Junior</option>
              <option value="MIDDLE">Middle</option>
              <option value="SENIOR">Senior</option>
            </select>
          </div>
        </div>
      </div>
    </Card>
  );
};
