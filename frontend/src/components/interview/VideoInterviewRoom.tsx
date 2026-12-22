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
  AlertTriangle,
  Lightbulb,
  Loader2,
  X,
  LogOut,
} from 'lucide-react';
import { InterviewQuestion, InterviewSession } from '@/types';
import { InterviewQuestionBadges } from './InterviewQuestionBadges';
import { interviewService } from '@/services/interviewService';
import { ProctoringOverlay } from './ProctoringOverlay';
import { useInterviewVision } from '@/hooks/useInterviewVision';
import { useVoiceActivityDetection } from '@/hooks/useVoiceActivityDetection';
import { InterviewCodeSnippetInput, formatAnswerWithCode } from './InterviewCodeSnippetInput';
import { FormattedInterviewContent } from './FormattedInterviewContent';

interface VideoInterviewRoomProps {
  session: InterviewSession;
  currentQuestion: InterviewQuestion | null;
  streamingText: string;
  isStreaming: boolean;
  onSubmitAnswer: (
    answerText: string,
    durationSeconds: number,
    triggerType?: 'VAD_SILENCE' | 'MANUAL_CLICK',
    voice?: string,
    skipped?: boolean
  ) => Promise<unknown>;
  onFinishInterview: () => Promise<void>;
  /** Mở hộp xác nhận hủy phiên phỏng vấn */
  onCancelInterview?: () => void;
  isSubmitting: boolean;
  violationCount?: number;
  focusScore?: number;
  isFullscreen?: boolean;
  onVisionMetricsUpdate?: (focusScore: number, attireScore: number) => void;
  isTerminated?: boolean;
  transitionData?: { transitionText: string; transitionAudioUrl?: string; timestamp?: number } | null;
  voice?: string;
  coachHint?: { keyPoints: string[]; approachTip: string } | null;
  isLoadingHint?: boolean;
  onRequestHint?: () => void;
  onClearHint?: () => void;
}

interface SpeechQueueItem {
  id: string;
  text: string;
  audioUrl?: string;
  isBridge?: boolean;
}

export const VideoInterviewRoom: React.FC<VideoInterviewRoomProps> = ({
  session,
  currentQuestion,
  streamingText,
  isStreaming,
  onSubmitAnswer,
  onFinishInterview,
  onCancelInterview,
  isSubmitting,
  violationCount = 0,
  focusScore = 100,
  isFullscreen = true,
  onVisionMetricsUpdate,
  isTerminated = false,
  transitionData,
  voice,
  coachHint,
  isLoadingHint = false,
  onRequestHint,
  onClearHint,
}) => {
  const selectedVoice = voice || 'vi-VN-HoaiMyNeural';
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
  // Đang bỏ qua câu hỏi: không nhận thêm giọng nói và không tự bật lại nhận diện
  const isSkippingRef = useRef<boolean>(false);
  const isAiSpeakingRef = useRef<boolean>(false);
  const speakCooldownTimerRef = useRef<any>(null);
  const lastSpokenQuestionIdRef = useRef<string | null>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioBlobUrlRef = useRef<string | null>(null);
  const audioBlobCacheRef = useRef<Map<string, Blob>>(new Map());
  const inFlightTtsRef = useRef<Map<string, Promise<Blob | null>>>(new Map());
  const speechSessionIdRef = useRef<number>(0);
  const [isMicOn, setIsMicOn] = useState<boolean>(true);
  const [micVolume, setMicVolume] = useState<number>(0);
  const [transcriptText, setTranscriptText] = useState<string>('');
  const [codeSnippet, setCodeSnippet] = useState<string>('');
  const [codeLanguage, setCodeLanguage] = useState<string>('java');
  const [showCodeInput, setShowCodeInput] = useState<boolean>(false);
  const [isRecognizing, setIsRecognizing] = useState<boolean>(false);
  const [questionDuration, setQuestionDuration] = useState<number>(0);
  const [isAiSpeaking, setIsAiSpeaking] = useState<boolean>(false);
  const [showSkipNotice, setShowSkipNotice] = useState<boolean>(false);
  const [conversationalBridgeText, setConversationalBridgeText] = useState<string | null>(null);
  const speechQueueRef = useRef<SpeechQueueItem[]>([]);
  const isProcessingQueueRef = useRef<boolean>(false);
  const lastSpokenBridgeTextRef = useRef<string | null>(null);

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
        analyser.smoothingTimeConstant = 0.4;
        analyserRef.current = analyser;

        // Bộ lọc thông dải giọng người (120Hz - 3400Hz): Triệt tiêu tiếng gió, tiếng quạt trầm (<120Hz) và tiếng rít cao tần (>3400Hz)
        const highPassFilter = audioCtx.createBiquadFilter();
        highPassFilter.type = 'highpass';
        highPassFilter.frequency.value = 120;
        highPassFilter.Q.value = 0.707;

        const lowPassFilter = audioCtx.createBiquadFilter();
        lowPassFilter.type = 'lowpass';
        lowPassFilter.frequency.value = 3400;
        lowPassFilter.Q.value = 0.707;

        const source = audioCtx.createMediaStreamSource(stream);
        source.connect(highPassFilter);
        highPassFilter.connect(lowPassFilter);
        lowPassFilter.connect(analyser);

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
        if (isAiSpeakingRef.current || isSkippingRef.current) {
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
        if (isAiSpeakingRef.current || isSkippingRef.current) {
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

  // Tải và gom chung Promise TTS để không bao giờ bắn trùng 2 request cho cùng một câu hỏi
  const fetchTtsBlobCached = (text: string): Promise<Blob | null> => {
    const cacheKey = `${selectedVoice}|${text}`;
    const cached = audioBlobCacheRef.current.get(cacheKey);
    if (cached && cached.size > 500) {
      return Promise.resolve(cached);
    }

    const existingPromise = inFlightTtsRef.current.get(cacheKey);
    if (existingPromise) {
      return existingPromise;
    }

    const requestPromise = interviewService
      .getTtsAudioStream(text, selectedVoice)
      .then((blob) => {
        if (blob && blob.size > 500) {
          audioBlobCacheRef.current.set(cacheKey, blob);
          return blob;
        }
        return null;
      })
      .catch((err) => {
        console.warn('>>> Tải TTS blob qua POST gặp sự cố:', err);
        return null;
      })
      .finally(() => {
        inFlightTtsRef.current.delete(cacheKey);
      });

    inFlightTtsRef.current.set(cacheKey, requestPromise);
    return requestPromise;
  };

  // Trình phát âm thanh Edge-TTS Neural chuẩn hóa (trả về Promise đợi đọc xong hoàn toàn onended)
  const playAudioPromise = (text: string, directAudioUrl: string | undefined, sessionId: number): Promise<void> => {
    return new Promise<void>(async (resolve) => {
      if (!isComponentMounted.current || sessionId !== speechSessionIdRef.current) {
        resolve();
        return;
      }

      if (speakCooldownTimerRef.current) {
        clearTimeout(speakCooldownTimerRef.current);
      }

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

      // Khóa mic ngay lập tức trước khi loa phát âm thanh
      isAiSpeakingRef.current = true;
      setIsAiSpeaking(true);

      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
        setIsRecognizing(false);
      }

      let isResolved = false;
      const onDone = () => {
        if (isResolved) return;
        isResolved = true;
        if (audioBlobUrlRef.current) {
          URL.revokeObjectURL(audioBlobUrlRef.current);
          audioBlobUrlRef.current = null;
        }
        currentAudioRef.current = null;
        resolve();
      };

      let srcUrl = '';
      const audioBlob = await fetchTtsBlobCached(text);

      // Chốt chặn tuyệt đối: Nếu trong lúc chờ tải TTS, người dùng đã chuyển câu / kết thúc phỏng vấn / sang trang Báo cáo -> Hủy phát ngay!
      if (!isComponentMounted.current || sessionId !== speechSessionIdRef.current) {
        onDone();
        return;
      }

      if (audioBlob && audioBlob.size > 500) {
        srcUrl = URL.createObjectURL(audioBlob);
        audioBlobUrlRef.current = srcUrl;
      } else {
        const baseURL = import.meta.env.VITE_API_BASE_URL || '/api/v1';
        if (directAudioUrl) {
          srcUrl = directAudioUrl.startsWith('http') ? directAudioUrl : `${baseURL}${directAudioUrl}`;
        } else {
          srcUrl = `${baseURL}/interviews/tts?text=${encodeURIComponent(text)}&voice=${encodeURIComponent(selectedVoice)}`;
        }
      }

      try {
        if (!isComponentMounted.current || sessionId !== speechSessionIdRef.current) {
          onDone();
          return;
        }

        const audio = new Audio(srcUrl);
        currentAudioRef.current = audio;

        audio.onended = () => {
          onDone();
        };

        audio.onerror = (e) => {
          console.warn('>>> Lỗi thẻ Audio phát giọng nói:', e);
          onDone();
        };

        await audio.play();

        // Kiểm tra lại ngay sau khi play() khởi chạy phòng trường hợp unmount xảy ra đúng lúc
        if (!isComponentMounted.current || sessionId !== speechSessionIdRef.current) {
          audio.pause();
          audio.currentTime = 0;
          onDone();
        }
      } catch (playErr) {
        console.warn('>>> Trình duyệt chặn tự động phát Audio:', playErr);
        onDone();
      }
    });
  };

  // Quản lý hàng đợi phát âm thanh tuần tự (FIFO Speech Playlist Queue)
  // Đảm bảo lời đệm (conversational bridge) luôn được đọc trọn vẹn trước câu hỏi tiếp theo
  const clearSpeechQueue = () => {
    speechSessionIdRef.current += 1;
    speechQueueRef.current = [];
    isProcessingQueueRef.current = false;
    if (speakCooldownTimerRef.current) {
      clearTimeout(speakCooldownTimerRef.current);
    }
    if (currentAudioRef.current) {
      try {
        currentAudioRef.current.onended = null;
        currentAudioRef.current.onerror = null;
        currentAudioRef.current.pause();
        currentAudioRef.current.src = '';
        currentAudioRef.current.currentTime = 0;
      } catch {}
      currentAudioRef.current = null;
    }
    if (audioBlobUrlRef.current) {
      URL.revokeObjectURL(audioBlobUrlRef.current);
      audioBlobUrlRef.current = null;
    }
    setConversationalBridgeText(null);
    setIsAiSpeaking(false);
    isAiSpeakingRef.current = false;
  };

  const processSpeechQueue = async () => {
    if (isProcessingQueueRef.current) return;
    isProcessingQueueRef.current = true;
    const activeSessionId = speechSessionIdRef.current;

    try {
      while (
        speechQueueRef.current.length > 0 &&
        isComponentMounted.current &&
        activeSessionId === speechSessionIdRef.current
      ) {
        const item = speechQueueRef.current.shift()!;
        if (item.isBridge) {
          setConversationalBridgeText(item.text);
        } else {
          setConversationalBridgeText(null);
        }

        await playAudioPromise(item.text, item.audioUrl, activeSessionId);

        if (item.isBridge && isComponentMounted.current && activeSessionId === speechSessionIdRef.current) {
          setConversationalBridgeText(null);
        }
      }
    } finally {
      if (activeSessionId === speechSessionIdRef.current) {
        isProcessingQueueRef.current = false;
        if (isComponentMounted.current) {
          setConversationalBridgeText(null);
          handleSpeechFinish();
        }
      }
    }
  };

  const enqueueSpeech = (item: SpeechQueueItem) => {
    speechQueueRef.current.push(item);
    if (!isProcessingQueueRef.current) {
      processSpeechQueue();
    }
  };

  const replayCurrentQuestion = () => {
    if (!currentQuestion?.content) return;
    clearSpeechQueue();
    enqueueSpeech({
      id: `replay-${Date.now()}`,
      text: currentQuestion.content,
      isBridge: false,
    });
  };

  useEffect(() => {
    return () => {
      clearSpeechQueue();
    };
  }, []);

  // Lắng nghe lời đệm chuyển tiếp ngữ cảnh đàm thoại từ Server
  useEffect(() => {
    if (transitionData?.transitionText) {
      const text = transitionData.transitionText.trim();
      if (text && lastSpokenBridgeTextRef.current !== text) {
        lastSpokenBridgeTextRef.current = text;
        enqueueSpeech({
          id: `bridge-${transitionData.timestamp || Date.now()}`,
          text,
          audioUrl: transitionData.transitionAudioUrl,
          isBridge: true,
        });
      }
    }
  }, [transitionData?.timestamp, transitionData?.transitionText, transitionData?.transitionAudioUrl]);

  useEffect(() => {
    if (currentQuestion?.id && currentQuestion?.content && !isStreaming) {
      if (lastSpokenQuestionIdRef.current !== currentQuestion.id) {
        lastSpokenQuestionIdRef.current = currentQuestion.id;
        enqueueSpeech({
          id: currentQuestion.id,
          text: currentQuestion.content,
          isBridge: false,
        });
      }
    }
  }, [currentQuestion?.id, currentQuestion?.content, isStreaming]);

  // Pre-fetch câu hỏi tiếp theo sau khi câu hiện tại đã được ưu tiên tải (tránh tranh chấp băng thông câu hiện tại)
  useEffect(() => {
    if (!session?.questions || session.questions.length === 0 || !currentQuestion?.id) return;
    const currentIdx = session.questions.findIndex((q) => q.id === currentQuestion.id);
    if (currentIdx >= 0 && currentIdx + 1 < session.questions.length) {
      const nextQ = session.questions[currentIdx + 1];
      if (!nextQ?.content) return;
      const timer = setTimeout(() => {
        if (isComponentMounted.current) {
          fetchTtsBlobCached(nextQ.content);
        }
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [currentQuestion?.id, session?.questions, selectedVoice]);

  // 2.1. Voice Activity Detection (VAD) - Tự động nhận biết ứng viên ngưng nói 8s để chuyển câu
  const handleAutoSubmitBySilence = async () => {
    if (isSubmitting || isTerminated) return;
    const combinedAnswer = formatAnswerWithCode(transcriptText, codeSnippet, codeLanguage);
    if (!combinedAnswer.trim()) return;

    lastSpokenBridgeTextRef.current = null;
    clearSpeechQueue();

    await onSubmitAnswer(combinedAnswer, questionDuration, 'VAD_SILENCE', selectedVoice);
    finalTranscriptRef.current = '';
    setTranscriptText('');
    setCodeSnippet('');
    setShowCodeInput(false);
  };

  const vad = useVoiceActivityDetection({
    enabled: !isAiSpeaking && !isStreaming && !isSubmitting && isMicOn && !isTerminated,
    micVolume,
    transcriptText,
    volumeThreshold: 12,
    silenceSeconds: 8,
    onSilenceComplete: handleAutoSubmitBySilence,
  });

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

  useEffect(() => {
    if (!showSkipNotice) return;
    const timer = setTimeout(() => setShowSkipNotice(false), 3000);
    return () => clearTimeout(timer);
  }, [showSkipNotice]);

  const handleSubmit = async () => {
    if (isSubmitting) return;
    lastSpokenBridgeTextRef.current = null;
    clearSpeechQueue();

    const combinedAnswer = formatAnswerWithCode(transcriptText, codeSnippet, codeLanguage);
    if (!combinedAnswer.trim()) return;

    vad.resetSilenceTimer();
    await onSubmitAnswer(combinedAnswer, questionDuration, 'MANUAL_CLICK', selectedVoice);
    finalTranscriptRef.current = '';
    setTranscriptText('');
    setCodeSnippet('');
    setShowCodeInput(false);
  };

  // Bỏ qua câu hỏi: luôn tính là không trả lời, bỏ phần đang nói/gõ dở và chuyển thẳng sang câu kế tiếp
  const handleSkip = async () => {
    if (isSubmitting || isTerminated || isSkippingRef.current) return;
    lastSpokenBridgeTextRef.current = null;
    clearSpeechQueue();
    vad.resetSilenceTimer();

    // Dừng ghi âm trước khi gửi; abort() huỷ luôn phần giọng nói chưa kịp chuyển thành chữ
    isSkippingRef.current = true;
    try {
      recognitionRef.current?.abort();
    } catch {}
    setIsRecognizing(false);

    finalTranscriptRef.current = '';
    setTranscriptText('');
    setCodeSnippet('');
    setShowCodeInput(false);

    try {
      const saved = await onSubmitAnswer('', questionDuration, 'MANUAL_CLICK', selectedVoice, true);
      if (saved) setShowSkipNotice(true);
    } finally {
      isSkippingRef.current = false;
      // Nếu Devie đang đọc thì micro sẽ tự bật lại sau khi đọc xong
      if (isMicOnRef.current && isComponentMounted.current && !isAiSpeakingRef.current) {
        try {
          recognitionRef.current?.start();
          setIsRecognizing(true);
        } catch {}
      }
    }
  };

  const handleFinish = async () => {
    clearSpeechQueue();
    await onFinishInterview();
  };

  // Hủy phỏng vấn: dừng giọng đọc và micro trước khi mở hộp xác nhận
  const handleCancel = () => {
    if (!onCancelInterview) return;
    lastSpokenBridgeTextRef.current = null;
    clearSpeechQueue();
    vad.resetSilenceTimer();
    // Không tắt micro ở bước mở modal: nếu ứng viên chọn "Tiếp tục phỏng vấn" thì micro vẫn hoạt động.
    // Camera/micro sẽ được cleanup khi component unmount sau khi xác nhận hủy.
    onCancelInterview();
  };

  useEffect(() => {
    if (isTerminated) {
      clearSpeechQueue();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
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
      {/* Top Header - Chỉ hiển thị thông tin số thứ tự câu hỏi, không hiển thị giai đoạn FSM */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-4 min-w-0">
        {/* Left: Question Counter Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-brand-500/10 border border-brand-500/30 flex items-center justify-center text-brand-600 dark:text-brand-400 font-bold shrink-0">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-brand-600 dark:text-brand-400 uppercase tracking-wider">
                {session.position} ({session.level})
              </span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white truncate">
                Câu hỏi {currentQuestion?.orderIndex || session.currentQuestionIndex + 1} / {session.totalQuestions || session.questions?.length || 5}
              </h2>
              <InterviewQuestionBadges question={currentQuestion} hideModule />
            </div>
          </div>
        </div>

        {/* Right: Progress Meter, Timer & Finish Button */}
        <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
          {/* Cảnh báo vi phạm nếu có */}
          {violationCount > 0 && !isSubmitting && (
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold ${
              isTerminated || violationCount >= 3
                ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
            }`}>
              <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
              <span>Vi phạm: {violationCount}/3 {isTerminated || violationCount >= 3 ? '(Đình chỉ)' : ''}</span>
            </div>
          )}

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <Clock className="w-4 h-4 text-brand-500" />
            <span>Thời lượng câu: {formatTimer(questionDuration)}</span>
          </div>

          {onCancelInterview && (
            <button
              type="button"
              onClick={handleCancel}
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border border-rose-200 dark:border-rose-900/60 bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Hủy phỏng vấn</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleFinish}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-xs hover:shadow-md transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Hoàn thành & Xem kết quả</span>
          </button>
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
          <div className="relative w-64 h-44 sm:w-72 sm:h-48 flex items-center justify-center">
            <div
              className={`absolute inset-4 rounded-full bg-gradient-to-tr from-brand-600 via-indigo-600 to-blue-500 blur-xl transition-transform duration-500 ${
                isAiSpeaking ? 'scale-115 opacity-85 animate-spin' : 'scale-95 opacity-30'
              }`}
            />
            <img
              src="/Devie_Guide.png"
              alt="AI Interviewer Devie"
              className="relative z-10 w-56 sm:w-64 h-auto max-h-44 object-contain drop-shadow-2xl transition-transform group-hover:scale-105"
              onError={(e) => {
                (e.target as any).style.display = 'none';
              }}
            />
          </div>

          {/* Devie Conversational Bridge Floating Speech Bubble */}
          {conversationalBridgeText && (
            <div className="absolute bottom-16 left-4 right-4 z-20 px-4 py-2.5 rounded-2xl bg-slate-950/90 border border-brand-500/40 backdrop-blur-md text-xs sm:text-sm text-brand-200 shadow-xl animate-fadeIn">
              <p className="line-clamp-2 font-medium">{conversationalBridgeText}</p>
            </div>
          )}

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

          {/* Top-Right Controls: Re-play Question Button */}
          <div className="absolute top-4 right-4 flex items-center gap-2 z-20">
            {currentQuestion && (
              <button
                type="button"
                onClick={replayCurrentQuestion}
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
        </div>
      </div>

      {/* 2. BOTTOM DETAILS & INTERACTION SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch w-full max-w-full min-w-0">
        {/* 2.1. LEFT: QUESTION CARD & DETAILS (7 COLS) */}
        <div className="lg:col-span-7 flex flex-col min-w-0 w-full">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex-1 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              {/* Header: Question Badge */}
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3.5 flex-wrap gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-3 py-1 rounded-xl bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800 text-xs font-bold text-brand-600 dark:text-brand-400">
                    Câu hỏi #{currentQuestion?.orderIndex || session.currentQuestionIndex + 1}
                  </span>
                  <InterviewQuestionBadges question={currentQuestion} />
                </div>
              </div>

              {/* Question Content with Typewriter support */}
              <div key={currentQuestion?.id || 'question-box'} className="space-y-3 animate-fadeIn">
                <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                  {isStreaming ? (
                    <>
                      {/* Khối code chỉ hiện sau khi gõ xong, tránh lộ cú pháp ``` giữa chừng */}
                      <span className="whitespace-pre-line">{streamingText.split('```')[0]}</span>
                      <span className="inline-block w-2 h-4 ml-1 bg-brand-500 animate-pulse" />
                    </>
                  ) : currentQuestion?.content ? (
                    <FormattedInterviewContent content={currentQuestion.content} />
                  ) : (
                    'Đang chờ Devie đặt câu hỏi...'
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* 2.2. RIGHT: LIVE TRANSCRIPT & CONTROLS (5 COLS) */}
        <div className="lg:col-span-5 flex flex-col min-w-0 w-full">
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex-1 flex flex-col justify-between space-y-3">
            <div className="space-y-3">
              {/* Thanh tiêu đề có kích thước cố định (h-8), triệt tiêu hoàn toàn hiện tượng giật rung giao diện khi đếm ngược */}
              <div className="flex items-center justify-between h-8 min-h-[32px] gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Mic
                    className={`w-4 h-4 shrink-0 ${
                      isAiSpeaking
                        ? 'text-amber-500'
                        : isMicOn && isRecognizing
                        ? 'text-brand-500 animate-pulse'
                        : 'text-slate-400'
                    }`}
                  />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 truncate">
                    Phụ Đề & Lời Nói Của Bạn
                  </h3>
                </div>

                <div className="flex items-center gap-2 shrink-0 h-full">
                  {/* Visualizer sóng âm nhỏ gọn */}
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

                  {/* Vùng trạng thái cố định chiều cao & căn phải, không làm vỡ layout */}
                  <div className="flex items-center justify-end min-w-[130px] sm:min-w-[160px] h-full">
                    {isAiSpeaking ? (
                      <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1 animate-pulse truncate">
                        <Volume2 className="w-3 h-3 shrink-0" /> Chờ bot đọc xong...
                      </span>
                    ) : vad.isCountingSilence && vad.silenceCountdown !== null && vad.silenceCountdown <= 8 ? (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brand-50 dark:bg-brand-950/70 border border-brand-200 dark:border-brand-800 text-[11px] font-semibold text-brand-700 dark:text-brand-300 shadow-2xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-ping shrink-0" />
                        <span className="tabular-nums font-bold">Nộp sau {vad.silenceCountdown}s</span>
                      </div>
                    ) : isMicOn && isRecognizing ? (
                      <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                        Đang lắng nghe...
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400 truncate">
                        {isMicOn ? 'Sẵn sàng' : 'Micro tắt'}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {isTerminated && (
                <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-semibold text-rose-600 dark:text-rose-400 animate-fadeIn">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
                  <span>Buổi phỏng vấn đã bị đình chỉ do vi phạm quy chế quá 3 lần. Vui lòng xem báo cáo kết quả.</span>
                </div>
              )}

              {showSkipNotice && (
                <div role="status" className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 animate-fadeIn">
                  Đã bỏ qua câu hỏi này
                </div>
              )}

              {isAiSpeaking && !isTerminated && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-300 animate-fadeIn">
                  <Volume2 className="w-3.5 h-3.5 shrink-0 animate-pulse text-amber-500" />
                  <span>AI Devie đang đọc câu hỏi. Micro sẽ tự động bật thu âm ngay sau khi Devie đọc xong.</span>
                </div>
              )}

              {coachHint && (
                <div className="rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 px-3 py-2 text-xs text-amber-950 dark:text-amber-200 flex items-start justify-between gap-2 animate-fadeIn">
                  <div className="space-y-1">
                    <div className="font-bold flex flex-wrap items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>Gợi ý ý chính:</span>
                      {coachHint.keyPoints.map((kp, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800 font-semibold"
                        >
                          {kp}
                        </span>
                      ))}
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">{coachHint.approachTip}</p>
                  </div>
                  {onClearHint && (
                    <button
                      type="button"
                      onClick={onClearHint}
                      className="p-1 rounded hover:bg-amber-200/50 text-amber-700 dark:text-amber-300 shrink-0"
                      title="Đóng gợi ý"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}

              <textarea
                rows={3}
                value={transcriptText}
                disabled={isSubmitting || isTerminated}
                spellCheck={false}
                autoCorrect="off"
                autoCapitalize="off"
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

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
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

                  {onRequestHint && currentQuestion && (
                    <button
                      type="button"
                      onClick={onRequestHint}
                      disabled={isSubmitting || isLoadingHint || isTerminated}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 dark:hover:bg-amber-900/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 transition cursor-pointer disabled:opacity-50"
                    >
                      {isLoadingHint ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Lightbulb className="w-3.5 h-3.5" />
                      )}
                      <span>Gợi ý AI Coach</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleSkip}
                  disabled={isSubmitting || isTerminated}
                  title="Bỏ qua câu này (tính là không trả lời, 0 điểm)"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline cursor-pointer disabled:opacity-50"
                >
                  <span>Bỏ qua</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting || isTerminated || (!transcriptText.trim() && !codeSnippet.trim() && !isStreaming)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-md shadow-brand-500/25 active:scale-98 transition disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>AI Devie đang trò chuyện...</span>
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
