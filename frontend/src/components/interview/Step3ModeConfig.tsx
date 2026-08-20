import React from 'react';
import { InterviewType } from '@/types';
import { Video, MessageSquare, Clock, ShieldCheck, Sparkles } from 'lucide-react';

interface Step3ModeConfigProps {
  interviewType: InterviewType;
  onInterviewTypeChange: (type: InterviewType) => void;
}

export const Step3ModeConfig: React.FC<Step3ModeConfigProps> = ({
  interviewType,
  onInterviewTypeChange
}) => {
  return (
    <div className="space-y-5">
      {/* Step Header */}
      <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
          Cấu hình phỏng vấn
        </h3>
      </div>

      {/* Mode Selector Radio Group */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 min-w-[150px]">
            Hình thức phỏng vấn:
          </span>

          <div className="flex items-center flex-wrap gap-4">
            {/* Option 1: Chat / Text */}
            <label
              className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium cursor-pointer transition-all duration-200 border ${
                interviewType === 'TEXT'
                  ? 'bg-brand-50 dark:bg-brand-950/70 border-brand-500 text-brand-700 dark:text-brand-300 font-semibold shadow-sm ring-2 ring-brand-500/20'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
              }`}
            >
              <input
                type="radio"
                name="interview_mode"
                value="TEXT"
                checked={interviewType === 'TEXT'}
                onChange={() => onInterviewTypeChange('TEXT')}
                className="sr-only"
              />
              <span
                className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                  interviewType === 'TEXT'
                    ? 'border-brand-600 bg-brand-600'
                    : 'border-slate-400 dark:border-slate-500'
                }`}
              >
                {interviewType === 'TEXT' && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
              </span>
              <MessageSquare className="w-4 h-4 text-brand-500" />
              <span>Văn bản (Dạng chat)</span>
            </label>

            {/* Option 2: Video Call */}
            <label
              className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium cursor-pointer transition-all duration-200 border ${
                interviewType === 'VIDEO_CALL'
                  ? 'bg-brand-50 dark:bg-brand-950/70 border-brand-500 text-brand-700 dark:text-brand-300 font-semibold shadow-sm ring-2 ring-brand-500/20'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
              }`}
            >
              <input
                type="radio"
                name="interview_mode"
                value="VIDEO_CALL"
                checked={interviewType === 'VIDEO_CALL'}
                onChange={() => onInterviewTypeChange('VIDEO_CALL')}
                className="sr-only"
              />
              <span
                className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                  interviewType === 'VIDEO_CALL'
                    ? 'border-brand-600 bg-brand-600'
                    : 'border-slate-400 dark:border-slate-500'
                }`}
              >
                {interviewType === 'VIDEO_CALL' && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
              </span>
              <Video className="w-4 h-4 text-brand-500" />
              <span>Video call</span>
            </label>
          </div>
        </div>

        {/* Dynamic Mode Details Box */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3 transition-all duration-300">
          {interviewType === 'VIDEO_CALL' ? (
            <>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                Hình thức này bao gồm một cuộc phỏng vấn trực tuyến thông qua <strong>video call</strong>, giúp đánh giá khả năng giao tiếp, trang phục, phong thái và khả năng trình bày chuyên nghiệp của ứng viên trước hội đồng tuyển dụng AI.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs sm:text-sm">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <Clock className="w-4 h-4 text-brand-500 shrink-0" />
                  <span><strong>Thời gian dự kiến:</strong> 30 - 45 phút</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span><strong>Yêu cầu:</strong> Camera, Microphone & Đường truyền ổn định</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 text-xs text-amber-800 dark:text-amber-300 space-y-1">
                <p className="font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Lưu ý chuẩn bị trước khi vào phòng:
                </p>
                <p className="leading-relaxed">
                  Chuẩn bị trang phục lịch sự, không gian yên tĩnh, đủ ánh sáng và kiểm tra quyền truy cập Camera/Mic trên trình duyệt.
                </p>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                Hình thức phỏng vấn qua <strong>tin nhắn văn bản (Chat)</strong> tương tác trực tiếp với AI Devie. Thích hợp rèn luyện tư duy logic, phản xạ trả lời nhanh và cấu trúc câu chữ kỹ thuật chuẩn mực.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs sm:text-sm">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <Clock className="w-4 h-4 text-brand-500 shrink-0" />
                  <span><strong>Thời gian dự kiến:</strong> 20 - 30 phút</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span><strong>Yêu cầu:</strong> Bàn phím gõ tiếng Việt / Tiếng Anh rõ ràng</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
