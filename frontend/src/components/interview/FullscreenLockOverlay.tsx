import React from 'react';
import { ShieldAlert, Maximize, AlertCircle, Lock, AlertOctagon, FileText, LogOut } from 'lucide-react';

interface FullscreenLockOverlayProps {
  isLocked: boolean;
  violationCount: number;
  maxViolations?: number;
  lastViolationReason?: string;
  focusScore?: number;
  onResume: () => void;
  isInitialPrompt?: boolean;
  isTerminated?: boolean;
  onViewReport?: () => void;
  onExitSession?: () => void;
}

export const FullscreenLockOverlay: React.FC<FullscreenLockOverlayProps> = ({
  isLocked,
  violationCount,
  maxViolations = 3,
  lastViolationReason,
  focusScore = 100,
  onResume,
  isInitialPrompt = false,
  isTerminated = false,
  onViewReport,
  onExitSession,
}) => {
  if (!isLocked) return null;

  const isActuallyTerminated = isTerminated || violationCount >= maxViolations;
  const isWarningHigh = violationCount >= maxViolations - 1;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-fadeIn select-none">
      <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-scaleUp">
        {/* Header Alert Strip */}
        <div className={`px-6 py-4 flex items-center gap-3 ${
          isInitialPrompt
            ? 'bg-brand-50 dark:bg-brand-950/50 border-b border-brand-100 dark:border-brand-900/50 text-brand-700 dark:text-brand-300'
            : isActuallyTerminated
            ? 'bg-rose-50 dark:bg-rose-950/70 border-b border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300'
            : isWarningHigh
            ? 'bg-amber-50 dark:bg-amber-950/60 border-b border-amber-100 dark:border-amber-900/50 text-amber-800 dark:text-amber-300'
            : 'bg-amber-50 dark:bg-amber-950/60 border-b border-amber-100 dark:border-amber-900/50 text-amber-800 dark:text-amber-300'
        }`}>
          {isInitialPrompt ? (
            <div className="w-10 h-10 rounded-xl bg-brand-500/15 flex items-center justify-center text-brand-600 dark:text-brand-400 shrink-0">
              <Maximize className="w-5 h-5" />
            </div>
          ) : isActuallyTerminated ? (
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0 animate-pulse">
              <AlertOctagon className="w-5 h-5" />
            </div>
          ) : (
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isWarningHigh
                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
            }`}>
              <ShieldAlert className="w-5 h-5" />
            </div>
          )}

          <div>
            <h3 className="text-sm font-bold">
              {isInitialPrompt
                ? 'Yêu cầu Bật Toàn Màn Hình (Kiosk Mode)'
                : isActuallyTerminated
                ? 'Buổi Phỏng Vấn Bị Đình Chỉ (Dừng Phỏng Vấn)'
                : 'Cảnh Báo Giám Sát & Tính Trung Thực'}
            </h3>
            <p className="text-xs opacity-90">
              {isInitialPrompt
                ? 'Bảo đảm môi trường phỏng vấn minh bạch và tập trung'
                : isActuallyTerminated
                ? `Vi phạm quy chế phỏng vấn quá giới hạn cho phép (${violationCount}/${maxViolations})`
                : 'Phát hiện hành vi rời khỏi giao diện phỏng vấn'}
            </p>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {isInitialPrompt ? (
            <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <p>
                Để đảm bảo tính khách quan và trung thực, hệ thống AI Devie yêu cầu buổi phỏng vấn diễn ra ở <strong>chế độ toàn màn hình (Full Screen)</strong>.
              </p>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200">
                  <Lock className="w-4 h-4 text-brand-500" />
                  <span>Quy định trong phòng phỏng vấn:</span>
                </div>
                <ul className="space-y-1.5 pl-6 list-disc text-slate-500 dark:text-slate-400">
                  <li>Không thoát chế độ toàn màn hình hoặc ấn phím Esc / F11</li>
                  <li>Không chuyển tab trình duyệt hoặc mở ứng dụng khác (Alt+Tab)</li>
                  <li>Không sao chép nội dung câu hỏi ra ngoài</li>
                </ul>
              </div>
            </div>
          ) : isActuallyTerminated ? (
            <div className="space-y-4">
              {/* Termination Notice Box */}
              <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-rose-700 dark:text-rose-400">
                  <AlertOctagon className="w-4 h-4 text-rose-600" />
                  <span>Buổi phỏng vấn đã chính thức bị hủy bỏ ngay lập tức</span>
                </div>
                <p className="text-xs text-rose-600 dark:text-rose-300 leading-relaxed pl-6">
                  Bạn đã vi phạm quy chế phỏng vấn <strong>quá {maxViolations} lần</strong>. Hệ thống đã khóa phiên phỏng vấn để đảm bảo tính công bằng và minh bạch.
                </p>
              </div>

              {/* Status Metrics Bar */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-rose-200 dark:border-rose-900/40 text-center">
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">
                    Số lần vi phạm
                  </span>
                  <span className="text-base font-extrabold text-rose-600">
                    {violationCount} / {maxViolations} (Vượt ngưỡng)
                  </span>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-rose-200 dark:border-rose-900/40 text-center">
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">
                    Điểm tác phong & trung thực
                  </span>
                  <span className="text-base font-extrabold text-rose-600">
                    0% (Đình chỉ)
                  </span>
                </div>
              </div>

              {/* Reason Box */}
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 text-xs">
                <span className="text-slate-500 dark:text-slate-400">Lý do vi phạm gần nhất: </span>
                <span className="font-semibold text-rose-600 dark:text-rose-400">
                  {lastViolationReason || 'Thoát toàn màn hình hoặc rời cửa sổ phỏng vấn'}
                </span>
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center leading-relaxed">
                Biên bản ghi nhận các hành vi vi phạm đã được đồng bộ vào hệ thống đánh giá phỏng vấn.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Reason Box */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <AlertCircle className="w-4 h-4 text-amber-500" />
                  <span>Nguyên nhân cảnh báo:</span>
                </div>
                <p className="text-xs font-bold text-rose-600 dark:text-rose-400 pl-6">
                  {lastViolationReason || 'Thoát khỏi chế độ toàn màn hình hoặc chuyển tab'}
                </p>
              </div>

              {/* Status Metrics Bar */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-center">
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">
                    Số lần vi phạm
                  </span>
                  <span className={`text-base font-extrabold ${
                    isWarningHigh ? 'text-rose-600' : 'text-amber-600 dark:text-amber-400'
                  }`}>
                    {violationCount} / {maxViolations}
                  </span>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-center">
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">
                    Điểm tác phong & trung thực
                  </span>
                  <span className="text-base font-extrabold text-brand-600 dark:text-brand-400">
                    {Math.round(focusScore)}%
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 text-center leading-relaxed">
                Mỗi lần thoát toàn màn hình hoặc đổi ứng dụng sẽ được ghi nhận và trừ điểm tác phong. Nếu vi phạm quá {maxViolations} lần, buổi phỏng vấn sẽ bị <strong>hủy bỏ ngay lập tức</strong>.
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-2">
            {isActuallyTerminated ? (
              <div className="flex flex-col sm:flex-row gap-2.5">
                {onViewReport && (
                  <button
                    type="button"
                    onClick={onViewReport}
                    className="flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-bold text-xs shadow-lg shadow-rose-600/25 active:scale-98 transition cursor-pointer"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Xem Báo Cáo Phỏng Vấn</span>
                  </button>
                )}
                {onExitSession && (
                  <button
                    type="button"
                    onClick={onExitSession}
                    className="flex items-center justify-center gap-2 py-3 px-5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs active:scale-98 transition cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Rời Phòng</span>
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={onResume}
                className="w-full flex items-center justify-center gap-2.5 py-3 px-6 rounded-2xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-brand-500/25 active:scale-98 transition cursor-pointer"
              >
                <Maximize className="w-4 h-4" />
                <span>{isInitialPrompt ? 'Bật toàn màn hình & Bắt đầu' : 'Quay lại toàn màn hình & Tiếp tục'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
