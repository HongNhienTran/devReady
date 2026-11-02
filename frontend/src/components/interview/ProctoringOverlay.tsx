import React from 'react';
import { Eye, Shirt, Mic, AlertTriangle } from 'lucide-react';

interface ProctoringOverlayProps {
  focusScore?: number;
  attireScore?: number;
  attireLabel?: string;
  isSpeaking?: boolean;
  micVolume?: number;
  isProctoringActive?: boolean;
  isFullscreen?: boolean;
  violationCount?: number;
  isLookingAway?: boolean;
  fps?: number;
  isVisionReady?: boolean;
}

export const ProctoringOverlay: React.FC<ProctoringOverlayProps> = ({
  focusScore = 95,
  attireScore = 96,
  attireLabel,
  isSpeaking = false,
  micVolume = 0,
  isProctoringActive: _isProctoringActive = true,
  isFullscreen: _isFullscreen = true,
  violationCount = 0,
  isLookingAway = false,
  fps: _fps = 10,
  isVisionReady: _isVisionReady = true,
}) => {
  const isAttireWarning = Boolean(
    (attireScore !== undefined && attireScore < 75) ||
    (attireLabel && attireLabel.toLowerCase().includes('chưa phù hợp'))
  );

  return (
    <div className="absolute inset-0 pointer-events-none p-3.5 flex flex-col justify-between overflow-hidden">
      {/* Top Bar Indicators - Chỉ hiển thị các tag % tập trung và % trang phục để tránh phân tâm */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        {/* Left: Cảnh báo vi phạm (nếu có vi phạm) */}
        <div>
          {violationCount > 0 && (
            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-950/80 border border-rose-800 text-[11px] font-bold text-rose-300 backdrop-blur-md">
              <AlertTriangle className="w-3 h-3 text-rose-400" />
              <span>Vi phạm: {violationCount}/3</span>
            </div>
          )}
        </div>

        {/* Right: Dual Sensors Pill - % Tập trung & % Trang phục */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Eye Focus Meter */}
          <div
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/75 border text-[11px] font-medium backdrop-blur-md transition-colors ${
              isLookingAway ? 'border-amber-500/80 text-amber-300 bg-amber-950/40' : 'border-slate-800 text-slate-200'
            }`}
          >
            <Eye className={`w-3.5 h-3.5 ${isLookingAway ? 'text-amber-400 animate-pulse' : 'text-brand-400'}`} />
            <span>Tập trung:</span>
            <span className={`font-bold ${focusScore < 70 ? 'text-amber-400' : 'text-emerald-400'}`}>
              {Math.round(focusScore)}%
            </span>
          </div>

          {/* Attire Score */}
          <div
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/75 border text-[11px] font-medium backdrop-blur-md transition-colors ${
              isAttireWarning ? 'border-rose-500/80 text-rose-300 bg-rose-950/40' : 'border-slate-800 text-slate-200'
            }`}
            title={attireLabel || 'Trang phục'}
          >
            <Shirt className={`w-3.5 h-3.5 ${isAttireWarning ? 'text-rose-400 animate-pulse' : 'text-indigo-400'}`} />
            <span>Trang phục:</span>
            <span className={`font-bold ${isAttireWarning ? 'text-rose-400' : 'text-emerald-400'}`}>
              {Math.round(attireScore)}%
            </span>
          </div>
        </div>
      </div>

      {/* Cảnh báo nhắc nhở trang phục hoặc nhìn lệch hướng mắt */}
      <div className="space-y-2 flex flex-col items-center">
        {isLookingAway && (
          <div className="px-4 py-2 rounded-2xl bg-amber-500/95 text-slate-950 text-xs font-bold flex items-center gap-2 shadow-2xl backdrop-blur-md animate-bounce border border-amber-300/60 max-w-[95%] text-center">
            <AlertTriangle className="w-4 h-4 text-slate-950 shrink-0" />
            <span>Chú ý: Bạn đang nhìn ra ngoài màn hình hoặc quay đầu. Hãy nhìn vào camera!</span>
          </div>
        )}

        {isAttireWarning && (
          <div className="px-4 py-2 rounded-2xl bg-rose-600/95 text-white text-xs font-bold flex items-center gap-2 shadow-2xl backdrop-blur-md animate-fadeIn border border-rose-400/50 max-w-[95%] text-center">
            <Shirt className="w-4 h-4 text-rose-200 shrink-0" />
            <span className="leading-snug">
              Nhắc nhở: {attireLabel || 'Trang phục chưa phù hợp với phỏng vấn chuyên nghiệp'}. Bạn nên mặc áo có cổ / sơ mi lịch sự.
            </span>
          </div>
        )}
      </div>

      {/* Center Reticle / Focus Frame (Subtle) */}
      <div className="self-center w-40 h-40 sm:w-48 sm:h-48 border border-white/10 rounded-full flex items-center justify-center opacity-40">
        <div className="w-2 h-2 rounded-full bg-white/20" />
      </div>

      {/* Bottom Bar Audio Waveform Meter */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-slate-950/80 border border-slate-800/80 backdrop-blur-md text-xs text-slate-300">
          <Mic className={`w-3.5 h-3.5 ${isSpeaking ? 'text-brand-400 animate-bounce' : 'text-slate-500'}`} />
          <span>{isSpeaking ? 'Đang nói...' : 'Đang lắng nghe'}</span>
          <div className="flex items-center gap-0.5 w-16 h-3">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
              const active = micVolume > i * 10;
              return (
                <span
                  key={i}
                  className={`w-1 rounded-full transition-all duration-75 ${
                    active ? 'bg-gradient-to-t from-emerald-400 to-brand-400' : 'bg-slate-700/60'
                  }`}
                  style={{
                    height: active ? `${Math.min(100, (micVolume / 100) * 12 + 4)}px` : '3px',
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
