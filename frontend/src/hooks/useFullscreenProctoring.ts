import { useState, useEffect, useCallback, useRef } from 'react';

export interface FullscreenProctoringState {
  isFullscreen: boolean;
  isLocked: boolean;
  violationCount: number;
  lastViolationReason: string;
  focusScore: number;
  isTerminated: boolean;
  enterFullscreen: () => Promise<void>;
  exitFullscreen: () => Promise<void>;
  allowExit: () => void;
  resumeInterview: () => Promise<void>;
}

interface UseFullscreenProctoringOptions {
  enabled?: boolean;
  maxViolations?: number;
  onViolation?: (reason: string, count: number) => void;
  onMaxViolationsReached?: (reason: string, count: number) => void;
}

export const useFullscreenProctoring = (
  options: UseFullscreenProctoringOptions = {}
): FullscreenProctoringState => {
  const {
    enabled = true,
    maxViolations = 3,
    onViolation,
    onMaxViolationsReached,
  } = options;

  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => {
    return Boolean(document.fullscreenElement);
  });
  const [isLocked, setIsLocked] = useState<boolean>(() => {
    // Nếu enabled và chưa fullscreen ngay từ đầu, cần lock để yêu cầu bật
    return enabled && !document.fullscreenElement;
  });
  const [violationCount, setViolationCount] = useState<number>(0);
  const [lastViolationReason, setLastViolationReason] = useState<string>('');
  const [focusScore, setFocusScore] = useState<number>(100);
  const [isTerminated, setIsTerminated] = useState<boolean>(false);

  const isTerminatedRef = useRef<boolean>(false);
  const isIntentionallyExiting = useRef<boolean>(false);
  const hasInitialized = useRef<boolean>(false);

  // Helper kích hoạt chế độ toàn màn hình
  const enterFullscreen = useCallback(async () => {
    try {
      const elem = document.documentElement;
      if (document.fullscreenElement) {
        setIsFullscreen(true);
        if (!isTerminatedRef.current) {
          setIsLocked(false);
        }
        return;
      }

      if (elem.requestFullscreen) {
        await elem.requestFullscreen();
      } else if ((elem as any).webkitRequestFullscreen) {
        await (elem as any).webkitRequestFullscreen();
      } else if ((elem as any).msRequestFullscreen) {
        await (elem as any).msRequestFullscreen();
      }
      setIsFullscreen(true);
      if (!isTerminatedRef.current) {
        setIsLocked(false);
      }
    } catch (err) {
      console.warn('>>> Không thể kích hoạt Fullscreen:', err);
    }
  }, []);

  // Helper thoát chế độ toàn màn hình an toàn (khi hoàn thành phỏng vấn)
  const exitFullscreen = useCallback(async () => {
    try {
      isIntentionallyExiting.current = true;
      setIsLocked(false);
      if (document.fullscreenElement) {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if ((document as any).webkitExitFullscreen) {
          await (document as any).webkitExitFullscreen();
        } else if ((document as any).msExitFullscreen) {
          await (document as any).msExitFullscreen();
        }
      }
      setIsFullscreen(false);
      setIsLocked(false);
    } catch (err) {
      console.warn('>>> Không thể thoát Fullscreen:', err);
    }
  }, []);

  // Cho phép thoát toàn màn hình an toàn (khi hoàn thành sớm hoặc đang chấm điểm)
  const allowExit = useCallback(() => {
    isIntentionallyExiting.current = true;
    setIsLocked(false);
  }, []);

  // Tự động giải phóng khóa màn hình và cho phép thoát khi enabled = false
  useEffect(() => {
    if (!enabled) {
      isIntentionallyExiting.current = true;
      setIsLocked(false);
    }
  }, [enabled]);

  // Record a violation & update score
  const recordViolation = useCallback(
    (reason: string) => {
      if (!enabled || isIntentionallyExiting.current || isTerminatedRef.current) return;

      setViolationCount((prevCount) => {
        const nextCount = prevCount + 1;
        setLastViolationReason(reason);
        setIsLocked(true);

        const hasExceeded = nextCount >= maxViolations;
        if (hasExceeded) {
          isTerminatedRef.current = true;
          setIsTerminated(true);
          // Vi phạm quá số lần cho phép: Trừ toàn bộ điểm tác phong (0 điểm)
          setFocusScore(0);
        } else {
          // Mỗi lần vi phạm trừ điểm dựa theo maxViolations, tối thiểu 20 điểm
          const penaltyPerViolation = Math.round(80 / Math.max(1, maxViolations));
          setFocusScore((prevScore) => Math.max(20, prevScore - penaltyPerViolation));
        }

        if (onViolation) {
          onViolation(reason, nextCount);
        }

        if (hasExceeded && onMaxViolationsReached) {
          onMaxViolationsReached(reason, nextCount);
        }

        return nextCount;
      });
    },
    [enabled, maxViolations, onViolation, onMaxViolationsReached]
  );

  // Resume interview after user clicks button in overlay
  const resumeInterview = useCallback(async () => {
    if (isTerminatedRef.current || violationCount >= maxViolations) {
      console.warn('>>> Buổi phỏng vấn đã bị đình chỉ do vi phạm quy chế quá số lần cho phép.');
      return;
    }
    isIntentionallyExiting.current = false;
    await enterFullscreen();
    setIsLocked(false);
  }, [enterFullscreen, violationCount, maxViolations]);

  // Lắng nghe sự kiện Fullscreen thay đổi
  useEffect(() => {
    if (!enabled) return;

    const handleFullscreenChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsFullscreen(active);

      if (!active) {
        // Nếu không enabled hoặc đang chủ động thoát (hoàn thành sớm / đang chấm điểm)
        if (!enabled || isIntentionallyExiting.current) {
          setIsLocked(false);
          return;
        }

        // Người dùng đã nhấn ESC hoặc F11 để thoát ra ngoài
        if (hasInitialized.current) {
          recordViolation('Thoát khỏi chế độ toàn màn hình (F11 / Esc)');
        } else {
          // Lần đầu vào trang chưa ở fullscreen
          setIsLocked(true);
        }
      } else {
        hasInitialized.current = true;
        isIntentionallyExiting.current = false;
        if (!isTerminatedRef.current) {
          setIsLocked(false);
        }
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);

    // Kiểm tra trạng thái hiện tại
    if (document.fullscreenElement) {
      setIsFullscreen(true);
      setIsLocked(false);
      hasInitialized.current = true;
      isIntentionallyExiting.current = false;
    } else {
      setIsFullscreen(false);
      setIsLocked(true);
    }

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, [enabled, recordViolation]);

  // Lắng nghe sự kiện chuyển tab (Visibility / Window Blur)
  useEffect(() => {
    if (!enabled) return;

    const handleVisibilityChange = () => {
      if (document.hidden && !isIntentionallyExiting.current && hasInitialized.current) {
        recordViolation('Chuyển tab hoặc ẩn cửa sổ trình duyệt');
      }
    };

    const handleWindowBlur = () => {
      // Khi mất focus khỏi cửa sổ trình duyệt (ví dụ Alt+Tab sang app khác)
      if (!isIntentionallyExiting.current && hasInitialized.current && !document.hidden) {
        recordViolation('Rời tiêu điểm cửa sổ phỏng vấn (Alt+Tab / Chuyển ứng dụng)');
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [enabled, recordViolation]);

  // Chặn thao tác gian lận: Chuột phải, Phím tắt Copy, Paste, DevTools (F12)
  useEffect(() => {
    if (!enabled) return;

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // Chặn F12 (DevTools)
      if (e.key === 'F12') {
        e.preventDefault();
        return false;
      }

      // Chặn Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C (DevTools)
      if (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'i' || e.key === 'J' || e.key === 'j' || e.key === 'C' || e.key === 'c')) {
        e.preventDefault();
        return false;
      }

      // Chặn Ctrl+U (Xem mã nguồn)
      if (e.ctrlKey && (e.key === 'u' || e.key === 'U')) {
        e.preventDefault();
        return false;
      }

      // Chặn Ctrl+C / Ctrl+V trên các vùng bảo mật câu hỏi
      if (e.ctrlKey && (e.key === 'c' || e.key === 'C')) {
        const target = e.target as HTMLElement;
        const isInputOrTextarea = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';
        if (!isInputOrTextarea) {
          e.preventDefault();
          return false;
        }
      }
    };

    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [enabled]);

  return {
    isFullscreen,
    isLocked,
    violationCount,
    lastViolationReason,
    focusScore,
    isTerminated,
    enterFullscreen,
    exitFullscreen,
    allowExit,
    resumeInterview,
  };
};
