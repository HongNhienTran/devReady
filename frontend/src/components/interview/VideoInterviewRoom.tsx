import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  Send,
  Sparkles,
  ChevronRight,
  Clock,
  HelpCircle,
  BrainCircuit,
  Flame,
  Maximize,
  AlertTriangle,
} from 'lucide-react';
import { InterviewQuestion, InterviewSession } from '@/types';
import { ProctoringOverlay } from './ProctoringOverlay';
import { useInterviewVision } from '@/hooks/useInterviewVision';

interface VideoInterviewRoomProps {
  session: InterviewSession;
  currentQuestion: InterviewQuestion | null;
  streamingText: string;
  isStreaming: boolean;
  onSubmitAnswer: (answerText: string, durationSeconds: number) => Promise<void>;
  onFinishInterview: () => Promise<void>;
  isSubmitting: boolean;
  violationCount?: number;
  focusScore?: number;
  isFullscreen?: boolean;
  onVisionMetricsUpdate?: (focusScore: number, attireScore: number) => void;
}

export const VideoInterviewRoom: React.FC<VideoInterviewRoomProps> = ({
  session,
  currentQuestion,
  streamingText,
  isStreaming,
  onSubmitAnswer,
  onFinishInterview,
  isSubmitting,
  violationCount = 0,
  focusScore = 100,
  isFullscreen = true,
  onVisionMetricsUpdate,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Hook Edge AI Computer Vision (MediaPipe FaceMesh & MobileNetV2 Attire Check)
  const vision = useInterviewVision({
    enabled: true,
    videoRef,
    initialFocusScore: focusScore,
  });

  useEffect(() => {
    if (onVisionMetricsUpdate) {
      onVisionMetricsUpdate(vision.focusScore, vision.attireScore);
    }
  }, [vision.focusScore, vision.attireScore, onVisionMetricsUpdate]);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const recognitionRef = useRef<any>(null);

  const [isMicOn, setIsMicOn] = useState<boolean>(true);
  const [micVolume, setMicVolume] = useState<number>(0);
  const [transcriptText, setTranscriptText] = useState<string>('');
  const [isRecognizing, setIsRecognizing] = useState<boolean>(false);
  const [questionDuration, setQuestionDuration] = useState<number>(0);
  const [isAiSpeaking, setIsAiSpeaking] = useState<boolean>(false);

  // 1. Setup Camera MediaStream
  useEffect(() => {
    let stream: MediaStream | null = null;
    let animId: number;

    const setupCameraAndMic = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480 },
          audio: true,
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }

        // Setup audio visualizer
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        const audioCtx = new AudioCtx();
        audioContextRef.current = audioCtx;

        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        analyserRef.current = analyser;

        const source = audioCtx.createMediaStreamSource(stream);
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          if (analyserRef.current) {
            analyserRef.current.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
            const avg = sum / dataArray.length;
            setMicVolume(Math.min(100, Math.round((avg / 128) * 100)));
          }
          animId = requestAnimationFrame(tick);
        };
        tick();
      } catch (err) {
        console.warn('>>> Video room media access warning:', err);
      }
    };

    setupCameraAndMic();

    return () => {
      cancelAnimationFrame(animId);
      if (stream) stream.getTracks().forEach((t) => t.stop());
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(() => {});
      }
    };
  }, []);

  // 2. Setup SpeechRecognition (STT)
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'vi-VN';

      recognition.onresult = (event: any) => {
        let finalTrans = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTrans += event.results[i][0].transcript + ' ';
          }
        }
        if (finalTrans) {
          setTranscriptText((prev) => (prev ? prev + ' ' + finalTrans.trim() : finalTrans.trim()));
        }
      };

      recognition.onerror = (e: any) => {
        console.debug('Speech recognition event:', e.error);
      };

      recognitionRef.current = recognition;
      if (isMicOn) {
        try {
          recognition.start();
          setIsRecognizing(true);
        } catch {}
      }
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
    };
  }, []);

  // 3. Question Timer
  useEffect(() => {
    setQuestionDuration(0);
    setTranscriptText('');
    const timer = setInterval(() => {
      setQuestionDuration((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [currentQuestion?.id]);

  // 4. AI TTS Pronounce Question
  const speakQuestion = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'vi-VN';
    utterance.rate = 1.05;

    utterance.onstart = () => setIsAiSpeaking(true);
    utterance.onend = () => setIsAiSpeaking(false);
    utterance.onerror = () => setIsAiSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    if (currentQuestion?.content && !isStreaming) {
      speakQuestion(currentQuestion.content);
    }
  }, [currentQuestion?.id, isStreaming]);

  const toggleMic = () => {
    if (isMicOn) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      setIsRecognizing(false);
      setIsMicOn(false);
    } else {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch {}
      }
      setIsRecognizing(true);
      setIsMicOn(true);
    }
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    window.speechSynthesis.cancel();
    await onSubmitAnswer(transcriptText, questionDuration);
    setTranscriptText('');
  };

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Top Stage & Progress Header */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-4">
        {/* Left: Current Stage Badge */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-brand-500/10 border border-brand-500/30 flex items-center justify-center text-brand-600 dark:text-brand-400 font-bold">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-brand-600 dark:text-brand-400 uppercase tracking-wider">
                Giai đoạn phỏng vấn FSM
              </span>
              {currentQuestion?.category && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                  {currentQuestion.category}
                </span>
              )}
              {currentQuestion?.isFollowUp && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center gap-1">
                  <Flame className="w-3 h-3 fill-current" /> Hỏi Xoáy Deep-Dive
                </span>
              )}
            </div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              {session.currentStageTitle || session.currentStage}
            </h2>
          </div>
        </div>

        {/* Right: Progress Meter, Timer & Finish Button */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* F11 Anti-Cheat Indicator */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <Maximize className="w-3.5 h-3.5 text-brand-500" />
            <span>F11 Toàn màn hình</span>
            {violationCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-md bg-rose-500/15 text-rose-600 dark:text-rose-400 text-[10px] font-bold flex items-center gap-1">
                <AlertTriangle className="w-3 h-3 text-rose-500" />
                Vi phạm: {violationCount}/3
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <Clock className="w-4 h-4 text-brand-500" />
            <span>Thời lượng câu: {formatTimer(questionDuration)}</span>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <div className="w-28 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-brand-600 to-indigo-500 transition-all duration-500 rounded-full"
                style={{ width: `${session.progressPercentage}%` }}
              />
            </div>
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
              {session.progressPercentage}%
            </span>
          </div>

          {session.currentQuestionIndex >= 3 && (
            <button
              type="button"
              onClick={onFinishInterview}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-xs hover:shadow-md transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Hoàn thành & Xem kết quả</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Video Call Grid: 2 Video Feeds Side-by-Side */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ================= LEFT COLUMN: DUAL VIDEO BOXES (7 COLS) ================= */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* 1. AI Devie Avatar Video Feed Box */}
            <div className="relative rounded-3xl bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-brand-500/40 shadow-xl overflow-hidden aspect-video flex flex-col items-center justify-center p-4 group">
              {/* Glow Animation around Devie */}
              <div
                className={`absolute inset-0 bg-brand-500/10 transition-opacity duration-300 pointer-events-none ${
                  isAiSpeaking ? 'opacity-100 animate-pulse' : 'opacity-0'
                }`}
              />

              {/* Devie Mascot Graphic */}
              <div className="relative w-28 h-28 flex items-center justify-center">
                <div
                  className={`absolute inset-0 rounded-full bg-gradient-to-tr from-brand-600 via-indigo-600 to-blue-500 blur-md transition-transform duration-500 ${
                    isAiSpeaking ? 'scale-110 opacity-80 animate-spin' : 'scale-90 opacity-30'
                  }`}
                />
                <img
                  src="/devie.svg"
                  alt="AI Interviewer Devie"
                  className="relative z-10 w-24 h-24 drop-shadow-2xl transition-transform group-hover:scale-105"
                  onError={(e) => {
                    // Fallback icon if svg not found
                    (e.target as any).style.display = 'none';
                  }}
                />
              </div>

              {/* Devie Dynamic Speech Wave Indicator */}
              <div className="mt-3 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((bar) => (
                  <span
                    key={bar}
                    className={`w-1 rounded-full bg-brand-400 transition-all ${
                      isAiSpeaking
                        ? 'h-4 animate-bounce'
                        : 'h-1.5 opacity-40'
                    }`}
                    style={{ animationDelay: `${bar * 120}ms` }}
                  />
                ))}
              </div>

              {/* Devie Name & Role Badge */}
              <div className="absolute bottom-3 left-3 px-3 py-1 rounded-xl bg-slate-950/80 border border-slate-800 backdrop-blur-md flex items-center gap-1.5 text-xs text-white">
                <span className="w-2 h-2 rounded-full bg-brand-400 animate-ping" />
                <span className="font-bold">Devie</span>
                <span className="text-[10px] text-brand-300 font-medium">(Technical Lead)</span>
              </div>

              {/* Re-play question button */}
              {currentQuestion && (
                <button
                  type="button"
                  onClick={() => speakQuestion(currentQuestion.content)}
                  title="Nghe lại câu hỏi"
                  className="absolute top-3 right-3 p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* 2. Candidate Webcam Feed Box */}
            <div className="relative rounded-3xl bg-slate-950 border border-slate-800 shadow-xl overflow-hidden aspect-video flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover mirror -scale-x-100"
              />

              {/* Proctoring HUD Layer */}
              <ProctoringOverlay
                focusScore={vision.focusScore}
                attireScore={vision.attireScore}
                attireLabel={vision.attireLabel}
                isLookingAway={vision.isLookingAway}
                fps={vision.fps}
                isVisionReady={vision.isVisionReady}
                isSpeaking={isRecognizing && micVolume > 15}
                micVolume={micVolume}
                isProctoringActive={true}
                isFullscreen={isFullscreen}
                violationCount={violationCount}
              />

              {/* Candidate Name Badge */}
              <div className="absolute bottom-3 left-3 px-3 py-1 rounded-xl bg-slate-950/80 border border-slate-800 backdrop-blur-md flex items-center gap-1.5 text-xs text-white">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="font-semibold">Bạn (Ứng viên)</span>
              </div>
            </div>
          </div>

          {/* Realtime Live Transcript Box (Speech-to-Text) */}
          <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mic className={`w-4 h-4 ${isMicOn ? 'text-brand-500 animate-pulse' : 'text-slate-400'}`} />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Phụ Đề & Lời Nói Của Bạn (Live Transcript)
                </h3>
              </div>
              <span className="text-[11px] text-slate-400">
                {isRecognizing ? 'Đang nhận diện giọng nói...' : 'Micro tắt'}
              </span>
            </div>

            <textarea
              rows={3}
              value={transcriptText}
              onChange={(e) => setTranscriptText(e.target.value)}
              placeholder="Nói vào Micro hoặc gõ câu trả lời của bạn vào đây..."
              className="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/50 resize-none transition"
            />

            {/* Quick Action Buttons */}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleMic}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                    isMicOn
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20'
                      : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30 hover:bg-rose-500/20'
                  }`}
                >
                  {isMicOn ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
                  <span>{isMicOn ? 'Micro Bật' : 'Micro Tắt'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting || (!transcriptText.trim() && !isStreaming)}
                className="inline-flex items-center gap-2 px-6 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-md shadow-brand-500/25 active:scale-98 transition disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Đang chấm điểm...</span>
                  </>
                ) : (
                  <>
                    <span>Gửi câu trả lời</span>
                    <Send className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* ================= RIGHT COLUMN: QUESTION CARD & DETAILS (5 COLS) ================= */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md space-y-5">
            {/* Header: Question Badge & Category */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-xl bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800 text-xs font-bold text-brand-600 dark:text-brand-400">
                  Câu hỏi #{currentQuestion?.orderIndex || session.currentQuestionIndex + 1}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {currentQuestion?.category || 'Chuyên môn'}
                </span>
              </div>

              <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50">
                {currentQuestion?.questionType || 'TECHNICAL'}
              </span>
            </div>

            {/* Question Content with Typewriter support */}
            <div className="space-y-3">
              <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                {streamingText || currentQuestion?.content || 'Đang chờ Devie đặt câu hỏi...'}
                {isStreaming && <span className="inline-block w-2 h-4 ml-1 bg-brand-500 animate-pulse" />}
              </div>

              {/* Expected keywords hints (subtle) */}
              {currentQuestion?.expectedKeywords && (
                <div className="pt-2">
                  <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1 mb-1.5">
                    <Sparkles className="w-3 h-3 text-amber-400" /> Từ khóa gợi ý nên đề cập:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {currentQuestion.expectedKeywords.split(',').map((kw, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-medium"
                      >
                        {kw.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* STAR Response Tips */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800/80 space-y-2 text-xs">
              <div className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-brand-500" />
                <span>Gợi ý trả lời chuẩn STAR:</span>
              </div>
              <ul className="space-y-1 text-slate-500 dark:text-slate-400 list-disc list-inside text-[11px]">
                <li><strong>S (Situation):</strong> Nêu bài toán kỹ thuật hoặc bối cảnh dự án.</li>
                <li><strong>T (Task):</strong> Nhiệm vụ và trách nhiệm cụ thể của bạn.</li>
                <li><strong>A (Action):</strong> Giải pháp & công nghệ bạn đã áp dụng.</li>
                <li><strong>R (Result):</strong> Kết quả định lượng (tăng tốc X%, giảm Y% lỗi).</li>
              </ul>
            </div>

            {/* Bottom Controls: Finish Interview CTA */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <button
                type="button"
                onClick={onFinishInterview}
                className="text-xs font-semibold text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer"
              >
                Kết thúc buổi phỏng vấn
              </button>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline cursor-pointer"
              >
                <span>Bỏ qua / Chuyển tiếp</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
