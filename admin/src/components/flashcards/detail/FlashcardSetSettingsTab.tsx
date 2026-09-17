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
        <h3 className="text-sm font-bold text-slate-900">Thông tin bộ thẻ</h3>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
            Tiêu đề bộ thẻ <span className="text-rose-500">*</span>
          </label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="VD: Java Core & OOP..."
            className="bg-white text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Chủ đề 
            </label>
            <select
              value={topic}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setTopic(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              {topic && ![
                'Java',
                'Spring Boot',
                'React',
                'TypeScript',
                'Node.js',
                'DevOps & Docker',
                'Database & SQL',
                'System Design',
              ].includes(topic) && <option value={topic}>{topic}</option>}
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
              Vị trí 
            </label>
            <select
              value={targetPosition}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setTargetPosition(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              {targetPosition && ![
                'BACKEND_DEVELOPER',
                'FRONTEND_DEVELOPER',
                'FULLSTACK_DEVELOPER',
                'DEVOPS_ENGINEER',
                'MOBILE_DEVELOPER',
                'OTHER',
              ].includes(targetPosition) && (
                <option value={targetPosition}>{targetPosition}</option>
              )}
              <option value="BACKEND_DEVELOPER">Backend Developer</option>
              <option value="FRONTEND_DEVELOPER">Frontend Developer</option>
              <option value="FULLSTACK_DEVELOPER">Fullstack Developer</option>
              <option value="DEVOPS_ENGINEER">DevOps Engineer</option>
              <option value="MOBILE_DEVELOPER">Mobile Developer</option>
              <option value="OTHER">Vị trí khác</option>
            </select>
          </div>
        </div>

        <div className="pt-2 flex flex-row justify-end">
          <Button
            variant="primary"
            size="sm"
            onClick={onSave}
            disabled={isSaving}
            className="flex items-center gap-1.5 text-xs"
          >
            
            <span className='flex flex-row justify-end gap-1'><Save className="h-3.5 w-3.5" />Lưu</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
