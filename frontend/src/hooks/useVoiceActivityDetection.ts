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
      resetSilenceTimer();
    }
  }, [enabled, resetSilenceTimer]);

  // Vòng lặp giám sát âm thanh và nhận diện ngừng nói
  useEffect(() => {
    if (!enabled) return;

    const isSpeakingByVolume = micVolume > volumeThreshold;
    const isTranscriptGrowing = transcriptText.length > lastTranscriptRef.current.length;

    if (isTranscriptGrowing) {
      lastTranscriptRef.current = transcriptText;
      hasSpokenRef.current = true;
      setHasCandidateSpoken(true);
    }

    if (isSpeakingByVolume || isTranscriptGrowing) {
      // Ứng viên đang cất tiếng nói -> HỦY BỎ ĐẾM NGƯỢC NGAY LẬP TỨC (Chống ngắt lời oan)
      if (countdownTimerRef.current || silenceStartTimestampRef.current !== null) {
        resetSilenceTimer();
      }
    } else {
      // Âm lượng ở dưới ngưỡng -> Người dùng đang dừng nói / im lặng
      // Chỉ kích hoạt đếm ngược khi ứng viên đã thực sự nói gì đó (độ dài > 6 ký tự)
      const canStartCountdown =
        hasSpokenRef.current &&
        transcriptText.trim().length >= 6 &&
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

