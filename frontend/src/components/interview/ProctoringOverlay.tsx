import React from 'react';
import { Eye, ShieldCheck, Shirt, Sparkles, Mic, Maximize, AlertTriangle } from 'lucide-react';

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
  isProctoringActive = true,
  isFullscreen = true,
  violationCount = 0,
  isLookingAway = false,
  fps = 10,
  isVisionReady = true,
}) => {
  return (
    <div className="absolute inset-0 pointer-events-none p-3.5 flex flex-col justify-between">
      {/* Top Bar Indicators */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        {/* Left: AI Proctoring Active Badge & Fullscreen Badge */}
        <div className="flex items-center gap-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/75 border border-slate-800/80 text-emerald-400 text-xs font-semibold backdrop-blur-md shadow-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>AI Proctoring {isProctoringActive ? 'Bảo Vệ' : 'Tạm Dừng'}</span>
          </div>

          <div className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-md border ${
            isFullscreen
              ? 'bg-slate-950/75 border-slate-800 text-slate-300'
              : 'bg-rose-950/80 border-rose-800 text-rose-300 animate-pulse'
          }`}>
            <Maximize className="w-3 h-3 text-brand-400" />
            <span>{isFullscreen ? 'F11 Kiosk' : 'Mất F11'}</span>
          </div>

          {violationCount > 0 && (
            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-950/80 border border-rose-800 text-[11px] font-bold text-rose-300 backdrop-blur-md">
              <AlertTriangle className="w-3 h-3 text-rose-400" />
              <span>Vi phạm: {violationCount}/3</span>
            </div>
          )}
        </div>

        {/* Right: Dual Sensors Pill */}
        <div className="flex items-center gap-2">
          {/* Eye Focus Meter */}
          <div className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/75 border text-[11px] font-medium backdrop-blur-md transition-colors ${
            isLookingAway ? 'border-amber-500/80 text-amber-300 bg-amber-950/40' : 'border-slate-800 text-slate-200'
          }`}>
            <Eye className={`w-3.5 h-3.5 ${isLookingAway ? 'text-amber-400 animate-pulse' : 'text-brand-400'}`} />
            <span>Tập trung:</span>
            <span className={`font-bold ${focusScore < 70 ? 'text-amber-400' : 'text-emerald-400'}`}>
              {Math.round(focusScore)}%
            </span>
          </div>

          {/* Attire Score */}
          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/75 border border-slate-800 text-[11px] font-medium text-slate-200 backdrop-blur-md" title={attireLabel || 'Trang phục'}>
            <Shirt className="w-3.5 h-3.5 text-indigo-400" />
            <span>Trang phục:</span>
            <span className="font-bold text-emerald-400">{Math.round(attireScore)}%</span>
          </div>
        </div>
      </div>

      {/* Cảnh báo nhìn lệch hướng mắt / quay đầu quá 3 giây */}
      {isLookingAway && (
        <div className="self-center px-4 py-2 rounded-2xl bg-amber-500/90 text-slate-950 text-xs font-bold flex items-center gap-2 shadow-2xl backdrop-blur-md animate-bounce">
          <AlertTriangle className="w-4 h-4 text-slate-950" />
          <span>Chú ý: Bạn đang nhìn ra ngoài màn hình hoặc quay đầu. Hãy nhìn vào camera!</span>
        </div>
      )}

      {/* Center Reticle / Focus Frame (Subtle) */}
      <div className="self-center w-48 h-48 border border-white/10 rounded-full flex items-center justify-center opacity-40">
        <div className="w-2 h-2 rounded-full bg-white/20" />
      </div>

      {/* Bottom Bar Audio Waveform Meter & MediaPipe Indicator */}
      <div className="flex items-center justify-between">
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

        <div className="flex items-center gap-2">
          {attireLabel && (
            <div className="hidden md:inline-flex items-center gap-1 text-[10px] text-slate-400 px-2 py-0.5 rounded-lg bg-slate-950/60 backdrop-blur-xs">
              <Shirt className="w-2.5 h-2.5 text-indigo-400" />
              <span className="truncate max-w-[150px]">{attireLabel}</span>
            </div>
          )}

          <div className="inline-flex items-center gap-1 text-[11px] text-slate-400 px-2.5 py-1 rounded-xl bg-slate-950/60 backdrop-blur-xs">
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>{isVisionReady ? `MediaPipe ${fps || 10} FPS` : 'Đang nạp Vision...'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
