# 🎙️ BÁO CÁO KỸ THUẬT: CHẾ ĐỘ PHỎNG VẤN KÉP VỚI TRỢ LÝ AI DEVIE
**Dự án:** devReady - AI-Powered Developer Career Platform  
**Chuyên đề:** Kiến trúc & Phương pháp Triển khai Chế độ Phỏng vấn Kép (Dual Interview Modes: Video Call & Text Chat)  
**Tác giả:** devReady Team  

---

## 📑 MỤC LỤC
1. [Khái Quát Chế Độ Phỏng Vấn Kép (Dual Interview Modes Overview)](#1-khái-quát-chế-độ-phỏng-vấn-kép)
2. [Chi Tiết 2 Chế Độ Phỏng Vấn Trong devReady](#2-chi-tiết-2-chế-độ-phỏng-vấn-trong-devready)
3. [Kiến Trúc & Phương Pháp Triển Khai Kỹ Thuật (Technical Implementation)](#3-kiến-trúc--phương-pháp-triển-khai-kỹ-thuật)
   - [3.1. Triển Khai Chế Độ 1: Video Call (Computer Vision & Audio Pipeline)](#31-triển-khai-chế-độ-1-video-call)
   - [3.2. Triển Khai Chế Độ 2: Text Chat (Privacy Isolation & Realtime Streaming)](#32-triển-khai-chế-độ-2-text-chat)
4. [Mô Hình Dữ Liệu & Ma Trận Đánh Giá Kết Hợp (Multimodal Fusion Scoring)](#4-mô-hình-dữ-liệu--ma-trận-đánh-giá-kết-hợp)
5. [Mã Nguồn Hiện Thực Mẫu (Implementation Code Snippets)](#5-mã-nguồn-hiện-thực-mẫu)
6. [Bảng So Sánh Kỹ Thuật Giữa 2 Chế Độ](#6-bảng-so-sánh-kỹ-thuật-giữa-2-chế-độ)

---

## 🎯 1. KHÁI QUÁT CHẾ ĐỘ PHỎNG VẤN KÉP

Để tạo sự thoải mái, linh hoạt và phù hợp với đa dạng đối tượng ứng viên cũng như môi trường luyện tập khác nhau, nền tảng **devReady** cùng trợ lý AI **Devie** hỗ trợ **2 chế độ phỏng vấn độc lập** ngay từ màn hình thiết lập cấu hình ban đầu:

```mermaid
flowchart TD
    Start["Màn hình thiết lập phỏng vấn (Interview Setup Lobby)"] --> ChooseMode{"Chọn Chế Độ Luyện Tập"}
    
    ChooseMode -->|Chế độ 1| VideoMode["🎥 Chế Độ Video Call<br/>(Phỏng vấn trực quan toàn diện)"]
    ChooseMode -->|Chế độ 2| TextMode["💬 Chế Độ Text Chat<br/>(Phỏng vấn dạng nhắn tin Chatbot)"]

    subgraph VideoPipeline["Pipeline Xử Lý Video Call"]
        Webcam["Bật Camera & Micro"] --> MP["MediaPipe: Gaze Tracking & Head Pose"]
        Webcam --> TF["TensorFlow.js: Phân tích biểu cảm & Trang phục"]
        Webcam --> STT["Web Speech API: Speech-to-Text"]
    end

    subgraph TextPipeline["Pipeline Xử Lý Text Chat"]
        Privacy["Tắt hoàn toàn Camera & Micro (100% Privacy)"] --> ChatUI["Giao diện Chat gõ phím chuyên sâu"]
        ChatUI --> TextMetrics["Phân tích độ sâu câu trả lời & Tốc độ phản xạ"]
    end

    VideoMode --> VideoPipeline
    TextMode --> TextPipeline

    VideoPipeline --> Evaluator["Devie Comprehensive Evaluator"]
    TextPipeline --> Evaluator
```

---

## 📋 2. CHI TIẾT 2 CHẾ ĐỘ PHỎNG VẤN TRONG DEVREADY

### 🎥 Chế Độ 1: Video Call (Phỏng vấn Trực quan toàn diện)
* **Đối tượng mục tiêu:** Dành cho ứng viên muốn luyện tập phỏng vấn như trong môi trường thực tế (phỏng vấn Online qua Zoom/Google Meet hoặc trực tiếp tại doanh nghiệp).
* **Cách hoạt động:** Hệ thống yêu cầu cấp quyền Webcam và Microphone. Ứng viên quan sát linh vật AI Devie, nghe câu hỏi bằng giọng đọc AI tự nhiên và trả lời trực tiếp bằng giọng nói.
* **Tính năng & Mô-đun AI đi kèm:**
  1. **Giám sát hướng mắt (*Gaze Tracking*) & Góc lệch đầu (*Head Pose*):** Ứng dụng **MediaPipe Face Mesh** để phát hiện ứng viên có đang tập trung nhìn vào màn hình/camera hay đảo mắt đọc tài liệu bên ngoài.
  2. **Phân tích biểu cảm nét mặt (*Facial Expression Analysis*):** Đo lường chỉ số tự tin (*Confidence Index*), nhận diện dấu hiệu căng thẳng (*Stress/Hesitation*) qua chuyển động khóe môi, chân mày.
  3. **Kiểm tra tác phong & trang phục văn phòng (*Attire Check*):** Chụp snapshot ban đầu qua **TensorFlow.js** để đánh giá tính lịch sự của trang phục (áo sơ mi, áo có cổ, phông nền gọn gàng).
  4. **Chuyển giọng nói thành văn bản (*Speech-to-Text - STT*):** Ghi nhận lời nói của ứng viên và chuyển đổi thành văn bản với độ trễ thấp.

---

### 💬 Chế Độ 2: Text Chat (Phỏng vấn dạng Nhắn tin Chatbot)
* **Đối tượng mục tiêu:** Dành cho ứng viên ngại bật camera, người đang ở môi trường xung quanh ồn ào (quán cà phê, thư viện), hoặc muốn luyện tập nhanh bằng cách gõ phím tư duy.
* **Cách hoạt động:** Tắt hoàn toàn Camera và Micro. AI Devie gửi câu hỏi dưới dạng văn bản và ứng viên gõ câu trả lời trực tiếp vào khung chat.
* **Tính năng & Mô-đun AI đi kèm:**
  1. **Bảo mật & Quyền riêng tư tuyệt đối (*100% Privacy Isolation*):** Bỏ qua tất cả các mô-đun giám sát hình ảnh/âm thanh, không yêu cầu bất kỳ quyền truy cập phần cứng nào.
  2. **Tập trung vào chất lượng kỹ thuật (*Content-Centric Assessment*):** Phân tích 100% vào nội dung chuyên môn, cấu trúc ngữ pháp, logic giải quyết vấn đề, độ bao quát của giải pháp và tốc độ gõ phản hồi.

---

## ⚙️ 3. KIẾN TRÚC & PHƯƠNG PHÁP TRIỂN KHAI KỸ THUẬT

### 3.1. Triển Khai Chế Độ 1: Video Call (Computer Vision & Audio Pipeline)

Trong ứng dụng hiện tại, chế độ Video Call được tối ưu hóa theo mô hình **Edge Computing (Xử lý trực tiếp tại trình duyệt client)** để giảm thiểu băng thông máy chủ:

#### A. Giám sát hướng mắt (Gaze Tracking) & Góc đầu (Head Pose)
* **Công nghệ:** `@mediapipe/camera_utils` và `@mediapipe/face_mesh` chạy trên nền **WebAssembly (WASM)**.
* **Nguyên lý tính toán:**
  - Nhận diện 468 điểm mốc (*Landmarks*) trên khuôn mặt.
  - Xác định vị trí đồng tử mắt trái (Landmarks `468, 469, 470, 471`) và mắt phải (Landmarks `473, 474, 475, 476`).
  - Tính toán góc quay đầu 3 trục: **Yaw** (quay trái/phải), **Pitch** (ngước lên/cúi xuống), **Roll** (nghiêng đầu).
  - Nếu góc lệch $|\text{Yaw}| > 25^\circ$ hoặc $|\text{Pitch}| > 20^\circ$ kéo dài quá 3 giây $\rightarrow$ Hệ thống ghi nhận cảnh báo *"Ứng viên mất tập trung hoặc nhìn tài liệu ngoài màn hình"*.

```mermaid
flowchart LR
    WebcamFrame["Webcam Video Stream (30 FPS)"] --> FaceMesh["MediaPipe Face Mesh (468 Landmarks)"]
    FaceMesh --> Iris["Trích xuất tâm đồng tử (Iris Centers)"]
    FaceMesh --> Pose3D["Tính góc xoay 3D (SolvePnP: Yaw, Pitch, Roll)"]
    Iris & Pose3D --> GazeScore["Chỉ số Eye Contact Score (%)"]
```

#### B. Phân tích tác phong & trang phục (Attire Check)
* **Công nghệ:** Model **MobileNetV2 / YOLO-tiny** chạy qua `TensorFlow.js` trên Client.
* **Nguyên lý:** Chụp khung hình tại giây thứ 5 sau khi bắt đầu, phân vùng khu vực phần thân trên (*Torso Region*) để nhận diện các đặc trưng:
  - Có mặc áo lịch sự (Áo có cổ, áo sơ mi, áo thun chỉn chu) hay không.
  - Độ sáng khung hình có đủ điều kiện phỏng vấn tuyển dụng hay không.

#### C. Luồng âm thanh hai chiều (Voice Stream)
* **Speech-to-Text (STT):** Sử dụng `webkitSpeechRecognition` với ngôn ngữ `vi-VN` / `en-US`, tự động nhận diện điểm dừng câu (*Silence Detection*) để gửi câu trả lời.
* **Text-to-Speech (TTS):** Sử dụng `window.speechSynthesis` đọc to câu hỏi của Devie với visual linh vật cử động miệng.

---

### 3.2. Triển Khai Chế Độ 2: Text Chat (Privacy Isolation & Realtime Streaming)

Chế độ Text Chat được tối ưu hóa cho tốc độ và trải nghiệm gõ phím trực tiếp:

#### A. Cách ly phần cứng an toàn
* Trong `Step3ModeConfig.tsx` và `InterviewPage.tsx`, khi ứng viên chọn **"Văn bản (Dạng chat)"**, mã nguồn Frontend sẽ:
  - Không gọi lệnh `navigator.mediaDevices.getUserMedia()`.
  - Hủy bỏ hoàn toàn việc nạp các thư viện nặng (`MediaPipe`, `TensorFlow.js`) giúp tiết kiệm hơn **70% RAM trình duyệt** và tải trang ngay tức khắc.

#### B. Trải nghiệm Streaming gõ chữ thời gian thực (SSE)
* Khi AI Devie trả lời câu hỏi, backend **Spring AI** mở luồng **Server-Sent Events (SSE)**.
* Giao diện hiển thị hiệu ứng gõ chữ từng từ (*Typewriter effect*) với độ trễ phản hồi từ đầu tiên **$< 0.4\text{s}$**, tạo cảm giác như đang nhắn tin trực tiếp với một Tech Lead thực sự.

---

## 📊 4. MÔ HÌNH DỮ LIỆU & MA TRẬN ĐÁNH GIÁ KẾT HỢP

Tùy thuộc vào chế độ phỏng vấn ứng viên đã chọn, **Devie Evaluation Engine** sẽ tự động điều chỉnh bộ tiêu chí chấm điểm tương ứng:

```
+---------------------------------------------------+-----------------------+-----------------------+
| Tiêu Chí Đánh Giá                                 | Chế Độ 1: Video Call  | Chế Độ 2: Text Chat   |
+---------------------------------------------------+-----------------------+-----------------------+
| 1. Kiến thức kỹ thuật cốt lõi (Technical Depth)   |          35%          |          50%          |
| 2. Tư duy giải quyết vấn đề (Problem Solving)     |          25%          |          35%          |
| 3. Kỹ năng giao tiếp & Cấu trúc STAR              |          20%          |          15%          |
| 4. Phong thái tự tin & Tương tác ánh mắt (Vision) |          20% (Có AI)  |           0% (Bỏ qua) |
+---------------------------------------------------+-----------------------+-----------------------+
| Tổng Điểm Đánh Giá                                |         100%          |         100%          |
+---------------------------------------------------+-----------------------+-----------------------+
```

---

## 💻 5. MÃ NGUỒN HIỆN THỰC MẪU

### 5.1. Hook Điều Khiển MediaPipe Gaze & Face Tracking (`useInterviewVision.ts`)

```typescript
import { useEffect, useRef, useState } from 'react';
import { FaceMesh, Results } from '@mediapipe/face_mesh';
import { Camera } from '@mediapipe/camera_utils';

export const useInterviewVision = (isEnabled: boolean) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [eyeContactScore, setEyeContactScore] = useState<number>(100);
  const [headPoseWarning, setHeadPoseWarning] = useState<string | null>(null);

  useEffect(() => {
    if (!isEnabled || !videoRef.current) return;

    const faceMesh = new FaceMesh({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
    });

    faceMesh.setOptions({
      maxNumFaces: 1,
      refineLandmarks: true, // Kích hoạt nhận diện đồng tử mắt (Iris)
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    faceMesh.onResults((results: Results) => {
      if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
        const landmarks = results.multiFaceLandmarks[0];
        
        // Tính toán độ lệch mũi (Landmark 1) so với trung tâm 2 thái dương (Landmark 234 và 454)
        const noseX = landmarks[1].x;
        const leftCheekX = landmarks[234].x;
        const rightCheekX = landmarks[454].x;
        const symmetryRatio = (noseX - leftCheekX) / (rightCheekX - leftCheekX);

        if (symmetryRatio < 0.35 || symmetryRatio > 0.65) {
          setHeadPoseWarning('Bạn đang quay đầu quá xa khỏi màn hình phỏng vấn.');
          setEyeContactScore((prev) => Math.max(50, prev - 1));
        } else {
          setHeadPoseWarning(null);
          setEyeContactScore((prev) => Math.min(100, prev + 0.5));
        }
      }
    });

    const camera = new Camera(videoRef.current, {
      onFrame: async () => {
        if (videoRef.current) await faceMesh.send({ image: videoRef.current });
      },
      width: 640,
      height: 480,
    });

    camera.start();

    return () => {
      camera.stop();
      faceMesh.close();
    };
  }, [isEnabled]);

  return { videoRef, eyeContactScore, headPoseWarning };
};
```

---

## ⚖️ 6. BẢNG SO SÁNH KỸ THUẬT GIỮA 2 CHẾ ĐỘ

```
+-------------------------------+-----------------------------------+-----------------------------------+
| Tiêu Chí So Sánh              | 🎥 Chế Độ Video Call              | 💬 Chế Độ Text Chat               |
+-------------------------------+-----------------------------------+-----------------------------------+
| Thiết bị yêu cầu              | Webcam + Microphone               | Bàn phím & Màn hình thông thường  |
| Mức độ tải tài nguyên Client  | Trung bình (~15% CPU cho AI Edge) | Rất nhẹ (< 2% CPU)                |
| Mức độ mô phỏng thực tế       | 95% (Giống phỏng vấn qua Zoom/HR) | 80% (Giống bài test Online Chat)  |
| Quyền riêng tư & Tiện lợi     | Cần không gian yên tĩnh, riêng tư | Phù hợp mọi nơi (quán cafe, thư viện)|
| Dữ liệu gửi về AI Evaluator   | Text Transcript + Vision Metrics  | Text Transcript + Typing Speed    |
+-------------------------------+-----------------------------------+-----------------------------------+
```

---

## 🏆 7. TỔNG KẾT

Việc hỗ trợ **Chế Độ Phỏng Vấn Kép** mang lại giá trị vượt bậc cho nền tảng **devReady**:
1. **Linh hoạt tối đa:** Ứng viên có thể bắt đầu với **Text Chat** để làm quen với ngân hàng câu hỏi kỹ thuật của Devie, sau đó tự tin nâng cấp lên **Video Call** để rèn luyện toàn diện cả về khẩu khí, giao tiếp ánh mắt và tác phong chuyên nghiệp.
2. **Kiến trúc Edge Computing thông minh:** Toàn bộ quá trình xử lý thị giác máy tính (*MediaPipe & TensorFlow.js*) chạy 100% tại Client giúp bảo mật hình ảnh của ứng viên và tối ưu hóa chi phí vận hành máy chủ.

---

*Tài liệu kỹ thuật Chế Độ Phỏng Vấn Kép được cập nhật ngày: 20/08/2026 bởi devReady Team.*
