import React from 'react';
import { Eye, ShieldCheck, Shirt, Sparkles, Mic } from 'lucide-react';

interface ProctoringOverlayProps {
  focusScore?: number;
  attireScore?: number;
  isSpeaking?: boolean;
  micVolume?: number;
  isProctoringActive?: boolean;
}

export const ProctoringOverlay: React.FC<ProctoringOverlayProps> = ({
  focusScore = 95,
  attireScore = 96,
  isSpeaking = false,
  micVolume = 0,
  isProctoringActive = true,
}) => {
  return (
    <div className="absolute inset-0 pointer-events-none p-3.5 flex flex-col justify-between">
      {/* Top Bar Indicators */}
      <div className="flex items-center justify-between">
        {/* Left: AI Proctoring Active Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/75 border border-slate-800/80 text-emerald-400 text-xs font-semibold backdrop-blur-md shadow-lg">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>AI Proctoring {isProctoringActive ? 'Bảo Vệ' : 'Tạm Dừng'}</span>
        </div>

        {/* Right: Dual Sensors Pill */}
        <div className="flex items-center gap-2">
          {/* Eye Focus Meter */}
          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/75 border border-slate-800 text-[11px] font-medium text-slate-200 backdrop-blur-md">
            <Eye className="w-3.5 h-3.5 text-brand-400" />
            <span>Tập trung:</span>
            <span className="font-bold text-emerald-400">{Math.round(focusScore)}%</span>
          </div>

          {/* Attire Score */}
          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/75 border border-slate-800 text-[11px] font-medium text-slate-200 backdrop-blur-md">
            <Shirt className="w-3.5 h-3.5 text-indigo-400" />
            <span>Trang phục:</span>
            <span className="font-bold text-emerald-400">{Math.round(attireScore)}%</span>
          </div>
        </div>
      </div>

      {/* Center Reticle / Focus Frame (Subtle) */}
      <div className="self-center w-48 h-48 border border-white/10 rounded-full flex items-center justify-center opacity-40">
        <div className="w-2 h-2 rounded-full bg-white/20" />
      </div>

      {/* Bottom Bar Audio Waveform Meter */}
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

        <div className="inline-flex items-center gap-1 text-[11px] text-slate-400 px-2.5 py-1 rounded-xl bg-slate-950/60 backdrop-blur-xs">
          <Sparkles className="w-3 h-3 text-amber-400" />
          <span>MediaPipe 10 FPS</span>
        </div>
      </div>
    </div>
  );
};
