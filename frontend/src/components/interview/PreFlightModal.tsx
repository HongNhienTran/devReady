import React, { useEffect, useRef, useState } from 'react';
import { Camera, Mic, Volume2, Sun, CheckCircle2, AlertTriangle, Play, X, RefreshCw, Maximize, ShieldCheck } from 'lucide-react';

interface PreFlightModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
  mode?: 'VIDEO_CALL' | 'TEXT_CHAT';
  includeCoding?: boolean;
}

export const PreFlightModal: React.FC<PreFlightModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
  mode = 'VIDEO_CALL',
  includeCoding = false,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const [cameraStatus, setCameraStatus] = useState<'CHECKING' | 'READY' | 'ERROR'>('CHECKING');
  const [micStatus, setMicStatus] = useState<'CHECKING' | 'READY' | 'ERROR'>('CHECKING');
  const [micVolume, setMicVolume] = useState<number>(0);
  const [brightnessLevel, setBrightnessLevel] = useState<'GOOD' | 'LOW' | 'HIGH'>('GOOD');
  const [brightnessScore, setBrightnessScore] = useState<number>(75);

  const stopTracks = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => { });
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const startMediaCheck = async () => {
    stopTracks();
    setCameraStatus('CHECKING');
    setMicStatus('CHECKING');

    try {
      const constraints: MediaStreamConstraints = {
        video: mode === 'VIDEO_CALL' ? { width: 640, height: 480 } : false,
        audio: true,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      // 1. Setup Camera Video Preview
      if (mode === 'VIDEO_CALL' && videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => { });
        setCameraStatus('READY');
      } else {
        setCameraStatus('READY');
      }

      // 2. Setup Mic Volume Analyser
      const audioTracks = stream.getAudioTracks();
      if (audioTracks.length > 0) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        const audioCtx = new AudioCtx();
        audioContextRef.current = audioCtx;

        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        analyserRef.current = analyser;

        const source = audioCtx.createMediaStreamSource(stream);
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const checkVolume = () => {
          if (!analyserRef.current) return;
          analyserRef.current.getByteFrequencyData(dataArray);

          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
          }
          const avg = sum / dataArray.length;
          const normalized = Math.min(100, Math.round((avg / 128) * 100));
          setMicVolume(normalized);

          // Simple brightness estimation from video if available
          if (videoRef.current && videoRef.current.videoWidth > 0) {
            const canvas = document.createElement('canvas');
            canvas.width = 64;
            canvas.height = 48;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(videoRef.current, 0, 0, 64, 48);
              const imgData = ctx.getImageData(0, 0, 64, 48).data;
              let rSum = 0;
              for (let i = 0; i < imgData.length; i += 4) {
                rSum += (imgData[i] + imgData[i + 1] + imgData[i + 2]) / 3;
              }
              const avgLum = rSum / (imgData.length / 4);
              const lumPercent = Math.round((avgLum / 255) * 100);
              setBrightnessScore(lumPercent);

              if (lumPercent < 30) setBrightnessLevel('LOW');
              else if (lumPercent > 85) setBrightnessLevel('HIGH');
              else setBrightnessLevel('GOOD');
            }
          }

          animationFrameRef.current = requestAnimationFrame(checkVolume);
        };

        checkVolume();
        setMicStatus('READY');
      } else {
        setMicStatus('ERROR');
      }
    } catch (err) {
      console.warn('>>> Pre-flight media check failed:', err);
      if (mode === 'VIDEO_CALL') setCameraStatus('ERROR');
      setMicStatus('ERROR');
    }
  };

  useEffect(() => {
    if (isOpen) {
      startMediaCheck();
    } else {
      stopTracks();
    }
    return () => {
      stopTracks();
    };
  }, [isOpen, mode]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-scaleUp">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-50 dark:bg-brand-950/50 border border-brand-200 dark:border-brand-800/60 flex items-center justify-center text-brand-600 dark:text-brand-400">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Kiểm Tra Thiết Bị & Phòng Phỏng Vấn
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Đảm bảo Camera, Micro và Ánh sáng sẵn sàng trước khi gặp AI Devie
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          {/* Top Video Preview & Indicators */}
          {mode === 'VIDEO_CALL' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              {/* Webcam Feed Box */}
              <div className="md:col-span-7 relative rounded-2xl bg-slate-950 overflow-hidden aspect-video border border-slate-800 shadow-inner flex items-center justify-center">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover mirror -scale-x-100"
                />
                {cameraStatus === 'CHECKING' && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-900/90 text-slate-300 text-xs">
                    <RefreshCw className="w-6 h-6 animate-spin text-brand-500" />
                    <span>Đang kết nối Camera...</span>
                  </div>
                )}
                {cameraStatus === 'ERROR' && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-900/95 text-rose-400 text-xs p-4 text-center">
                    <AlertTriangle className="w-8 h-8 text-rose-500" />
                    <span>Không tìm thấy Camera hoặc chưa cấp quyền truy cập trình duyệt.</span>
                    <button
                      type="button"
                      onClick={startMediaCheck}
                      className="mt-2 px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-300 text-xs font-semibold hover:bg-rose-500/30 transition"
                    >
                      Thử lại
                    </button>
                  </div>
                )}
                {cameraStatus === 'READY' && (
                  <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-emerald-950/80 border border-emerald-700/60 text-emerald-400 text-[11px] font-semibold flex items-center gap-1.5 backdrop-blur-xs">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    Camera Hoạt Động
                  </div>
                )}
              </div>

              {/* Realtime Sensors Checklist */}
              <div className="md:col-span-5 space-y-3.5">
                {/* 1. Camera Sensor */}
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800/80 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Camera className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Camera</span>
                  </div>
                  {cameraStatus === 'READY' ? (
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Chuẩn HD
                    </span>
                  ) : (
                    <span className="text-xs font-semibold text-amber-500">Chờ cấp quyền</span>
                  )}
                </div>

                {/* 2. Lighting Sensor */}
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800/80 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Sun className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Độ sáng phòng</span>
                  </div>
                  <span
                    className={`text-xs font-bold flex items-center gap-1 ${brightnessLevel === 'GOOD'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-500'
                      }`}
                  >
                    {brightnessLevel === 'GOOD' ? 'Tối ưu' : brightnessLevel === 'LOW' ? 'Hơi tối' : 'Quá sáng'} ({brightnessScore}%)
                  </span>
                </div>

                {/* 3. Mic Sensor & Wave Bar */}
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Mic className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Microphone</span>
                    </div>
                    {micStatus === 'READY' ? (
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Bắt âm tốt
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-rose-500">Chưa nhận</span>
                    )}
                  </div>
                  {/* Realtime Mic Bar */}
                  <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 via-brand-500 to-amber-500 transition-all duration-75 rounded-full"
                      style={{ width: `${Math.max(5, micVolume)}%` }}
                    />
                  </div>
                </div>

                {/* 4. Fullscreen Kiosk Anti-Cheat Sensor */}
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800/80 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Maximize className="w-4 h-4 text-brand-500" />
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Toàn màn hình (F11)</span>
                  </div>
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Chống gian lận
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Text Chat Pre-flight mode notice */}
          {mode === 'TEXT_CHAT' && (
            <div className="p-5 rounded-2xl bg-brand-50/50 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800/50 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Volume2 className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Chế độ Chat Text cùng AI Devie
                  </h3>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Toàn màn hình (F11)
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Bạn đã lựa chọn phỏng vấn qua hình thức nhắn tin tương tác trực tiếp. Để đảm bảo tính trung thực, hệ thống sẽ tự động bật chế độ toàn màn hình và giám sát việc chuyển tab trong suốt buổi phỏng vấn.
              </p>
            </div>
          )}

          {/* Configuration Summary Box */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs flex-wrap gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-slate-700 dark:text-slate-300">Quy chuẩn phiên:</span>
              <span className="px-2.5 py-0.5 rounded-md font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                Tiêu chuẩn ~30 - 40 phút
              </span>
              <span className={`px-2.5 py-0.5 rounded-md font-semibold border ${
                includeCoding
                  ? 'bg-purple-50 text-purple-700 dark:bg-purple-950/70 dark:text-purple-300 border-purple-200 dark:border-purple-800'
                  : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
              }`}>
                {includeCoding ? 'Live Coding: Có viết code' : 'Live Coding: Không viết code'}
              </span>
            </div>
            <span className="font-bold text-slate-500 dark:text-slate-400">
              {mode === 'VIDEO_CALL' ? 'Video Call' : 'Text Chat'}
            </span>
          </div>

          {/* Fullscreen Policy Box */}
          <div className="p-4 rounded-2xl bg-brand-50 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-900/50 flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-brand-600 dark:text-brand-400 mt-0.5 shrink-0" />
            <div className="text-xs text-brand-800 dark:text-brand-300/90 leading-relaxed">
              <strong>Bảo đảm tính trung thực:</strong> Khi bấm &ldquo;Vào phỏng vấn&rdquo;, trình duyệt sẽ chuyển sang chế độ <strong>Toàn màn hình (F11)</strong>. Việc thoát toàn màn hình, chuyển tab hoặc mở ứng dụng khác sẽ bị ghi nhận và trừ điểm tác phong.
            </div>
          </div>

          {/* Tips Box: Chỉ hiển thị cho Video Call vì có Camera giám sát tư thế, ánh mắt và tác phong */}
          {mode === 'VIDEO_CALL' && (
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
              <div className="text-xs text-amber-800 dark:text-amber-300/90 leading-relaxed">
                <strong>Mẹo từ Devie:</strong> Ngồi thẳng lưng, nhìn trực diện vào màn hình và trả lời rõ ràng theo cấu trúc <strong>STAR</strong> (Situation &rarr; Task &rarr; Action &rarr; Result) để đạt điểm đánh giá cao nhất.
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
          >
            Quay lại chỉnh sửa
          </button>

          <button
            type="button"
            onClick={async () => {
              stopTracks();
              try {
                const elem = document.documentElement;
                if (elem.requestFullscreen) {
                  await elem.requestFullscreen();
                } else if ((elem as any).webkitRequestFullscreen) {
                  await (elem as any).webkitRequestFullscreen();
                } else if ((elem as any).msRequestFullscreen) {
                  await (elem as any).msRequestFullscreen();
                }
              } catch (err) {
                console.warn('Pre-flight fullscreen request:', err);
              }
              onConfirm();
            }}
            disabled={isLoading}
            className="inline-flex items-center gap-2.5 px-8 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-md shadow-brand-500/25 active:scale-98 transition cursor-pointer disabled:opacity-70"
          >
            {isLoading ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Đang tạo phòng...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Vào phỏng vấn</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
