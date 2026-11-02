import React, { useRef, useEffect } from 'react';
import {
  Settings,
  AlertTriangle,
  AlertCircle,
  Trash2,
  ChevronDown,
} from 'lucide-react';
import { FLASHCARD_POSITION_OPTIONS } from '@/utils/positionUtils';
import { LEVEL_OPTIONS } from '@/utils/levelUtils';
import { SettingsValidationResult } from '@/utils/quizValidationUtils';

interface QuizSetSettingsTabProps {
  title: string;
  onTitleChange: (val: string) => void;
  topic: string;
  onTopicChange: (val: string) => void;
  targetPosition: string;
  onTargetPositionChange: (val: string) => void;
  level: string;
  onLevelChange: (val: string) => void;
  durationMinutes: number | '';
  onDurationMinutesChange: (val: number | '') => void;
  passingScore: number | '';
  onPassingScoreChange: (val: number | '') => void;
  onDeleteSet: () => void;
  totalQuestions?: number;
  isNewSet?: boolean;
  settingsError?: SettingsValidationResult | null;
  onClearSettingsError?: (field: 'title' | 'durationMinutes' | 'passingScore' | 'topic' | 'level' | 'targetPosition') => void;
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
  totalQuestions: _totalQuestions = 0,
  isNewSet = false,
  settingsError,
  onClearSettingsError,
}) => {
  const titleInputRef = useRef<HTMLInputElement | null>(null);
  const topicSelectRef = useRef<HTMLSelectElement | null>(null);
  const levelSelectRef = useRef<HTMLSelectElement | null>(null);
  const targetPositionSelectRef = useRef<HTMLSelectElement | null>(null);
  const durationInputRef = useRef<HTMLInputElement | null>(null);
  const passingScoreInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!settingsError || settingsError.isValid) return;

    const timer = setTimeout(() => {
      try {
        if (settingsError.field === 'title' && titleInputRef.current) {
          titleInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
          titleInputRef.current.focus();
        } else if (settingsError.field === 'topic' && topicSelectRef.current) {
          topicSelectRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
          topicSelectRef.current.focus();
        } else if (settingsError.field === 'level' && levelSelectRef.current) {
          levelSelectRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
          levelSelectRef.current.focus();
        } else if (settingsError.field === 'targetPosition' && targetPositionSelectRef.current) {
          targetPositionSelectRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
          targetPositionSelectRef.current.focus();
        } else if (settingsError.field === 'durationMinutes' && durationInputRef.current) {
          durationInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
          durationInputRef.current.focus();
        } else if (settingsError.field === 'passingScore' && passingScoreInputRef.current) {
          passingScoreInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
          passingScoreInputRef.current.focus();
        }
      } catch {
        // Ignored in non-browser or test environments
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [settingsError]);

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
            <div className="text-xs text-slate-500 space-y-0.5 leading-relaxed">
              <p>
                Thay đổi thời lượng hoặc điểm chuẩn sẽ ảnh hưởng đến các lượt làm bài tiếp theo.
              </p>
            </div>
          </div>
        </div>

        {/* Các trường nhập liệu */}
        <div className="space-y-4">
          {/* Hàng 1: Tiêu đề */}
          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
              Tiêu đề bộ đề thi <span className="text-rose-500">*</span>
            </label>
            <input
              ref={titleInputRef}
              type="text"
              value={title}
              onChange={(e) => {
                onTitleChange(e.target.value);
                if (settingsError?.field === 'title' && e.target.value.trim()) {
                  onClearSettingsError?.('title');
                }
              }}
              placeholder="Nhập tiêu đề bộ đề thi..."
              className={`w-full h-11 px-3.5 rounded-xl bg-white border-2 text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 outline-none transition ${
                settingsError?.field === 'title'
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                  : 'border-slate-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'
              }`}
            />
            {settingsError?.field === 'title' && (
              <p className="text-xs text-rose-600 font-semibold mt-1.5 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{settingsError.message}</span>
              </p>
            )}
          </div>

          {/* Hàng 2: Công nghệ / Topic + Cấp bậc (Level) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                Công nghệ <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <select
                  ref={topicSelectRef}
                  value={topic}
                  onChange={(e) => {
                    onTopicChange(e.target.value);
                    if (settingsError?.field === 'topic' && e.target.value) {
                      onClearSettingsError?.('topic');
                    }
                  }}
                  className={`w-full h-11 px-3.5 pr-10 rounded-xl bg-white border-2 text-xs sm:text-sm font-medium appearance-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer ${
                    settingsError?.field === 'topic'
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                      : 'border-slate-300'
                  } ${!topic ? 'text-slate-400' : 'text-slate-800'}`}
                >
                  <option value="" disabled>
                    Chọn công nghệ...
                  </option>
                  {!TOPIC_OPTIONS.some((o) => o.value === topic) && topic && (
                    <option value={topic}>{topic}</option>
                  )}
                  {TOPIC_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value} className="text-slate-800">
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
              {settingsError?.field === 'topic' && (
                <p className="text-xs text-rose-600 font-semibold mt-1.5 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{settingsError.message}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                Cấp bậc <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <select
                  ref={levelSelectRef}
                  value={level}
                  onChange={(e) => {
                    onLevelChange(e.target.value);
                    if (settingsError?.field === 'level' && e.target.value) {
                      onClearSettingsError?.('level');
                    }
                  }}
                  className={`w-full h-11 px-3.5 pr-10 rounded-xl bg-white border-2 text-xs sm:text-sm font-medium appearance-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer ${
                    settingsError?.field === 'level'
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                      : 'border-slate-300'
                  } ${!level ? 'text-slate-400' : 'text-slate-800'}`}
                >
                  <option value="" disabled>
                    Chọn cấp bậc...
                  </option>
                  {!LEVEL_OPTIONS.some((o) => o.value === level) && level && (
                    <option value={level}>{level}</option>
                  )}
                  {LEVEL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value} className="text-slate-800">
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
              {settingsError?.field === 'level' && (
                <p className="text-xs text-rose-600 font-semibold mt-1.5 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{settingsError.message}</span>
                </p>
              )}
            </div>
          </div>

          {/* Hàng 3: Vị trí mục tiêu (50%) + [Thời lượng + Điểm đạt yêu cầu] (50%) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                Vị trí <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <select
                  ref={targetPositionSelectRef}
                  value={targetPosition}
                  onChange={(e) => {
                    onTargetPositionChange(e.target.value);
                    if (settingsError?.field === 'targetPosition' && e.target.value) {
                      onClearSettingsError?.('targetPosition');
                    }
                  }}
                  className={`w-full h-11 px-3.5 pr-10 rounded-xl bg-white border-2 text-xs sm:text-sm font-medium appearance-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer ${
                    settingsError?.field === 'targetPosition'
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                      : 'border-slate-300'
                  } ${!targetPosition ? 'text-slate-400' : 'text-slate-800'}`}
                >
                  <option value="" disabled>
                    Chọn vị trí...
                  </option>
                  {!FLASHCARD_POSITION_OPTIONS.some((o) => o.value === targetPosition) && targetPosition && (
                    <option value={targetPosition}>{targetPosition}</option>
                  )}
                  {FLASHCARD_POSITION_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value} className="text-slate-800">
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
              {settingsError?.field === 'targetPosition' && (
                <p className="text-xs text-rose-600 font-semibold mt-1.5 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{settingsError.message}</span>
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                  Thời lượng (phút) <span className="text-rose-500">*</span>
                </label>
                <input
                  ref={durationInputRef}
                  type="number"
                  min="1"
                  max="180"
                  value={durationMinutes}
                  placeholder="VD: 45"
                  onChange={(e) => {
                    const raw = e.target.value;
                    const val = raw === '' ? '' : Number(raw);
                    onDurationMinutesChange(val);
                    if (
                      settingsError?.field === 'durationMinutes' &&
                      typeof val === 'number' &&
                      val >= 1 &&
                      val <= 180
                    ) {
                      onClearSettingsError?.('durationMinutes');
                    }
                  }}
                  className={`w-full h-11 px-3.5 rounded-xl bg-white border-2 text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 outline-none transition ${
                    settingsError?.field === 'durationMinutes'
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                      : 'border-slate-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'
                  }`}
                />
                {settingsError?.field === 'durationMinutes' && (
                  <p className="text-xs text-rose-600 font-semibold mt-1.5 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{settingsError.message}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                  Điểm đạt (%) <span className="text-rose-500">*</span>
                </label>
                <input
                  ref={passingScoreInputRef}
                  type="number"
                  min="1"
                  max="100"
                  value={passingScore}
                  placeholder="VD: 70"
                  onChange={(e) => {
                    const raw = e.target.value;
                    const val = raw === '' ? '' : Number(raw);
                    onPassingScoreChange(val);
                    if (
                      settingsError?.field === 'passingScore' &&
                      typeof val === 'number' &&
                      val >= 1 &&
                      val <= 100
                    ) {
                      onClearSettingsError?.('passingScore');
                    }
                  }}
                  className={`w-full h-11 px-3.5 rounded-xl bg-white border-2 text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 outline-none transition ${
                    settingsError?.field === 'passingScore'
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                      : 'border-slate-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'
                  }`}
                />
                {settingsError?.field === 'passingScore' && (
                  <p className="text-xs text-rose-600 font-semibold mt-1.5 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{settingsError.message}</span>
                  </p>
                )}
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
              {isNewSet ? 'Hủy tạo bộ đề thi mới và quay về danh sách. Các nội dung đang soạn sẽ không được lưu.' : 'Xóa toàn bộ bộ đề thi và tất cả câu hỏi đính kèm. Hành động này không thể hoàn tác.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onDeleteSet}
            className="w-full h-11 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white text-xs sm:text-sm font-bold shadow-xs transition cursor-pointer flex items-center justify-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            <span>{isNewSet ? "Hủy tạo bộ đề thi" : "Xóa toàn bộ bộ đề thi"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
