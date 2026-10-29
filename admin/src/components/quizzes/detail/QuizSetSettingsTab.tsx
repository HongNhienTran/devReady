import React from 'react';
import {
  Settings,
  AlertTriangle,
  Trash2,
  CheckCircle2,
  Info,
  ChevronDown,
} from 'lucide-react';
import { FLASHCARD_POSITION_OPTIONS } from '../../../utils/flashcardPositionUtils';
import { LEVEL_OPTIONS } from '../../../utils/level';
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
  totalQuestions?: number;
}

const TOPIC_OPTIONS = [
  { value: 'TypeScript', label: 'TypeScript' },
  { value: 'JavaScript', label: 'JavaScript' },
  { value: 'React', label: 'React' },
  { value: 'Java', label: 'Java' },
  { value: 'Spring', label: 'Spring / Spring Boot' },
  { value: 'Python', label: 'Python' },
  { value: 'DevOps', label: 'DevOps / Docker' },
  { value: 'SQL', label: 'SQL & Database' },
  { value: 'Architecture', label: 'Architecture' },
];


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
  totalQuestions = 0,
}) => {
  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
      {/* Cột trái: Cấu hình chung bộ đề thi (chiếm 8/12 cột) */}
      <div className="lg:col-span-8 rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-2xs space-y-6">
        {/* Header của Card cấu hình */}
        <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Settings className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Cấu hình chung bộ đề thi
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Điều chỉnh thông tin, chuyên môn và tiêu chí làm bài
            </p>
          </div>
        </div>

        {/* Các trường nhập liệu */}
        <div className="space-y-4">
          {/* Hàng 1: Tiêu đề */}
          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
              Tiêu đề bộ đề thi
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Nhập tiêu đề bộ đề thi..."
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition"
            />
          </div>

          {/* Hàng 2: Công nghệ / Topic + Cấp bậc (Level) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                Công nghệ
              </label>
              <div className="relative">
                <select
                  value={topic}
                  onChange={(e) => onTopicChange(e.target.value)}
                  className="w-full h-11 px-3.5 pr-10 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-medium text-slate-800 appearance-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
                >
                  {!TOPIC_OPTIONS.some((o) => o.value === topic) && topic && (
                    <option value={topic}>{topic}</option>
                  )}
                  {TOPIC_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                Cấp bậc
              </label>
              <div className="relative">
                <select
                  value={level}
                  onChange={(e) => onLevelChange(e.target.value)}
                  className="w-full h-11 px-3.5 pr-10 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-medium text-slate-800 appearance-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
                >
                  {!LEVEL_OPTIONS.some((o) => o.value === level) && level && (
                    <option value={level}>{level}</option>
                  )}
                  {LEVEL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Hàng 3: Vị trí mục tiêu (50%) + [Thời lượng + Điểm đạt yêu cầu] (50%) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                Vị trí
              </label>
              <div className="relative">
                <select
                  value={targetPosition}
                  onChange={(e) => onTargetPositionChange(e.target.value)}
                  className="w-full h-11 px-3.5 pr-10 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-medium text-slate-800 appearance-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
                >
                  {!FLASHCARD_POSITION_OPTIONS.some((o) => o.value === targetPosition) && targetPosition && (
                    <option value={targetPosition}>{targetPosition}</option>
                  )}
                  {FLASHCARD_POSITION_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                  Thời lượng (phút)
                </label>
                <input
                  type="number"
                  min="1"
                  max="180"
                  value={durationMinutes}
                  onChange={(e) => onDurationMinutesChange(Number(e.target.value))}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-medium text-slate-800 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                  Đạt (≥ x %)
                </label>
                <input
                  type="number"
                  min="10"
                  max="100"
                  value={passingScore}
                  onChange={(e) => onPassingScoreChange(Number(e.target.value))}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-medium text-slate-800 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition"
                />
              </div>
            </div>
          </div>

          {/* Callout thông báo lưu ý */}
          <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-4 sm:p-5 flex items-start gap-3 mt-4">
            <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs sm:text-sm font-semibold text-slate-800">
                Thông tin được áp dụng cho toàn bộ đề thi
              </h4>
              <div className="text-xs text-slate-500 space-y-0.5 leading-relaxed">
                <p>
                  Thay đổi thời lượng hoặc điểm chuẩn sẽ ảnh hưởng đến các lượt làm bài tiếp theo.
                </p>
                <p>Nội dung câu hỏi được quản lý độc lập trong tab Soạn câu hỏi.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cột phải: Khu vực nguy hiểm & Kiểm tra trước khi lưu (chiếm 4/12 cột) */}
      <div className="lg:col-span-4 space-y-5">
        {/* Card 1: Khu vực nguy hiểm */}
        <div className="rounded-2xl border-2 bg-rose-100/50 border-rose-200/90 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-2.5 text-rose-600 pb-3 ">
            <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0" />
            <p className="text-xs text-rose-500 leading-relaxed">
              Xóa toàn bộ bộ đề thi và tất cả câu hỏi đính kèm. Hành động này không thể hoàn tác.
            </p>
          </div>

          <button
            type="button"
            onClick={onDeleteSet}
            className="w-full h-11 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white text-xs sm:text-sm font-bold shadow-xs transition cursor-pointer flex items-center justify-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            <span>Xóa toàn bộ bộ đề thi</span>
          </button>
        </div>

      </div>
    </div>
  );
};
