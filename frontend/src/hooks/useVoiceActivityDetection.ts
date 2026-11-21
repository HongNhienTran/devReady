import { useEffect, useRef, useState, useCallback } from 'react';

export interface UseVoiceActivityDetectionOptions {
  /**
   * Trạng thái cho phép VAD hoạt động (chỉ bật khi candidate đang đến lượt nói, mic bật, AI không nói)
   */
  enabled: boolean;
  /**
   * Mức âm lượng micro hiện tại (0 - 100) được tính từ AnalyserNode RMS
   */
  micVolume: number;
  /**
   * Văn bản nhận dạng giọng nói hiện tại (Speech-to-Text transcript)
   */
  transcriptText: string;
  /**
   * Ngưỡng âm lượng tối thiểu để coi là đang có giọng nói (mặc định 12)
   */
  volumeThreshold?: number;
  /**
   * Thời gian im lặng liên tục để tự động kích hoạt chuyển lượt nói (mặc định 8 giây)
   */
  silenceSeconds?: number;
  /**
   * Callback kích hoạt khi ứng viên ngừng nói đủ thời gian quy định
   */
  onSilenceComplete: () => void;
}

export interface UseVoiceActivityDetectionReturn {
  /**
   * Số giây im lặng còn lại trước khi AI tiếp nhận (null nếu chưa đếm hoặc đang nói)
   */
  silenceCountdown: number | null;
  /**
   * Đang trong trạng thái đếm ngược khoảng lặng
   */
  isCountingSilence: boolean;
  /**
   * Ứng viên đã bắt đầu phát biểu trong câu hỏi hiện tại
   */
  hasCandidateSpoken: boolean;
  /**
   * Hàm hủy bỏ đếm ngược ngay lập tức
   */
  resetSilenceTimer: () => void;
}

export const useVoiceActivityDetection = ({
  enabled,
  micVolume,
  transcriptText,
  volumeThreshold = 12,
  silenceSeconds = 8,
  onSilenceComplete,
}: UseVoiceActivityDetectionOptions): UseVoiceActivityDetectionReturn => {
  const [silenceCountdown, setSilenceCountdown] = useState<number | null>(null);
  const [isCountingSilence, setIsCountingSilence] = useState<boolean>(false);
  const [hasCandidateSpoken, setHasCandidateSpoken] = useState<boolean>(false);

  const hasSpokenRef = useRef<boolean>(false);
  const lastTranscriptRef = useRef<string>('');
  const countdownTimerRef = useRef<any>(null);
  const silenceStartTimestampRef = useRef<number | null>(null);
  const onSilenceCompleteRef = useRef(onSilenceComplete);

  // Bộ lọc tiếng ồn môi trường tự thích ứng (Adaptive Noise Floor) & chống xung nhiễu ngắn (Debounce)
  const noiseFloorRef = useRef<number>(8);
  const loudSinceTimestampRef = useRef<number | null>(null);
  const lastVolumeResetTranscriptLenRef = useRef<number>(-1);

  useEffect(() => {
    onSilenceCompleteRef.current = onSilenceComplete;
  }, [onSilenceComplete]);

  const resetSilenceTimer = useCallback(() => {
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    silenceStartTimestampRef.current = null;
    setSilenceCountdown(null);
    setIsCountingSilence(false);
  }, []);

  // Đặt lại trạng thái khi transcript bị reset (ví dụ khi sang câu hỏi mới)
  useEffect(() => {
    if (!transcriptText || transcriptText.trim().length === 0) {
      hasSpokenRef.current = false;
      setHasCandidateSpoken(false);
      lastTranscriptRef.current = '';
      loudSinceTimestampRef.current = null;
      lastVolumeResetTranscriptLenRef.current = -1;
      resetSilenceTimer();
    } else {
      if (!hasSpokenRef.current && transcriptText.trim().length > 3) {
        hasSpokenRef.current = true;
        setHasCandidateSpoken(true);
      }
    }
  }, [transcriptText, resetSilenceTimer]);

  // Nếu bị disabled (ví dụ AI đang nói hoặc đang nộp), dọn dẹp timer
  useEffect(() => {
    if (!enabled) {
      loudSinceTimestampRef.current = null;
      resetSilenceTimer();
    }
  }, [enabled, resetSilenceTimer]);

  // Vòng lặp giám sát âm thanh và nhận diện ngừng nói có lọc tiếng gió / tiếng quạt
  useEffect(() => {
    if (!enabled) return;

    const now = Date.now();
    const trimmedLen = transcriptText.trim().length;
    const isTranscriptGrowing = trimmedLen > lastTranscriptRef.current.trim().length;

    if (isTranscriptGrowing) {
      lastTranscriptRef.current = transcriptText;
      hasSpokenRef.current = true;
      setHasCandidateSpoken(true);
      // Khi có chữ mới nhận diện từ STT, cho phép reset bộ đếm bình thường
      lastVolumeResetTranscriptLenRef.current = -1;
    } else {
      // Cập nhật nền tiếng ồn môi trường (quạt/gió đều) khi không có chữ mới
      if (micVolume < noiseFloorRef.current + 18) {
        noiseFloorRef.current = Math.min(28, Math.max(4, noiseFloorRef.current * 0.95 + micVolume * 0.05));
      }
    }

    // Ngưỡng giọng nói thực tế phải vượt trên nền tiếng ồn môi trường tối thiểu 14 đơn vị
    const effectiveThreshold = Math.max(volumeThreshold, Math.round(noiseFloorRef.current + 14));
    const isAboveVoiceThreshold = micVolume > effectiveThreshold;

    if (isAboveVoiceThreshold) {
      if (loudSinceTimestampRef.current === null) {
        loudSinceTimestampRef.current = now;
      }
    } else {
      loudSinceTimestampRef.current = null;
    }

    // Chỉ coi là giọng nói thực sự nếu âm lượng vượt ngưỡng liên tục >= 400ms (loại bỏ tiếng gõ phím, tiếng gió thổi thoáng qua)
    const sustainedVoiceMs = loudSinceTimestampRef.current !== null ? now - loudSinceTimestampRef.current : 0;
    const isSustainedVoice =
      sustainedVoiceMs >= 400 &&
      lastVolumeResetTranscriptLenRef.current !== trimmedLen;

    if (isTranscriptGrowing || isSustainedVoice) {
      if (isSustainedVoice && !isTranscriptGrowing) {
        // Đánh dấu đã gia hạn 1 lần tại độ dài câu này; nếu sau đó vẫn không có chữ mới (chỉ là tiếng gió/ồn lớn) thì không reset lặp vô tận
        lastVolumeResetTranscriptLenRef.current = trimmedLen;
      }
      if (countdownTimerRef.current || silenceStartTimestampRef.current !== null) {
        resetSilenceTimer();
      }
    } else if (!isAboveVoiceThreshold || lastVolumeResetTranscriptLenRef.current === trimmedLen) {
      // Âm lượng ở dưới ngưỡng (hoặc chỉ là tiếng ồn nền không sinh ra chữ mới) -> Đếm ngược khoảng lặng 8s
      const canStartCountdown =
        hasSpokenRef.current &&
        trimmedLen >= 6 &&
        !countdownTimerRef.current;

      if (canStartCountdown) {
        silenceStartTimestampRef.current = Date.now();
        setIsCountingSilence(true);
        setSilenceCountdown(silenceSeconds);

        countdownTimerRef.current = setInterval(() => {
          if (!silenceStartTimestampRef.current) return;
          const elapsedSec = Math.floor((Date.now() - silenceStartTimestampRef.current) / 1000);
          const remaining = silenceSeconds - elapsedSec;

          if (remaining <= 0) {
            // Đã đạt ngưỡng im lặng liên tục 8-10s -> Kích hoạt hoàn tất lượt nói!
            if (countdownTimerRef.current) {
              clearInterval(countdownTimerRef.current);
              countdownTimerRef.current = null;
            }
            silenceStartTimestampRef.current = null;
            setSilenceCountdown(null);
            setIsCountingSilence(false);
            onSilenceCompleteRef.current();
          } else {
            setSilenceCountdown(remaining);
          }
        }, 350);
      }
    }
  }, [enabled, micVolume, transcriptText, volumeThreshold, silenceSeconds, resetSilenceTimer]);

  useEffect(() => {
    return () => {
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
      }
    };
  }, []);

  return {
    silenceCountdown,
    isCountingSilence,
    hasCandidateSpoken,
    resetSilenceTimer,
  };
};

