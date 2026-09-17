import { useState, useEffect, useRef, useCallback } from 'react';
import { faceMeshService, HeadPose } from '../services/vision/faceMeshService';
import { attireService } from '../services/vision/attireService';

export interface InterviewVisionState {
  focusScore: number;
  attireScore: number;
  attireLabel: string;
  isLookingAway: boolean;
  faceDetected: boolean;
  headPose: HeadPose;
  fps: number;
  isVisionReady: boolean;
  recheckAttire: () => Promise<void>;
}

interface UseInterviewVisionOptions {
  enabled?: boolean;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  initialFocusScore?: number;
}

export const useInterviewVision = ({
  enabled = true,
  videoRef,
  initialFocusScore = 100,
}: UseInterviewVisionOptions): InterviewVisionState => {
  const [focusScore, setFocusScore] = useState<number>(initialFocusScore);
  const [attireScore, setAttireScore] = useState<number>(96);
  const [attireLabel, setAttireLabel] = useState<string>('Đang quét trang phục...');
  const [isLookingAway, setIsLookingAway] = useState<boolean>(false);
  const [faceDetected, setFaceDetected] = useState<boolean>(true);
  const [headPose, setHeadPose] = useState<HeadPose>({ yaw: 0, pitch: 0, roll: 0, isLookingAway: false });
  const [fps, setFps] = useState<number>(10);
  const [isVisionReady, setIsVisionReady] = useState<boolean>(false);

  const lookingAwayStartTime = useRef<number | null>(null);
  const hasCheckedAttire = useRef<boolean>(false);
  const animFrameRef = useRef<number | null>(null);
  const isProcessingRef = useRef<boolean>(false);
  const lastProcessedTimeRef = useRef<number>(0);

  // 1. Khởi tạo Models
  useEffect(() => {
    if (!enabled) return;

    let isMounted = true;
    const initModels = async () => {
      try {
        await Promise.all([
          faceMeshService.initialize(),
          attireService.initialize(),
        ]);
        if (isMounted) {
          setIsVisionReady(true);
        }
      } catch (err) {
        console.warn('>>> Khởi tạo Vision Models thất bại:', err);
      }
    };

    initModels();

    return () => {
      isMounted = false;
      faceMeshService.close();
    };
  }, [enabled]);

  // 2. Kích hoạt quét trang phục
  const recheckAttire = useCallback(async () => {
    if (!videoRef.current || videoRef.current.readyState < 2) return;
    try {
      const result = await attireService.evaluateAttire(videoRef.current);
      setAttireScore(result.attireScore);
      setAttireLabel(result.attireLabel);
    } catch (err) {
      console.warn('>>> Lỗi quét trang phục:', err);
    }
  }, [videoRef]);

  // 3. Vòng lặp phân tích FaceMesh (Throttled ở mức ~10-12 FPS để tối ưu CPU)
  useEffect(() => {
    if (!enabled || !isVisionReady) return;

    let frameCount = 0;
    let lastFpsTime = performance.now();
    const startTime = Date.now();

    const loop = async () => {
      const now = performance.now();
      const video = videoRef.current;

      // Tự động quét trang phục tại giây thứ 5 kể từ khi khởi động camera
      if (!hasCheckedAttire.current && Date.now() - startTime >= 5000 && video && video.readyState >= 2) {
        hasCheckedAttire.current = true;
        recheckAttire();
      }

      // Giới hạn tần suất xử lý: mỗi 90ms (~11 FPS)
      if (now - lastProcessedTimeRef.current >= 90 && video && video.readyState >= 2 && !isProcessingRef.current) {
        lastProcessedTimeRef.current = now;
        isProcessingRef.current = true;

        try {
          const metrics = await faceMeshService.processFrame(video);
          setFaceDetected(metrics.faceDetected);
          setHeadPose(metrics.headPose);

          // Kiểm tra vi phạm nhìn lệch quá 3 giây
          if (metrics.headPose.isLookingAway || !metrics.faceDetected) {
            if (!lookingAwayStartTime.current) {
              lookingAwayStartTime.current = Date.now();
            } else {
              const elapsedAway = Date.now() - lookingAwayStartTime.current;
              if (elapsedAway >= 3000) {
                setIsLookingAway(true);
                // Trừ điểm tập trung dần dần mỗi chu kỳ vi phạm (giới hạn sàn 30 điểm)
                setFocusScore((prev) => Math.max(30, prev - 0.5));
              }
            }
          } else {
            lookingAwayStartTime.current = null;
            setIsLookingAway(false);
          }

          // Đo FPS thực tế
          frameCount++;
          if (now - lastFpsTime >= 1000) {
            setFps(Math.round((frameCount * 1000) / (now - lastFpsTime)));
            frameCount = 0;
            lastFpsTime = now;
          }
        } catch (err) {
          // Bỏ qua lỗi tạm thời từng frame
        } finally {
          isProcessingRef.current = false;
        }
      }

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [enabled, isVisionReady, videoRef, recheckAttire]);

  return {
    focusScore: Math.round(focusScore),
    attireScore: Math.round(attireScore),
    attireLabel,
    isLookingAway,
    faceDetected,
    headPose,
    fps,
    isVisionReady,
    recheckAttire,
  };
};
