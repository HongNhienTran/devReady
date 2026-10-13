import React from 'react';
import {
  Video,
  MessageSquare,
  Clock,
  ShieldCheck,
  Sparkles,
  Terminal,
  Code2,
  CheckCircle2,
  BookOpen,
  Briefcase,
  Bug,
  Compass,
} from 'lucide-react';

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
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>Bước 3: Cấu hình buổi phỏng vấn</span>
          </h3>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
            Mô phỏng tuyển dụng thực tế
          </span>
        </div>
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

      {/* ================= 2. TÙY CHỌN LIVE CODING ================= */}
      <div className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <label className="block text-sm font-bold text-slate-900 dark:text-slate-100">
            2. Tùy chọn bài thi Lập trình thực hành (Live Coding):
          </label>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {includeCoding ? 'Đã bật thi viết code' : 'Không yêu cầu viết code'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Card A: Không viết code (Mặc định) */}
          <div
            onClick={() => onIncludeCodingChange(false)}
            className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 select-none ${
              !includeCoding
                ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-500 ring-2 ring-emerald-500/20 shadow-sm'
                : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-650 opacity-80 hover:opacity-100'
            }`}
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                !includeCoding
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
              }`}
            >
              <ShieldCheck className="w-5 h-5" />
            </div>

            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm text-slate-900 dark:text-white">
                  Phỏng vấn trao đổi (Không code)
                </span>
                {!includeCoding && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-600 text-white">
                    Khuyên dùng
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Đánh giá qua lý thuyết, tư duy giải quyết vấn đề, đọc hiểu code và xử lý lỗi tình huống. <strong>AI cam kết tuyệt đối không yêu cầu viết code</strong>.
              </p>
            </div>
          </div>

          {/* Card B: Bật viết code (Live Coding) */}
          <div
            onClick={() => onIncludeCodingChange(true)}
            className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 select-none ${
              includeCoding
                ? 'bg-purple-50/70 dark:bg-purple-950/40 border-purple-500 ring-2 ring-purple-500/20 shadow-sm'
                : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-650 opacity-80 hover:opacity-100'
            }`}
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                includeCoding
                  ? 'bg-purple-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
              }`}
            >
              <Terminal className="w-5 h-5" />
            </div>

            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm text-slate-900 dark:text-white">
                  Bao gồm Live Coding thực hành
                </span>
                {includeCoding && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-600 text-white">
                    Đã kích hoạt
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Buổi phỏng vấn sẽ có thêm câu hỏi viết thuật toán/hàm thực tế, ứng viên thao tác code trực tiếp trên trình soạn thảo tích hợp.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ================= 3. QUY CHUẨN BUỔI PHỎNG VẤN THỰC TẾ ================= */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-brand-50/40 dark:from-slate-850 dark:to-brand-950/20 border border-slate-200/90 dark:border-slate-700/80 space-y-3.5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-brand-500" />
            Quy chuẩn phỏng vấn chuyên nghiệp (Standard Interview)
          </span>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Ước tính: ~30 - 40 phút (6 - 8 câu hỏi)
          </span>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          AI Devie sẽ lần lượt khảo sát các năng lực trọng yếu phù hợp với cấp bậc và vị trí ứng tuyển của bạn:
        </p>

        {/* 7 Core competencies pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 flex items-center gap-2">
            <BookOpen className="w-3.5 h-3.5 text-blue-500 shrink-0" />
            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">Lý thuyết nền tảng</span>
          </div>
          <div className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 flex items-center gap-2">
            <Code2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">Đọc hiểu mã nguồn</span>
          </div>
          <div className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 flex items-center gap-2">
            <Bug className="w-3.5 h-3.5 text-rose-500 shrink-0" />
            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">Gỡ lỗi & Tối ưu</span>
          </div>
          <div className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">Kiểm thử phần mềm</span>
          </div>
          <div className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 flex items-center gap-2">
            <Briefcase className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">Kinh nghiệm dự án</span>
          </div>
          <div className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 flex items-center gap-2">
            <Compass className="w-3.5 h-3.5 text-teal-500 shrink-0" />
            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">Học hỏi & Trách nhiệm</span>
          </div>
          <div className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 flex items-center gap-2 col-span-2">
            <Terminal className="w-3.5 h-3.5 text-purple-500 shrink-0" />
            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
              {includeCoding ? 'Lập trình thực hành (Đang bật)' : 'Lập trình thực hành (Đang tắt)'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200/70 dark:border-slate-700">
          <Clock className="w-3.5 h-3.5 text-brand-500 shrink-0" />
          <span>
            Hệ thống ưu tiên tái sử dụng ngân hàng câu hỏi chuẩn hóa trong cơ sở dữ liệu trước khi yêu cầu AI sinh câu hỏi mới.
          </span>
        </div>
      </div>
    </div>
  );
};
