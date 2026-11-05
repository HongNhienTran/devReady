interface Step3ModeConfigProps {
  interviewType: 'VIDEO_CALL' | 'TEXT_CHAT' | 'TEXT' | '';
  onInterviewTypeChange: (type: 'VIDEO_CALL' | 'TEXT_CHAT') => void;
}

export const Step3ModeConfig: React.FC<Step3ModeConfigProps> = ({
  interviewType,
  onInterviewTypeChange,
}) => {
  const isChat = interviewType === 'TEXT_CHAT' || interviewType === 'TEXT';
  const isVideo = interviewType === 'VIDEO_CALL';

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Step Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
          Cấu hình buổi phỏng vấn
        </h3>
      </div>

      {/* ================= HÌNH THỨC PHỎNG VẤN ================= */}
      <div className="space-y-3">
        <label className="block text-sm font-bold text-slate-900 dark:text-slate-100">
          Hình thức phỏng vấn:
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Option 1: Chat / Text */}
          <button
            type="button"
            onClick={() => onInterviewTypeChange('TEXT_CHAT')}
            className={`p-4 rounded-2xl text-left border transition-all duration-200 flex items-center gap-3.5 cursor-pointer group ${isChat
              ? 'bg-brand-50/70 dark:bg-brand-950/40 border-brand-500 text-slate-900 dark:text-white ring-2 ring-brand-500/20 shadow-sm'
              : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-750'
              }`}
          >
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl overflow-hidden shrink-0 flex items-center justify-center drop-shadow-xs group-hover:scale-105 transition-transform duration-200">
              <img
                src="/icons/interview/icon_text_chat.png"
                alt="Văn bản (Chat tương tác)"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="space-y-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm">Chat tương tác</span>
              </div>
            </div>
          </button>

          {/* Option 2: Video Call */}
          <button
            type="button"
            onClick={() => onInterviewTypeChange('VIDEO_CALL')}
            className={`p-4 rounded-2xl text-left border transition-all duration-200 flex items-center gap-3.5 cursor-pointer group ${isVideo
              ? 'bg-brand-50/70 dark:bg-brand-950/40 border-brand-500 text-slate-900 dark:text-white ring-2 ring-brand-500/20 shadow-sm'
              : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-750'
              }`}
          >
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl overflow-hidden shrink-0 flex items-center justify-center drop-shadow-xs group-hover:scale-105 transition-transform duration-200">
              <img
                src="/icons/interview/icon_video_call.png"
                alt="Video Call (Mô phỏng 1:1)"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="space-y-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm">Video Call</span>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
