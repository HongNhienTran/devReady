import { FaceMesh, Results } from '@mediapipe/face_mesh';

export interface HeadPose {
  yaw: number; // Góc quay trái (-) / phải (+) theo độ
  pitch: number; // Góc ngước lên (+) / cúi xuống (-) theo độ
  roll: number; // Góc nghiêng đầu theo độ
  isLookingAway: boolean;
}

export interface FaceMeshMetrics {
  faceDetected: boolean;
  headPose: HeadPose;
  gazeRatio: number;
}

/**
 * Service quản lý MediaPipe FaceMesh chạy trên trình duyệt (WebAssembly / WebGL)
 */
export class FaceMeshService {
  private faceMesh: FaceMesh | null = null;
  private isInitialized = false;

  public async initialize(): Promise<void> {
    if (this.isInitialized && this.faceMesh) return;

    this.faceMesh = new FaceMesh({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
    });

    this.faceMesh.setOptions({
      maxNumFaces: 1,
      refineLandmarks: true, // Bao gồm 468 mốc khuôn mặt + 10 mốc đồng tử mắt (Iris)
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    await this.faceMesh.initialize();
    this.isInitialized = true;
  }

  /**
   * Xử lý một khung hình video và tính toán chỉ số hình học
   */
  public async processFrame(videoElement: HTMLVideoElement): Promise<FaceMeshMetrics> {
    if (!this.faceMesh || !this.isInitialized) {
      return {
        faceDetected: false,
        headPose: { yaw: 0, pitch: 0, roll: 0, isLookingAway: false },
        gazeRatio: 1.0,
      };
    }

    return new Promise((resolve) => {
      if (!this.faceMesh) {
        resolve({
          faceDetected: false,
          headPose: { yaw: 0, pitch: 0, roll: 0, isLookingAway: false },
          gazeRatio: 1.0,
        });
        return;
      }

      this.faceMesh.onResults((results: Results) => {
        if (!results.multiFaceLandmarks || results.multiFaceLandmarks.length === 0) {
          resolve({
            faceDetected: false,
            headPose: { yaw: 0, pitch: 0, roll: 0, isLookingAway: true },
            gazeRatio: 1.0,
          });
          return;
        }

        const landmarks = results.multiFaceLandmarks[0];

        // 1. Trích xuất các điểm mốc mỏ neo then chốt (Theo đặc tả học thuật EPnP)
        // Mũi (1), Cằm (152), Khóe mắt trái (33), Khóe mắt phải (263), Tai trái (234), Tai phải (454)
        const nose = landmarks[1];
        const chin = landmarks[152];
        const leftEyeOuter = landmarks[33];
        const rightEyeOuter = landmarks[263];
        const leftCheek = landmarks[234];
        const rightCheek = landmarks[454];

        // 2. Ước lượng góc Yaw (Quay đầu sang trái / phải)
        // Tính tỷ lệ khoảng cách từ mũi đến 2 má
        const distToLeftCheek = Math.abs(nose.x - leftCheek.x);
        const distToRightCheek = Math.abs(nose.x - rightCheek.x);
        const totalCheekDist = distToLeftCheek + distToRightCheek;
        const cheekRatio = totalCheekDist > 0 ? (distToLeftCheek - distToRightCheek) / totalCheekDist : 0;
        const yaw = cheekRatio * 90; // Quy đổi ra góc xấp xỉ (-90 độ đến +90 độ)

        // 3. Ước lượng góc Pitch (Ngước đầu lên / cúi xuống)
        // Tâm mắt (trung điểm 2 khóe mắt ngoài)
        const eyeCenterY = (leftEyeOuter.y + rightEyeOuter.y) / 2;
        const totalFaceHeight = Math.abs(chin.y - eyeCenterY);
        const noseToEyeDist = nose.y - eyeCenterY;
        const pitchRatio = totalFaceHeight > 0 ? (noseToEyeDist / totalFaceHeight) - 0.4 : 0;
        const pitch = pitchRatio * 120; // Quy đổi ra góc xấp xỉ (-60 độ đến +60 độ)

        // 4. Ước lượng góc Roll (Nghiêng đầu sang vai)
        const deltaX = rightEyeOuter.x - leftEyeOuter.x;
        const deltaY = rightEyeOuter.y - leftEyeOuter.y;
        const roll = (Math.atan2(deltaY, deltaX) * 180) / Math.PI;

        // 5. Ngưỡng phát hiện nhìn lệch (Attention Threshold theo báo cáo: Yaw > 25 độ hoặc Pitch > 20 độ)
        const isLookingAway = Math.abs(yaw) > 25 || Math.abs(pitch) > 20;

        // 6. Gaze Ratio (Đồng tử mắt trái 468 và mắt phải 473 nếu có)
        let gazeRatio = 1.0;
        if (landmarks.length > 473) {
          const leftPupil = landmarks[468];
          const rightPupil = landmarks[473];
          if (leftPupil && rightPupil) {
            const leftDist = Math.abs(leftPupil.x - leftEyeOuter.x);
            const rightDist = Math.abs(rightPupil.x - rightEyeOuter.x);
            gazeRatio = (leftDist + rightDist) / 2;
          }
        }

        resolve({
          faceDetected: true,
          headPose: {
            yaw: Math.round(yaw),
            pitch: Math.round(pitch),
            roll: Math.round(roll),
            isLookingAway,
          },
          gazeRatio,
        });
      });

      this.faceMesh.send({ image: videoElement }).catch(() => {
        resolve({
          faceDetected: false,
          headPose: { yaw: 0, pitch: 0, roll: 0, isLookingAway: false },
          gazeRatio: 1.0,
        });
      });
    });
  }

  public close(): void {
    if (this.faceMesh) {
      this.faceMesh.close().catch(() => {});
      this.faceMesh = null;
      this.isInitialized = false;
    }
  }
}

export const faceMeshService = new FaceMeshService();
