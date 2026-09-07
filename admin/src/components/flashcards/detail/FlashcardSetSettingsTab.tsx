import React from 'react';
import { Save } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface FlashcardSetSettingsTabProps {
  title: string;
  setTitle: (val: string) => void;
  topic: string;
  setTopic: (val: string) => void;
  targetPosition: string;
  setTargetPosition: (val: string) => void;
  onSave: () => void;
  isSaving: boolean;
}

export const FlashcardSetSettingsTab: React.FC<FlashcardSetSettingsTabProps> = ({
  title,
  setTitle,
  topic,
  setTopic,
  targetPosition,
  setTargetPosition,
  onSave,
  isSaving,
}) => {
  return (
    <div className="max-w-xl mx-auto rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
      <div>
        <h3 className="text-sm font-bold text-slate-900">Cài đặt Thông tin Bộ Thẻ</h3>
        <p className="text-xs text-slate-500">Chỉnh sửa tiêu đề, chủ đề và vị trí tuyển dụng.</p>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
            Tiêu đề Bộ Thẻ <span className="text-rose-500">*</span>
          </label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="VD: Java Core & OOP..."
            className="bg-white text-xs"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Chủ đề (Topic)
            </label>
            <select
              value={topic}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setTopic(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              <option value="Java">Java</option>
              <option value="Spring Boot">Spring Boot</option>
              <option value="React">React</option>
              <option value="TypeScript">TypeScript</option>
              <option value="Node.js">Node.js</option>
              <option value="DevOps & Docker">DevOps & Docker</option>
              <option value="Database & SQL">Database & SQL</option>
              <option value="System Design">System Design</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Vị trí (Target Position)
            </label>
            <select
              value={targetPosition}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setTargetPosition(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              <option value="BACKEND_DEVELOPER">Backend Developer</option>
              <option value="FRONTEND_DEVELOPER">Frontend Developer</option>
              <option value="FULLSTACK_DEVELOPER">Fullstack Developer</option>
              <option value="DEVOPS_ENGINEER">DevOps Engineer</option>
              <option value="MOBILE_DEVELOPER">Mobile Developer</option>
            </select>
          </div>
        </div>

        <div className="pt-2">
          <Button
            variant="primary"
            size="sm"
            onClick={onSave}
            disabled={isSaving}
            className="flex items-center gap-1.5 text-xs"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Lưu Cài Đặt</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
