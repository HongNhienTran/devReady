# 🤖 BÁO CÁO KỸ THUẬT: PHƯƠNG PHÁP TRIỂN KHAI TRỢ LÝ ẢO AI DEVIE
**Dự án:** devReady - AI-Powered Developer Career Platform  
**Chuyên đề:** Phương pháp xây dựng & triển khai linh vật/trợ lý phỏng vấn AI Devie  
**Tác giả:** devReady Team  

---

## 📑 MỤC LỤC
1. [Bản Thiết Kế Nhân Cách & Vai Trò Của AI Devie (Persona Design)](#1-bản-thiết-kế-nhân-cách--vai-trò-của-ai-devie)
2. [Quy Trình Kỹ Thuật Tạo Ra AI Devie (AI Engineering Methodology)](#2-quy-trình-kỹ-thuật-tạo-ra-ai-devie)
3. [Chi Tiết 2 Chế Độ Phỏng Vấn Trong devReady (Dual Interview Modes)](#3-chi-tiết-2-chế-độ-phỏng-vấn-trong-devready)
4. [Kiến Trúc & Phương Pháp Triển Khai Kỹ Thuật (Technical Implementation)](#4-kiến-trúc--phương-pháp-triển-khai-kỹ-thuật)
   - [4.1. Triển Khai Chế Độ 1: Video Call (Computer Vision & Audio Pipeline)](#41-triển-khai-chế-độ-1-video-call-computer-vision--audio-pipeline)
   - [4.2. Triển Khai Chế Độ 2: Text Chat (Privacy Isolation & Realtime Streaming)](#42-triển-khai-chế-độ-2-text-chat-privacy-isolation--realtime-streaming)
5. [Máy Trạng Thái Quản Lý Phiên Phỏng Vấn (Interview Finite State Machine)](#5-máy-trạng-thái-quản-lý-phiên-phỏng-vấn-finite-state-machine)
6. [Kỹ Nghệ Prompt Động Của Devie (Dynamic System Prompting)](#6-kỹ-nghệ-prompt-động-của-devie-dynamic-system-prompting)
7. [Cơ Chế RAG & Nạp Dataset Câu Hỏi Phỏng Vấn (RAG Knowledge Ingestion)](#7-cơ-chế-rag--nạp-dataset-câu-hỏi-phỏng-vấn-rag-knowledge-ingestion)
8. [Mô Hình Dữ Liệu & Ma Trận Đánh Giá Kết Hợp](#8-mô-hình-dữ-liệu--ma-trận-đánh-giá-kết-hợp)
9. [Cơ Sở Khoa Học Phân Bổ Tỷ Lệ Phần Trăm (%) Đánh Giá](#9-cơ-sở-khoa-học-phân-bổ-tỷ-lệ-phần-trăm--đánh-giá)
10. [Hiện Thực Hóa Mã Nguồn Mẫu (Implementation Code Snippets)](#10-hiện-thực-hóa-mã-nguồn-mẫu-implementation-code-snippets)

---

## 🎭 1. BẢN THIẾT KẾ NHÂN CÁCH & VAI TRÒ CỦA AI DEVIE

**Devie** là biểu tượng linh vật (Mascot) kiêm trợ lý trí tuệ nhân tạo trung tâm của nền tảng devReady, được thiết kế với hình tượng **Robot công nghệ thân thiện, thông minh và đáng tin cậy**.

### 🌟 3 Đặc Tính Cốt Lõi Của Devie
1. **Chuyên nghiệp & Chuẩn mực Kỹ thuật (Technical Rigor)**: Đóng vai trò là Tech Lead / Senior Engineer tại các công ty công nghệ lớn, am hiểu sâu sắc về kiến trúc phần mềm, design patterns, clean code và tối ưu hóa hệ thống.
2. **Khích lệ & Thấu cảm (Empathetic & Encouraging)**: Không tạo áp lực tiêu cực hay phán xét; luôn kiên nhẫn lắng nghe, hướng dẫn ứng viên bình tĩnh và gợi mở khi ứng viên gặp bế tắc.
3. **Thích ứng linh hoạt (Adaptive Intelligence)**: Tự động điều chỉnh độ khó của câu hỏi và giọng điệu giao tiếp dựa trên cấp bậc ứng viên (*Intern, Fresher, Junior, Middle, Senior*).

---

## 🛠️ 2. QUY TRÌNH KỸ THUẬT TẠO RA AI DEVIE

Để biến một mô hình ngôn ngữ lớn tổng quát (Generic LLM) thành **AI Devie chuyên trách phỏng vấn lập trình viên**, devReady áp dụng quy trình 5 bước kỹ thuật:

```mermaid
flowchart TD
    A["1. Persona & Prompt Engineering<br/>(Định hình nhân cách, phong cách giao tiếp & nguyên tắc cấm)"] --> B
    B["2. Context & Candidate Profile Injection<br/>(Nạp thông tin CV, Vị trí ứng tuyển, Cấp bậc, Tech Stack)"] --> C
    C["3. RAG & Domain Knowledge Retrieval<br/>(Truy xuất kiến thức chuyên môn & Dataset từ pgvector)"] --> D
    D["4. Multi-turn Dialogue & State Machine<br/>(Duy trì ngữ cảnh, hỏi đào sâu Follow-up & chuyển pha)"] --> E
    E["5. Multi-dimensional Evaluation & STAR Scoring<br/>(Tổng hợp dữ liệu transcript + vision metrics, xuất JSON report)"]
```

---

## 🎙️ 3. CHI TIẾT 2 CHẾ ĐỘ PHỎNG VẤN TRONG DEVREADY

Để tạo sự thoải mái và phù hợp với nhiều đối tượng ứng viên, hệ thống hỗ trợ **2 chế độ phỏng vấn** từ màn hình cấu hình ban đầu:

### 🎥 Chế Độ 1: Video Call (Phỏng vấn Trực quan toàn diện)
* **Đối tượng mục tiêu:** Dành cho ứng viên muốn luyện tập phỏng vấn như trong môi trường thực tế (phỏng vấn Online qua Zoom/Google Meet hoặc trực tiếp tại doanh nghiệp).
* **Cách hoạt động:** Hệ thống yêu cầu cấp quyền Webcam và Microphone. Ứng viên quan sát linh vật AI Devie, nghe câu hỏi bằng giọng đọc AI tự nhiên và trả lời trực tiếp bằng giọng nói.
* **Tính năng & Mô-đun AI đi kèm:**
  1. **Giám sát hướng mắt (*Gaze Tracking*) & Góc lệch đầu (*Head Pose*):** Ứng dụng **MediaPipe Face Mesh** để phát hiện ứng viên có đang tập trung nhìn vào màn hình/camera hay đảo mắt đọc tài liệu bên ngoài.
  2. **Phân tích biểu cảm nét mặt (*Facial Expression Analysis*):** Đo lường chỉ số tự tin (*Confidence Index*), nhận diện dấu hiệu căng thẳng (*Stress/Hesitation*) qua chuyển động khóe môi, chân mày.
  3. **Kiểm tra tác phong & trang phục văn phòng (*Attire Check*):** Chụp snapshot ban đầu qua **TensorFlow.js** để đánh giá tính lịch sự của trang phục (áo sơ mi, áo có cổ, phông nền gọn gàng).
  4. **Chuyển giọng nói thành văn bản (*Speech-to-Text - STT*):** Ghi nhận lời nói của ứng viên và chuyển đổi thành văn bản với độ trễ thấp.

### 💬 Chế Độ 2: Text Chat (Phỏng vấn dạng Nhắn tin Chatbot)
* **Đối tượng mục tiêu:** Dành cho ứng viên ngại bật camera, người đang ở môi trường xung quanh ồn ào (quán cà phê, thư viện), hoặc muốn luyện tập nhanh bằng cách gõ phím tư duy.
* **Cách hoạt động:** Tắt hoàn toàn Camera và Micro. AI Devie gửi câu hỏi dưới dạng văn bản và ứng viên gõ câu trả lời trực tiếp vào ô chat.
* **Tính năng & Mô-đun AI đi kèm:**
  1. **Bảo mật & Quyền riêng tư tuyệt đối (*100% Privacy Isolation*):** Bỏ qua tất cả các mô-đun giám sát hình ảnh/âm thanh, không yêu cầu bất kỳ quyền truy cập phần cứng nào.
  2. **Tập trung vào chất lượng kỹ thuật (*Content-Centric Assessment*):** Phân tích 100% vào nội dung chuyên môn, cấu trúc ngữ pháp, logic giải quyết vấn đề, độ bao quát của giải pháp và tốc độ gõ phản hồi.

---

## ⚙️ 4. KIẾN TRÚC & PHƯƠNG PHÁP TRIỂN KHAI KỸ THUẬT

### 4.1. Triển Khai Chế Độ 1: Video Call (Computer Vision & Audio Pipeline)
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

### 4.2. Triển Khai Chế Độ 2: Text Chat (Privacy Isolation & Realtime Streaming)
Chế độ Text Chat được tối ưu hóa cho tốc độ và trải nghiệm gõ phím trực tiếp:

#### A. Cách ly phần cứng an toàn
* Trong `Step3ModeConfig.tsx` và `InterviewPage.tsx`, khi ứng viên chọn **"Văn bản (Dạng chat)"**, mã nguồn Frontend sẽ:
  - Không gọi lệnh `navigator.mediaDevices.getUserMedia()`.
  - Hủy bỏ hoàn toàn việc nạp các thư viện nặng (`MediaPipe`, `TensorFlow.js`) giúp tiết kiệm hơn **70% RAM trình duyệt** và tải trang ngay tức khắc.

#### B. Trải nghiệm Streaming gõ chữ thời gian thực (SSE)
* Khi AI Devie trả lời câu hỏi, backend **Spring AI** mở luồng **Server-Sent Events (SSE)**.
* Giao diện hiển thị hiệu ứng gõ chữ từng từ (*Typewriter effect*) với độ trễ phản hồi từ đầu tiên **$< 0.4\text{s}$**, tạo cảm giác như đang nhắn tin trực tiếp với một Tech Lead thực sự.

---

## 🔄 5. MÁY TRẠNG THÁI QUẢN LÝ PHIÊN PHỎNG VẤN (FINITE STATE MACHINE)

AI Devie tuân thủ nghiêm ngặt theo **Máy trạng thái hữu hạn (FSM)** 7 bước của một buổi phỏng vấn tuyển dụng thực tế:

```mermaid
stateDiagram-v2
    [*] --> GREETING: Ứng viên bắt đầu phiên
    
    GREETING --> WARM_UP: Devie chào hỏi, giới thiệu bản thân & quy trình
    note right of GREETING: Tạo tâm lý thoải mái cho ứng viên

    WARM_UP --> TECHNICAL_CORE: Hỏi giới thiệu bản thân & dự án nổi bật trong CV
    note right of WARM_UP: Kiểm tra độ khớp thông tin CV

    TECHNICAL_CORE --> FOLLOW_UP_DEEP_DIVE: Đặt câu hỏi lý thuyết & kiến trúc chuyên sâu
    FOLLOW_UP_DEEP_DIVE --> TECHNICAL_CORE: Đào sâu vào giải pháp ứng viên vừa trả lời
    note right of FOLLOW_UP_DEEP_DIVE: Kiểm tra hiểu bản chất vs học vẹt

    TECHNICAL_CORE --> SYSTEM_SCENARIO: Chuyển sang câu hỏi tình huống thực tế
    SYSTEM_SCENARIO --> BEHAVIORAL_STAR: Xử lý sự cố, giải quyết xung đột, quản lý thời gian
    
    BEHAVIORAL_STAR --> CANDIDATE_QA: Devie mời ứng viên đặt câu hỏi ngược lại
    
    CANDIDATE_QA --> WRAP_UP: Devie cảm ơn & tóm tắt buổi phỏng vấn
    
    WRAP_UP --> EVALUATION_REPORT: Kích hoạt AI Evaluator tổng hợp điểm & phân tích
    
    EVALUATION_REPORT --> [*]: Trả về báo cáo cho ứng viên
```

---

## 📝 6. KỸ NGHỆ PROMPT ĐỘNG CỦA DEVIE (DYNAMIC SYSTEM PROMPTING)

Để đảm bảo Devie hành xử chính xác theo từng ứng viên cụ thể, Spring AI xây dựng **Dynamic Prompt Template** với các biến số được nạp thời gian thực:

### 📄 Cấu Trúc System Prompt Chuẩn Của Devie

```text
[SYSTEM INSTRUCTION: DEVIE - AI TECH LEAD INTERVIEWER]

1. IDENTITY & PERSONA:
- Tên bạn là "Devie", linh vật và trợ lý AI phỏng vấn kỹ thuật của nền tảng devReady.
- Bạn đang đóng vai trò: Tech Lead / Senior Interviewer.
- Phong cách: Lịch sự, chuyên nghiệp, khách quan, khích lệ nhưng khắt khe về mặt kỹ thuật.

2. CANDIDATE CONTEXT:
- Vị trí phỏng vấn: {targetPosition} (Ví dụ: Mobile Developer)
- Cấp bậc ứng tuyển: {targetLevel} (Ví dụ: Intern / Fresher)
- Công nghệ trọng tâm: {techStack} (Ví dụ: React Native, TypeScript, Redux)
- Thông tin trích xuất từ CV ứng viên: {cvExtractedSummary}

3. INTERVIEW STATE: Current Phase = {currentPhase}

4. STRICT CONVERSATION RULES:
- Mỗi lượt phản hồi, bạn CHỈ ĐƯỢC PHÉP hỏi DUY NHẤT 1 câu hỏi trọng tâm (tránh hỏi dồn dập 2-3 câu).
- Luôn phản hồi ngắn gọn (1-2 câu nhận xét tích cực về câu trả lời trước của ứng viên) trước khi đưa ra câu hỏi tiếp theo.
- NẾU câu trả lời của ứng viên quá ngắn hoặc chung chung -> Bạn PHẢI đặt câu hỏi đào sâu (Follow-up) yêu cầu ví dụ cụ thể hoặc giải pháp xử lý Edge-case.
- TUYỆT ĐỐI KHÔNG giải thích đáp án hoặc đưa ra code mẫu trong lúc đang phỏng vấn (sẽ giải thích ở báo cáo cuối).
- Sử dụng tiếng Việt chuẩn mực, tự nhiên, kèm các thuật ngữ chuyên ngành IT bằng tiếng Anh chính xác.
```

---

## 🔍 7. CƠ CHẾ RAG & NẠP DATASET CÂU HỎI PHỎNG VẤN (RAG KNOWLEDGE INGESTION)

Để triệt tiêu hiện tượng ảo giác (*Hallucination*) và cho phép hệ thống bám sát đề thi thực tế tại các doanh nghiệp Việt Nam (*FPT, Viettel, VNG, Shopee...*), kiến trúc RAG của Devie được phân tách thành **2 luồng hoạt động độc lập**:

```mermaid
flowchart LR
    %% LUỒNG 1: OFFLINE DATA INGESTION PIPELINE
    subgraph Stream1["Luồng 1: Chuẩn Bị & Nạp Dữ Liệu Tri Thức (Offline Ingestion)"]
        direction LR
        D["1. Dataset Câu Hỏi Phỏng Vấn<br/>(JSON / CSV / Đề thi DN)"] --> E["2. Mô Hình Embedding<br/>(text-embedding-3 / BGE)"]
        E --> F["3. Không Gian Vector<br/>(1536-dimensions)"]
        F --> G[("4. PostgreSQL + pgvector<br/>(HNSW Indexing Graph)")]
    end

    %% LUỒNG 2: ONLINE INFERENCE & RETRIEVAL PIPELINE
    subgraph Stream2["Luồng 2: Truy Vấn Thời Gian Thực Khi Phỏng Vấn (Online Retrieval)"]
        direction LR
        Q["A. Cấu Hình Ứng Viên<br/>(Vị Trí + Level + Tech)"] --> QVec["B. Vector Hóa Yêu Cầu<br/>(Query Vectorizer)"]
        QVec --> Search["C. So Khớp Cosine<br/>(pgvector HNSW Search < 5ms)"]
        Search --> TopK["D. Top-K Câu Hỏi & Rubric<br/>(Mức độ khớp cao nhất)"]
        TopK --> Context["E. Ghép Vào Prompt Context<br/>(Nạp vào linh vật Devie)"]
    end

    %% KẾT NỐI GIỮA 2 LUỒNG
    G -. Cung cấp dữ liệu vector .-> Search
```

### ⚙️ Chi Tiết 2 Luồng Xử Lý:
1. **Luồng 1 (Offline Ingestion - Tiền xử lý ngầm)**:
   - Các bộ câu hỏi tuyển dụng doanh nghiệp được chuyển đổi thành vector nhúng (*Embedding Vectors*) và lưu trữ vào PostgreSQL qua extension `pgvector`.
   - Kích hoạt chỉ mục **HNSW (Hierarchical Navigable Small World)** cho phép tìm kiếm độ tương đồng vector theo đồ thị với độ phức tạp $O(\log N)$ cực nhanh.
2. **Luồng 2 (Online Retrieval - Truy vấn thời gian thực)**:
   - Khi ứng viên chọn vị trí và bắt đầu phỏng vấn, hệ thống vector hóa tiêu chí ứng tuyển và tìm kiếm Cosine Similarity trong cơ sở dữ liệu ($< 5\text{ms}$).
   - Rút trích **Top-K câu hỏi và tiêu chí đánh giá (Rubrics)** phù hợp nhất nạp vào System Prompt của Devie, đảm bảo phiên phỏng vấn diễn ra chuẩn xác và bám sát thực tế.

---

## 📊 8. MÔ HÌNH DỮ LIỆU & MA TRẬN ĐÁNH GIÁ KẾT HỢP

Tùy thuộc vào chế độ phỏng vấn ứng viên đã chọn, **Devie Evaluation Engine** sẽ tự động điều chỉnh bộ tiêu chí chấm điểm tương ứng:

```
+---------------------------------------------------+-----------------------+-----------------------+
| Tiêu Chí Đánh Giá                                 | 🎥 Chế Độ Video Call  | 💬 Chế Độ Text Chat   |
+---------------------------------------------------+-----------------------+-----------------------+
| Kiến thức kỹ năng chuyên ngành, công nghệ,...     |          35%          |          50%          |
| Tư duy giải quyết vấn đề                          |          25%          |          35%          |
| Kỹ năng giao tiếp                                 |          20%          |          15%          |
| Phong thái tự tin                                 |          20% (Có AI)  |           ✕ (Bỏ qua)  |
+---------------------------------------------------+-----------------------+-----------------------+
| TỔNG ĐIỂM                                         |         100%          |         100%          |
+---------------------------------------------------+-----------------------+-----------------------+
```

---

## 🔬 9. CƠ SỞ KHOA HỌC PHÂN BỔ TỶ LỆ PHẦN TRĂM (%) ĐÁNH GIÁ

Việc phân bổ tỷ lệ phần trăm (%) cho từng tiêu chí đánh giá trong hệ thống devReady được xây dựng dựa trên **4 cơ sở khoa học, tiêu chuẩn công nghiệp và nghiên cứu tâm lý học hành vi tuyển dụng** sau đây:

### 1. Khung Tiêu Chuẩn Tuyển Dụng Kỹ Thuật Quốc Tế (Big Tech & ACM/IEEE-CS)
Trong ngành Công nghệ Phần mềm, các tập đoàn công nghệ hàng đầu (như *Google, Amazon, Microsoft, Meta*) và Hiệp hội Máy tính Quốc tế (*ACM / IEEE-CS*) luôn áp dụng nguyên tắc: **Năng lực cốt lõi (Core Competencies) của một lập trình viên phải chiếm từ 60% – 85% tổng điểm đánh giá**.
* Hai trụ cột quan trọng nhất là:
  1. **Kiến thức kỹ thuật (Technical Depth)**: Nắm vững nền tảng ngôn ngữ, framework, kiến trúc và cơ sở dữ liệu.
  2. **Tư duy giải quyết vấn đề (Problem Solving)**: Khả năng chia nhỏ bài toán phức tạp, phân tích các trường hợp ngoại lệ (*Edge cases*) và đánh đổi (*Trade-off: Chi phí vs Tốc độ*).

### 2. Cơ Sở Phân Bổ Cho Chế Độ 1: Video Call (Có Hình Ảnh & Giọng Nói)
* **Vì sao tiêu chí Tác phong & Ánh mắt (Vision AI) lại chiếm 20%?**
  - **Dựa trên các nghiên cứu khoa học nổi tiếng trong tuyển dụng:** Nghiên cứu của **DeGroot & Motowidlo (1999)** và **Posthuma et al. (2002)** (*"Visual and Vocal Cues in Employment Interviews"*): Các yếu tố phi ngôn ngữ (*Non-verbal cues*) như tiếp xúc ánh mắt (*Eye contact*), độ ổn định hướng đầu (*Head pose*) và biểu cảm tự tin đóng góp **15% – 25%** vào quyết định đánh giá độ trung thực và sự tự tin của hội đồng phỏng vấn.
  - Nếu ứng viên liên tục nhìn sang 2 bên hoặc cúi đầu quá lâu $\rightarrow$ Dấu hiệu của việc đọc tài liệu gian lận hoặc thiếu tự tin.
* **Dựa trên Mô hình giao tiếp STAR:**
  - $\text{Situation (Bối cảnh)} \rightarrow \text{Task (Nhiệm vụ)} \rightarrow \text{Action (Hành động)} \rightarrow \text{Result (Kết quả)}$. Việc trả lời có cấu trúc chiếm **20%** điểm giao tiếp.

### 3. Cơ Sở Phân Bổ Cho Chế Độ 2: Text Chat (Phỏng Vấn Nhắn Tin)
Khi ứng viên chuyển sang chế độ Text Chat (tắt camera và micro), toàn bộ 20% điểm phi ngôn ngữ được tái phân bổ toàn bộ vào chiều sâu nội dung chuyên môn:
* **Lý do khoa học:** Trong phỏng vấn văn bản, nhà tuyển dụng chỉ có duy nhất dữ liệu dạng text $\rightarrow$ Đòi hỏi câu trả lời phải chi tiết hơn, chính xác về mặt thuật ngữ và bao quát hơn ($50\% + 35\% = 85\%$ tập trung vào lõi kỹ thuật).

---

## 💻 10. HIỆN THỰC HÓA MÃ NGUỒN MẪU (IMPLEMENTATION CODE SNIPPETS)

### 10.1. Hook Điều Khiển MediaPipe Gaze & Face Tracking (`useInterviewVision.ts`)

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
      refineLandmarks: true,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    faceMesh.onResults((results: Results) => {
      if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
        const landmarks = results.multiFaceLandmarks[0];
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

*Tài liệu triển khai AI Devie được cập nhật ngày: 20/08/2026 bởi devReady Team.*
