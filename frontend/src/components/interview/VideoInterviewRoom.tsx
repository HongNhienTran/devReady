import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  Send,
  Sparkles,
  ChevronRight,
  Clock,
  BrainCircuit,
  Flame,
  Maximize,
  AlertTriangle,
} from 'lucide-react';
import { InterviewQuestion, InterviewSession } from '@/types';
import { interviewService } from '@/services/interviewService';
import { ProctoringOverlay } from './ProctoringOverlay';
import { useInterviewVision } from '@/hooks/useInterviewVision';
import { InterviewCodeSnippetInput, formatAnswerWithCode } from './InterviewCodeSnippetInput';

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
  isTerminated?: boolean;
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
  isTerminated = false,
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
  const isMicOnRef = useRef<boolean>(true);
  const isComponentMounted = useRef<boolean>(true);
  const finalTranscriptRef = useRef<string>('');
  const isAiSpeakingRef = useRef<boolean>(false);
  const speakCooldownTimerRef = useRef<any>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const lastSpokenQuestionIdRef = useRef<string | null>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioBlobUrlRef = useRef<string | null>(null);
  const audioBlobCacheRef = useRef<Map<string, Blob>>(new Map());
  const [isMicOn, setIsMicOn] = useState<boolean>(true);
  const [micVolume, setMicVolume] = useState<number>(0);
  const [transcriptText, setTranscriptText] = useState<string>('');
  const [codeSnippet, setCodeSnippet] = useState<string>('');
  const [codeLanguage, setCodeLanguage] = useState<string>('java');
  const [showCodeInput, setShowCodeInput] = useState<boolean>(false);
  const [isRecognizing, setIsRecognizing] = useState<boolean>(false);
  const [questionDuration, setQuestionDuration] = useState<number>(0);
  const [isAiSpeaking, setIsAiSpeaking] = useState<boolean>(false);

  useEffect(() => {
    isMicOnRef.current = isMicOn;
  }, [isMicOn]);

  // 1. Setup Camera & Studio Microphone MediaStream với bộ lọc âm thanh nâng cao
  useEffect(() => {
    let stream: MediaStream | null = null;
    let animId: number;
    isComponentMounted.current = true;

    const setupCameraAndMic = async () => {
      try {
        // Kích hoạt HD Webcam & chống ồn (noiseSuppression), triệt tiêu tiếng vọng (echoCancellation) & tự động bù âm lượng (autoGainControl)
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280, min: 640 },
            height: { ideal: 720, min: 480 },
            facingMode: 'user',
          },
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }

        // Setup audio visualizer với tính toán độ nhạy Waveform RMS thực tế
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        const audioCtx = new AudioCtx();
        audioContextRef.current = audioCtx;

        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.3;
        analyserRef.current = analyser;

        const source = audioCtx.createMediaStreamSource(stream);
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.fftSize);
        const tick = () => {
          if (analyserRef.current) {
            if (isAiSpeakingRef.current) {
              // Khi bot đang đọc hoặc trong thời gian khử vọng: triệt tiêu volume mic để tránh nhảy sóng âm theo tiếng loa
              setMicVolume(0);
            } else {
              analyserRef.current.getByteTimeDomainData(dataArray);
              let sum = 0;
              for (let i = 0; i < dataArray.length; i++) {
                const norm = (dataArray[i] - 128) / 128;
                sum += norm * norm;
              }
              const rms = Math.sqrt(sum / dataArray.length);
              // Chuẩn hóa RMS khuếch đại giọng nói giúp phát hiện nói nhạy và chính xác
              const volume = Math.min(100, Math.round(rms * 280));
              setMicVolume(volume);
            }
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
      isComponentMounted.current = false;
      cancelAnimationFrame(animId);
      if (stream) stream.getTracks().forEach((t) => t.stop());
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(() => {});
      }
    };
  }, []);

  // 2. Setup SpeechRecognition (STT) thời gian thực với tự động duy trì kết nối liên tục
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'vi-VN';
      recognition.maxAlternatives = 1;

      recognition.onresult = (event: any) => {
        // Tuyệt đối bỏ qua mọi âm thanh nhận diện nếu bot đang đọc câu hỏi hoặc đang trong thời gian khử vọng
        if (isAiSpeakingRef.current) {
          return;
        }

        let interim = '';
        let newlyFinal = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const trans = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            newlyFinal += trans + ' ';
          } else {
            interim += trans;
          }
        }

        if (newlyFinal) {
          finalTranscriptRef.current += newlyFinal;
        }

        const fullText = (finalTranscriptRef.current + (interim ? ' ' + interim : '')).trim();
        if (fullText) {
          setTranscriptText(fullText);
        }
      };

      recognition.onerror = (e: any) => {
        // Bỏ qua lỗi no-speech thông thường khi tạm dừng nói
        if (e.error !== 'no-speech') {
          console.debug('Speech recognition event:', e.error);
        }
      };

      // Tự động khởi động lại nhận diện khi Chrome tự ngắt lúc yên lặng
      recognition.onend = () => {
        // Nếu AI đang đọc câu hỏi, tuyệt đối không tự động bật lại micro
        if (isAiSpeakingRef.current) {
          setIsRecognizing(false);
          return;
        }

        if (isMicOnRef.current && isComponentMounted.current) {
          try {
            recognition.start();
            setIsRecognizing(true);
          } catch {
            setTimeout(() => {
              if (isMicOnRef.current && isComponentMounted.current && !isAiSpeakingRef.current) {
                try {
                  recognition.start();
                  setIsRecognizing(true);
                } catch {}
              }
            }, 250);
          }
        } else {
          setIsRecognizing(false);
        }
      };

      recognitionRef.current = recognition;
      // Chỉ tự động bật nhận diện nếu bot không đang đọc câu hỏi
      if (isMicOn && !isAiSpeakingRef.current) {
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

  // 3. Question Timer & Reset Transcript
  useEffect(() => {
    setQuestionDuration(0);
    finalTranscriptRef.current = '';
    setTranscriptText('');
    const timer = setInterval(() => {
      setQuestionDuration((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [currentQuestion?.id]);

  // Tự động tải và đồng bộ danh sách giọng nói của hệ thống/trình duyệt
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const syncVoices = () => {
      const v = window.speechSynthesis.getVoices();
      if (v && v.length > 0) {
        voicesRef.current = v;
      }
    };

    syncVoices();
    window.speechSynthesis.onvoiceschanged = syncVoices;

    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  // Lựa chọn giọng đọc AI tối ưu từ trình duyệt
  const pickOptimalVoice = (text: string): SpeechSynthesisVoice | null => {
    if (!('speechSynthesis' in window)) return null;
    const voices =
      voicesRef.current.length > 0
        ? voicesRef.current
        : window.speechSynthesis.getVoices();

    if (!voices || voices.length === 0) return null;

    const hasVietnamese = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(text);

    // Nếu câu hỏi hoàn toàn bằng tiếng Anh: chọn giọng tiếng Anh chuẩn Natural / Google
    if (!hasVietnamese) {
      const enVoice =
        voices.find(
          (v) =>
            v.lang.toLowerCase().startsWith('en') &&
            (v.name.includes('Natural') || v.name.includes('Online') || v.name.includes('Neural'))
        ) ||
        voices.find(
          (v) =>
            v.lang.toLowerCase().startsWith('en') &&
            v.name.toLowerCase().includes('google')
        ) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('en'));

      if (enVoice) return enVoice;
    }

    // Câu hỏi tiếng Việt chứa thuật ngữ tiếng Anh:
    const viVoices = voices.filter((v) =>
      v.lang.toLowerCase().replace('_', '-').startsWith('vi')
    );

    if (viVoices.length > 0) {
      const naturalVoice = viVoices.find(
        (v) =>
          v.name.includes('Natural') ||
          v.name.includes('Online') ||
          v.name.includes('Neural') ||
          v.name.toLowerCase().includes('hoaimy') ||
          v.name.toLowerCase().includes('namminh')
      );
      if (naturalVoice) return naturalVoice;

      const googleVoice = viVoices.find((v) =>
        v.name.toLowerCase().includes('google')
      );
      if (googleVoice) return googleVoice;

      return viVoices[0];
    }

    return voices.find((v) => v.lang.toLowerCase().startsWith('en')) || voices[0] || null;
  };

  // Fallback sang Web Speech API của trình duyệt khi Edge-TTS không khả dụng
  const fallbackToBrowserSpeech = (text: string, onFinish: () => void) => {
    if (!('speechSynthesis' in window)) {
      onFinish();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const selectedVoice = pickOptimalVoice(text);

    if (selectedVoice) {
      utterance.voice = selectedVoice;
      utterance.lang = selectedVoice.lang;
    } else {
      utterance.lang = 'vi-VN';
    }

    utterance.rate = 0.95;
    utterance.pitch = 1.02;

    utterance.onstart = () => {
      isAiSpeakingRef.current = true;
      setIsAiSpeaking(true);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
        setIsRecognizing(false);
      }
    };

    utterance.onend = onFinish;
    utterance.onerror = onFinish;

    window.speechSynthesis.speak(utterance);
  };

  // 4. AI TTS Pronounce Question - Ưu tiên Edge-TTS Neural chất lượng cao, tự động giải phóng RAM
  const speakQuestion = async (text: string) => {
    if (speakCooldownTimerRef.current) {
      clearTimeout(speakCooldownTimerRef.current);
    }

    // Dừng âm thanh đang phát trước đó nếu có
    if (currentAudioRef.current) {
      try {
        currentAudioRef.current.pause();
        currentAudioRef.current.currentTime = 0;
      } catch {}
      currentAudioRef.current = null;
    }
    if (audioBlobUrlRef.current) {
      URL.revokeObjectURL(audioBlobUrlRef.current);
      audioBlobUrlRef.current = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    // Khóa mic ngay lập tức trước khi loa phát âm thanh
    isAiSpeakingRef.current = true;
    setIsAiSpeaking(true);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      setIsRecognizing(false);
    }

    const handleSpeechFinish = () => {
      setIsAiSpeaking(false);
      if (speakCooldownTimerRef.current) {
        clearTimeout(speakCooldownTimerRef.current);
      }
      // Đặt độ trễ 450ms để loa tắt hẳn và triệt tiêu âm vang phòng trước khi mở lại mic
      speakCooldownTimerRef.current = setTimeout(() => {
        isAiSpeakingRef.current = false;
        // Bắt đầu thu âm câu trả lời của ứng viên sau khi bot đã đọc xong
        if (isMicOnRef.current && isComponentMounted.current) {
          try {
            recognitionRef.current?.start();
            setIsRecognizing(true);
          } catch {}
        }
      }, 450);
    };

    // Bước 1: Ưu tiên gọi Edge-TTS Neural từ Backend (Kiểm tra Client Cache / Redis trước để phát tức thì ~0ms)
    try {
      let audioBlob = audioBlobCacheRef.current.get(text);
      if (!audioBlob) {
        audioBlob = await interviewService.getTtsAudioStream(text);
        if (audioBlob && audioBlob.size > 500) {
          audioBlobCacheRef.current.set(text, audioBlob);
        }
      }

      if (audioBlob && audioBlob.size > 500) {
        const audioUrl = URL.createObjectURL(audioBlob);
        audioBlobUrlRef.current = audioUrl;
        const audio = new Audio(audioUrl);
        currentAudioRef.current = audio;

        audio.onended = () => {
          handleSpeechFinish();
          if (audioBlobUrlRef.current) {
            URL.revokeObjectURL(audioBlobUrlRef.current);
            audioBlobUrlRef.current = null;
          }
        };

        audio.onerror = () => {
          console.warn('>>> Lỗi khi phát luồng Edge-TTS, chuyển sang Web Speech API');
          fallbackToBrowserSpeech(text, handleSpeechFinish);
        };

        await audio.play();
        return;
      }
    } catch (err) {
      console.warn('>>> Edge-TTS stream không phản hồi, fallback về Web Speech API:', err);
    }

    // Bước 2: Fallback sang Web Speech API nếu backend chưa sẵn sàng
    fallbackToBrowserSpeech(text, handleSpeechFinish);
  };

  useEffect(() => {
    return () => {
      if (speakCooldownTimerRef.current) {
        clearTimeout(speakCooldownTimerRef.current);
      }
      if (currentAudioRef.current) {
        try {
          currentAudioRef.current.pause();
        } catch {}
        currentAudioRef.current = null;
      }
      if (audioBlobUrlRef.current) {
        URL.revokeObjectURL(audioBlobUrlRef.current);
        audioBlobUrlRef.current = null;
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      isAiSpeakingRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (currentQuestion?.id && currentQuestion?.content && !isStreaming) {
      if (lastSpokenQuestionIdRef.current !== currentQuestion.id) {
        lastSpokenQuestionIdRef.current = currentQuestion.id;
        speakQuestion(currentQuestion.content);
      }
    }
  }, [currentQuestion?.id, currentQuestion?.content, isStreaming]);

  // Pre-fetch sớm ngay khi session.questions vừa được load (câu 1 và câu 2 sẵn sàng ngay lập tức 0ms)
  useEffect(() => {
    if (!session?.questions || session.questions.length === 0) return;
    session.questions.slice(0, 2).forEach((q) => {
      if (q?.content && !audioBlobCacheRef.current.has(q.content)) {
        interviewService.getTtsAudioStream(q.content)
          .then((blob) => {
            if (blob && blob.size > 500) {
              audioBlobCacheRef.current.set(q.content, blob);
            }
          })
          .catch(() => {});
      }
    });
  }, [session?.id]);

  // Pre-fetch trước câu hỏi tiếp theo vào Client Cache & Redis để khi chuyển câu sẽ phát tức thì (0ms)
  useEffect(() => {
    if (!session?.questions || session.questions.length === 0 || !currentQuestion?.id) return;
    const currentIdx = session.questions.findIndex((q) => q.id === currentQuestion.id);
    if (currentIdx >= 0 && currentIdx + 1 < session.questions.length) {
      const nextQ = session.questions[currentIdx + 1];
      if (nextQ?.content && !audioBlobCacheRef.current.has(nextQ.content)) {
        interviewService.getTtsAudioStream(nextQ.content)
          .then((blob) => {
            if (blob && blob.size > 500) {
              audioBlobCacheRef.current.set(nextQ.content, blob);
            }
          })
          .catch(() => {});
      }
    }
  }, [currentQuestion?.id, session?.questions]);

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
      setIsMicOn(true);
      // Chỉ kích hoạt recognition nếu bot không đang đọc câu hỏi
      if (!isAiSpeakingRef.current && recognitionRef.current) {
        try {
          recognitionRef.current.start();
          setIsRecognizing(true);
        } catch {}
      }
    }
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    if (speakCooldownTimerRef.current) {
      clearTimeout(speakCooldownTimerRef.current);
    }
    window.speechSynthesis.cancel();
    isAiSpeakingRef.current = false;
    setIsAiSpeaking(false);

    const combinedAnswer = formatAnswerWithCode(transcriptText, codeSnippet, codeLanguage);
    if (!combinedAnswer.trim()) return;

    await onSubmitAnswer(combinedAnswer, questionDuration);
    finalTranscriptRef.current = '';
    setTranscriptText('');
    setCodeSnippet('');
    setShowCodeInput(false);
  };

  const handleSkip = async () => {
    if (isSubmitting) return;
    if (speakCooldownTimerRef.current) {
      clearTimeout(speakCooldownTimerRef.current);
    }
    window.speechSynthesis.cancel();
    isAiSpeakingRef.current = false;
    setIsAiSpeaking(false);

    const combinedAnswer = formatAnswerWithCode(transcriptText, codeSnippet, codeLanguage);
    const text = combinedAnswer.trim() ? combinedAnswer : 'Tôi xin phép chuyển sang câu hỏi tiếp theo.';
    await onSubmitAnswer(text, questionDuration);
    finalTranscriptRef.current = '';
    setTranscriptText('');
    setCodeSnippet('');
    setShowCodeInput(false);
  };

  const handleFinish = async () => {
    if (speakCooldownTimerRef.current) {
      clearTimeout(speakCooldownTimerRef.current);
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    isAiSpeakingRef.current = false;
    setIsAiSpeaking(false);
    await onFinishInterview();
  };

  useEffect(() => {
    if (isTerminated) {
      if (speakCooldownTimerRef.current) {
        clearTimeout(speakCooldownTimerRef.current);
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
      isAiSpeakingRef.current = false;
      setIsAiSpeaking(false);
      setIsRecognizing(false);
    }
  }, [isTerminated]);

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-4 sm:space-y-5 w-full max-w-full overflow-x-hidden box-border">
      {/* Top Stage & Progress Header */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-4 min-w-0">
        {/* Left: Current Stage Badge */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-brand-500/10 border border-brand-500/30 flex items-center justify-center text-brand-600 dark:text-brand-400 font-bold shrink-0">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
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
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white truncate">
              {session.currentStageTitle || session.currentStage}
            </h2>
          </div>
        </div>

        {/* Right: Progress Meter, Timer & Finish Button */}
        <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
          {/* F11 Anti-Cheat Indicator - Ẩn khi đang hoàn thành/chấm điểm */}
          {!isSubmitting && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <Maximize className="w-3.5 h-3.5 text-brand-500" />
              <span>F11 Toàn màn hình</span>
              {violationCount > 0 && (
                <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1 ${
                  isTerminated || violationCount >= 3
                    ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                    : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                }`}>
                  <AlertTriangle className="w-3 h-3 text-rose-500" />
                  Vi phạm: {violationCount}/3 {isTerminated || violationCount >= 3 ? '(Đình chỉ)' : ''}
                </span>
              )}
            </div>
          )}

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <Clock className="w-4 h-4 text-brand-500" />
            <span>Thời lượng câu: {formatTimer(questionDuration)}</span>
          </div>


          {session.currentQuestionIndex >= 3 && (
            <button
              type="button"
              onClick={handleFinish}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-xs hover:shadow-md transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Hoàn thành & Xem kết quả</span>
            </button>
          )}
        </div>
      </div>

      {/* 1. DUAL VIDEO CALL STAGE (FULL WIDTH SIDE-BY-SIDE) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 w-full max-w-full min-w-0">
        {/* 1.1. AI Devie Avatar Video Feed Box */}
        <div className="relative rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-brand-500/40 shadow-2xl overflow-hidden aspect-[16/10] sm:aspect-video min-h-[260px] sm:min-h-[300px] md:min-h-[320px] max-h-[420px] 2xl:max-h-[460px] w-full min-w-0 flex flex-col items-center justify-center p-6 group">
          {/* Glow Animation around Devie */}
          <div
            className={`absolute inset-0 bg-brand-500/10 transition-opacity duration-300 pointer-events-none ${
              isAiSpeaking ? 'opacity-100 animate-pulse' : 'opacity-0'
            }`}
          />

          {/* Devie Mascot Graphic */}
          <div className="relative w-44 h-44 sm:w-48 sm:h-48 flex items-center justify-center">
            <div
              className={`absolute inset-0 rounded-full bg-gradient-to-tr from-brand-600 via-indigo-600 to-blue-500 blur-xl transition-transform duration-500 ${
                isAiSpeaking ? 'scale-115 opacity-85 animate-spin' : 'scale-95 opacity-30'
              }`}
            />
            <img
              src="/devie.svg"
              alt="AI Interviewer Devie"
              className="relative z-10 w-32 h-32 sm:w-36 sm:h-36 drop-shadow-2xl transition-transform group-hover:scale-105"
              onError={(e) => {
                (e.target as any).style.display = 'none';
              }}
            />
          </div>

          {/* Devie Dynamic Speech Wave Indicator */}
          <div className="mt-5 flex items-center gap-1.5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((bar) => (
              <span
                key={bar}
                className={`w-1.5 rounded-full bg-brand-400 transition-all ${
                  isAiSpeaking
                    ? 'h-6 animate-bounce'
                    : 'h-1.5 opacity-40'
                }`}
                style={{ animationDelay: `${bar * 100}ms` }}
              />
            ))}
          </div>

          {/* Devie Name & Role Badge */}
          <div className="absolute bottom-4 left-4 px-3.5 py-2 rounded-2xl bg-slate-950/85 border border-slate-800 backdrop-blur-md flex items-center gap-2 text-xs text-white shadow-md">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-400 animate-ping" />
            <span className="font-bold text-sm">Devie</span>
            <span className="text-[11px] text-brand-300 font-medium">(AI Technical Lead)</span>
          </div>

          {/* Top-Right Controls: Re-play Question Button */}
          <div className="absolute top-4 right-4 flex items-center gap-2 z-20">
            {currentQuestion && (
              <button
                type="button"
                onClick={() => speakQuestion(currentQuestion.content)}
                title="Nghe lại câu hỏi"
                className="p-3 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition shadow-sm cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* 1.2. Candidate Webcam Feed Box */}
        <div className="relative rounded-3xl bg-slate-950 border border-slate-800 shadow-2xl overflow-hidden aspect-[16/10] sm:aspect-video min-h-[260px] sm:min-h-[300px] md:min-h-[320px] max-h-[420px] 2xl:max-h-[460px] w-full min-w-0 flex items-center justify-center">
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
            isSpeaking={!isAiSpeaking && isRecognizing && micVolume > 15}
            micVolume={micVolume}
            isProctoringActive={!isSubmitting}
            isFullscreen={isFullscreen || isSubmitting}
            violationCount={isSubmitting ? 0 : violationCount}
          />

          {/* Candidate Name Badge */}
          <div className="absolute bottom-4 left-4 px-3.5 py-2 rounded-2xl bg-slate-950/85 border border-slate-800 backdrop-blur-md flex items-center gap-2 text-xs text-white shadow-md">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <span className="font-semibold text-sm">Bạn (Ứng viên)</span>
          </div>
        </div>
      </div>

      {/* 2. BOTTOM DETAILS & INTERACTION SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch w-full max-w-full min-w-0">
        {/* 2.1. LEFT: QUESTION CARD & DETAILS (7 COLS) */}
        <div className="lg:col-span-7 flex flex-col min-w-0 w-full">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex-1 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              {/* Header: Question Badge & Category */}
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3.5 flex-wrap gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-3 py-1 rounded-xl bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800 text-xs font-bold text-brand-600 dark:text-brand-400">
                    Câu hỏi #{currentQuestion?.orderIndex || session.currentQuestionIndex + 1}
                  </span>
                  {currentQuestion?.module && (
                    <span className="px-2.5 py-1 rounded-xl text-xs font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                      Module: {currentQuestion.module}
                    </span>
                  )}
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    {currentQuestion?.category || 'Chuyên môn'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {currentQuestion?.estimatedDurationMinutes && (
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-brand-500" />
                      ~{currentQuestion.estimatedDurationMinutes} phút
                    </span>
                  )}
                  <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50">
                    {currentQuestion?.questionType || 'TECHNICAL'}
                  </span>
                </div>
              </div>

              {/* Question Content with Typewriter support */}
              <div key={currentQuestion?.id || 'question-box'} className="space-y-3 animate-fadeIn">
                <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                  {streamingText || currentQuestion?.content || 'Đang chờ Devie đặt câu hỏi...'}
                  {isStreaming && <span className="inline-block w-2 h-4 ml-1 bg-brand-500 animate-pulse" />}
                </div>

                {/* Expected keywords hints */}
                {currentQuestion?.expectedKeywords && (
                  <div className="pt-1">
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
            </div>

          </div>
        </div>

        {/* 2.2. RIGHT: LIVE TRANSCRIPT & CONTROLS (5 COLS) */}
        <div className="lg:col-span-5 flex flex-col min-w-0 w-full">
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex-1 flex flex-col justify-between space-y-3">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Mic
                    className={`w-4 h-4 ${
                      isAiSpeaking
                        ? 'text-amber-500'
                        : isMicOn && isRecognizing
                        ? 'text-brand-500 animate-pulse'
                        : 'text-slate-400'
                    }`}
                  />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Phụ Đề & Lời Nói Của Bạn
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-0.5 h-3">
                    {[1, 2, 3, 4].map((bar) => (
                      <span
                        key={bar}
                        className={`w-0.5 rounded-full transition-all duration-75 ${
                          !isAiSpeaking && isMicOn && micVolume > bar * 12
                            ? 'bg-emerald-500 h-3'
                            : 'bg-slate-300 dark:bg-slate-700 h-1'
                        }`}
                      />
                    ))}
                  </div>
                  {isAiSpeaking ? (
                    <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1 animate-pulse">
                      <Volume2 className="w-3 h-3" /> Chờ bot đọc xong...
                    </span>
                  ) : isMicOn && isRecognizing ? (
                    <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      Đang lắng nghe...
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-400">
                      {isMicOn ? 'Sẵn sàng' : 'Micro tắt'}
                    </span>
                  )}
                </div>
              </div>

              {isTerminated && (
                <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-semibold text-rose-600 dark:text-rose-400 animate-fadeIn">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
                  <span>Buổi phỏng vấn đã bị đình chỉ do vi phạm quy chế quá 3 lần. Vui lòng xem báo cáo kết quả.</span>
                </div>
              )}

              {isAiSpeaking && !isTerminated && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-300 animate-fadeIn">
                  <Volume2 className="w-3.5 h-3.5 shrink-0 animate-pulse text-amber-500" />
                  <span>AI Devie đang đọc câu hỏi. Micro sẽ tự động bật thu âm ngay sau khi Devie đọc xong.</span>
                </div>
              )}

              <textarea
                rows={3}
                value={transcriptText}
                disabled={isSubmitting || isTerminated}
                onChange={(e) => {
                  setTranscriptText(e.target.value);
                  finalTranscriptRef.current = e.target.value;
                }}
                placeholder={
                  isTerminated
                    ? 'Buổi phỏng vấn đã bị đình chỉ do vi phạm quy chế...'
                    : isAiSpeaking
                    ? 'AI Devie đang đọc câu hỏi. Micro sẽ tự động bắt đầu thu âm sau khi Devie đọc xong...'
                    : 'Nói vào Micro hoặc gõ câu trả lời của bạn vào đây...'
                }
                className="w-full p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/50 resize-none transition disabled:opacity-50"
              />

              {/* Code Snippet Input Component */}
              <InterviewCodeSnippetInput
                code={codeSnippet}
                onChangeCode={setCodeSnippet}
                language={codeLanguage}
                onChangeLanguage={setCodeLanguage}
                isOpen={showCodeInput}
                onToggle={() => setShowCodeInput((prev) => !prev)}
              />

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={toggleMic}
                  disabled={isSubmitting || isTerminated}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    isMicOn
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20 disabled:opacity-50'
                      : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30 hover:bg-rose-500/20 disabled:opacity-50'
                  }`}
                >
                  {isMicOn ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
                  <span>{isMicOn ? 'Micro Đang Bật' : 'Micro Đang Tắt'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSkip}
                  disabled={isSubmitting || isTerminated}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline cursor-pointer disabled:opacity-50"
                >
                  <span>Bỏ qua / Chuyển tiếp</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleFinish}
                className="text-xs font-semibold text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer"
              >
                Kết thúc sớm
              </button>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting || isTerminated || (!transcriptText.trim() && !codeSnippet.trim() && !isStreaming)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-md shadow-brand-500/25 active:scale-98 transition disabled:opacity-60 cursor-pointer"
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
      </div>
    </div>
  );
};
