import React from 'react';
import { Video, MessageSquare, Terminal } from 'lucide-react';

interface Step3ModeConfigProps {
  interviewType: 'VIDEO_CALL' | 'TEXT_CHAT' | 'TEXT' | '';
  onInterviewTypeChange: (type: 'VIDEO_CALL' | 'TEXT_CHAT') => void;
  includeCoding: boolean;
  onIncludeCodingChange: (include: boolean) => void;
}

export const Step3ModeConfig: React.FC<Step3ModeConfigProps> = ({
  interviewType,
  onInterviewTypeChange,
  includeCoding,
  onIncludeCodingChange,
}) => {
  const isChat = interviewType === 'TEXT_CHAT' || interviewType === 'TEXT';
  const isVideo = interviewType === 'VIDEO_CALL';

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Step Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
          Bước 3: Cấu hình buổi phỏng vấn
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Phiên phỏng vấn được thiết kế theo quy chuẩn doanh nghiệp (~30-40 phút), khảo sát toàn diện mọi khía cạnh năng lực của ứng viên.
        </p>
      </div>

      {/* ================= 1. HÌNH THỨC PHỎNG VẤN ================= */}
      <div className="space-y-3">
        <label className="block text-sm font-bold text-slate-900 dark:text-slate-100">
          1. Hình thức phỏng vấn:
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Option 1: Chat / Text */}
          <button
            type="button"
            onClick={() => onInterviewTypeChange('TEXT_CHAT')}
            className={`p-4 rounded-2xl text-left border transition-all duration-200 flex items-start gap-3.5 cursor-pointer ${
              isChat
                ? 'bg-brand-50/70 dark:bg-brand-950/40 border-brand-500 text-slate-900 dark:text-white ring-2 ring-brand-500/20 shadow-sm'
                : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-750'
            }`}
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                isChat
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
              }`}
            >
              <MessageSquare className="w-5 h-5" />
            </div>
            <div className="space-y-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm">Văn bản (Chat tương tác)</span>
                {isChat && (
                  <span className="w-2 h-2 rounded-full bg-brand-600 dark:bg-brand-400" />
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Tương tác gõ phím trực tiếp với Devie. Thích hợp rèn luyện phản xạ logic, phân tích mã nguồn và giải thích thuật ngữ.
              </p>
            </div>
          </button>

          {/* Option 2: Video Call */}
          <button
            type="button"
            onClick={() => onInterviewTypeChange('VIDEO_CALL')}
            className={`p-4 rounded-2xl text-left border transition-all duration-200 flex items-start gap-3.5 cursor-pointer ${
              isVideo
                ? 'bg-brand-50/70 dark:bg-brand-950/40 border-brand-500 text-slate-900 dark:text-white ring-2 ring-brand-500/20 shadow-sm'
                : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-750'
            }`}
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                isVideo
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
              }`}
            >
              <Video className="w-5 h-5" />
            </div>
            <div className="space-y-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm">Video Call (Mô phỏng 1:1)</span>
                {isVideo && (
                  <span className="w-2 h-2 rounded-full bg-brand-600 dark:bg-brand-400" />
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Tương tác thoại giọng nói STT/TTS cùng AI Avatar & giám sát tác phong (Webcam + Microphone).
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* ================= 2. TÙY CHỌN LIVE CODING (TOGGLE) ================= */}
      <div className="space-y-2">
        <label className="block text-sm font-bold text-slate-900 dark:text-slate-100">
          2. Tùy chọn bài thi Lập trình thực hành (Live Coding):
        </label>

        <div
          onClick={() => onIncludeCodingChange(!includeCoding)}
          className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 select-none ${
            includeCoding
              ? 'bg-brand-50/70 dark:bg-brand-950/40 border-brand-500 ring-2 ring-brand-500/20 shadow-sm'
              : 'bg-white dark:bg-slate-800/80 border-slate-200/90 dark:border-slate-700/80 hover:border-slate-300 dark:hover:border-slate-600'
          }`}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                includeCoding
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
              }`}
            >
              <Terminal className="w-5 h-5" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-slate-900 dark:text-white">
                  Bao gồm Live Coding thực hành
                </span>
                {includeCoding ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-brand-100 dark:bg-brand-900/60 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
                    Đã bật
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400">
                    Tắt (Không code)
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {includeCoding
                  ? 'Buổi phỏng vấn sẽ có thêm câu hỏi viết code/thuật toán thực tế trên trình soạn thảo tích hợp.'
                  : 'Chỉ phỏng vấn trao đổi lý thuyết, tư duy xử lý và đọc hiểu mã nguồn (AI không yêu cầu viết code).'}
              </p>
            </div>
          </div>

          {/* Toggle Switch Button */}
          <button
            type="button"
            role="switch"
            aria-checked={includeCoding}
            onClick={(e) => {
              e.stopPropagation();
              onIncludeCodingChange(!includeCoding);
            }}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 ${
              includeCoding ? 'bg-brand-600' : 'bg-slate-300 dark:bg-slate-650'
            }`}
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                includeCoding ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
};
