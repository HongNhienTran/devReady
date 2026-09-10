import React from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Trash2, AlertTriangle, Settings } from 'lucide-react';

interface QuizSetSettingsTabProps {
  title: string;
  onTitleChange: (val: string) => void;
  topic: string;
  onTopicChange: (val: string) => void;
  targetPosition: string;
  onTargetPositionChange: (val: string) => void;
  level: string;
  onLevelChange: (val: string) => void;
  durationMinutes: number;
  onDurationMinutesChange: (val: number) => void;
  passingScore: number;
  onPassingScoreChange: (val: number) => void;
  onDeleteSet: () => void;
}

export const QuizSetSettingsTab: React.FC<QuizSetSettingsTabProps> = ({
  title,
  onTitleChange,
  topic,
  onTopicChange,
  targetPosition,
  onTargetPositionChange,
  level,
  onLevelChange,
  durationMinutes,
  onDurationMinutesChange,
  passingScore,
  onPassingScoreChange,
  onDeleteSet,
}) => {
  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <Card className="p-6 bg-white border-slate-200 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <Settings className="w-5 h-5 text-purple-600" />
          <div>
            <h3 className="text-sm font-black text-slate-900">Cấu Hình Chung Bộ Đề Thi</h3>
            <p className="text-xs text-slate-500">
              Điều chỉnh tiêu đề, phân loại chuyên môn và giới hạn thời gian làm bài
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Tiêu đề bộ đề thi
            </label>
            <Input
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Nhập tiêu đề bộ đề thi..."
              className="bg-white text-xs font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Công nghệ / Topic
              </label>
              <select
                value={topic}
                onChange={(e) => onTopicChange(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition cursor-pointer"
              >
                <option value="JavaScript">JavaScript</option>
                <option value="React">React</option>
                <option value="TypeScript">TypeScript</option>
                <option value="Java">Java</option>
                <option value="Spring">Spring / Spring Boot</option>
                <option value="Python">Python</option>
                <option value="DevOps">DevOps / Docker</option>
                <option value="SQL">SQL & Database</option>
                <option value="Architecture">Architecture</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Cấp bậc (Level)
              </label>
              <select
                value={level}
                onChange={(e) => onLevelChange(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition cursor-pointer"
              >
                <option value="INTERN">Intern</option>
                <option value="FRESHER">Fresher</option>
                <option value="JUNIOR">Junior</option>
                <option value="MIDDLE">Middle</option>
                <option value="SENIOR">Senior</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Vị trí mục tiêu
              </label>
              <select
                value={targetPosition}
                onChange={(e) => onTargetPositionChange(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition cursor-pointer"
              >
                <option value="FRONTEND_DEVELOPER">Frontend Developer</option>
                <option value="BACKEND_DEVELOPER">Backend Developer</option>
                <option value="FULLSTACK_DEVELOPER">Fullstack Developer</option>
                <option value="DEVOPS_ENGINEER">DevOps Engineer</option>
                <option value="MOBILE_DEVELOPER">Mobile Developer</option>
                <option value="QA_QC_ENGINEER">QA / QC Engineer</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Thời lượng (phút)
              </label>
              <Input
                type="number"
                min="1"
                max="180"
                value={durationMinutes}
                onChange={(e) => onDurationMinutesChange(Number(e.target.value))}
                className="bg-white text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Chuẩn đạt (%)
              </label>
              <Input
                type="number"
                min="10"
                max="100"
                value={passingScore}
                onChange={(e) => onPassingScoreChange(Number(e.target.value))}
                className="bg-white text-xs font-bold"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Danger Zone */}
      <Card className="p-6 bg-rose-50/40 border-rose-200 space-y-4">
        <div className="flex items-center gap-2.5 text-rose-700">
          <AlertTriangle className="w-5 h-5" />
          <h3 className="text-sm font-black">Khu Vực Nguy Hiểm</h3>
        </div>
        <p className="text-xs text-rose-600 leading-relaxed">
          Xóa toàn bộ bộ đề thi này cùng toàn bộ cấu hình bài thi. Dữ liệu sau khi xóa sẽ không thể phục hồi.
        </p>
        <Button
          variant="danger"
          size="sm"
          onClick={onDeleteSet}
          leftIcon={<Trash2 className="w-4 h-4" />}
          className="text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white"
        >
          Xóa Toàn Bộ Bộ Đề Thi Này
        </Button>
      </Card>
    </div>
  );
};
