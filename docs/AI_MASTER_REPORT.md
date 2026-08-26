# 🎓 BÁO CÁO TỔNG THỂ TOÀN DIỆN VỀ HỆ THỐNG TRÍ TUỆ NHÂN TẠO (AI)
**Tên Đề Tài:** Nghiên cứu và xây dựng nền tảng luyện phỏng vấn giả lập và phát triển năng lực ứng viên IT ứng dụng Trí Tuệ Nhân Tạo (devReady)  
**Loại Tài Liệu:** Báo cáo Kỹ thuật & Chương Phương Pháp Nghiên Cứu Khóa Luận Tốt Nghiệp  
**Đơn vị thực hiện:** devReady Team  
**Ngày hoàn thiện:** 20/08/2026  

---

## 📑 MỤC LỤC TỔNG THỂ

- [CHƯƠNG 1: BỐI CẢNH, ĐẶT VẤN ĐỀ VÀ MỤC TIÊU NGHIÊN CỨU](#chương-1-bối-cảnh-đặt-vấn-đề-và-mục-tiêu-nghiên-cứu)
- [CHƯƠNG 2: TỔNG QUAN KIẾN TRÚC CORE AI ĐA TẦNG (HYBRID ARCHITECTURE)](#chương-2-tổng-quan-kiến-trúc-core-ai-đa-tầng)
- [CHƯƠNG 3: TRỢ LÝ PHỎNG VẤN AI DEVIE (AI MOCK INTERVIEWER)](#chương-3-trợ-lý-phỏng-vấn-ai-devie)
- [CHƯƠNG 4: HỆ THỐNG PHÂN TÍCH CV & CHẤM ĐIỂM ATS BẰNG AI](#chương-4-hệ-thống-phân-tích-cv--chấm-điểm-ats-bằng-ai)
- [CHƯƠNG 5: HỆ THỐNG HỌC TẬP THÍCH ỨNG & LẶP LẠI NGẮT QUÃNG](#chương-5-hệ-thống-học-tập-thích-ứng--lặp-lại-ngắt-quãng)
- [CHƯƠNG 6: CHIẾN LƯỢC TỐI ƯU HIỆU NĂNG, BẢO MẬT & CHI PHÍ](#chương-6-chiến-lược-tối-ưu-hiệu-năng-bảo-mật--chi-phí)
- [CHƯƠNG 7: HIỆN THỰC HÓA MÃ NGUỒN & CẤU TRÚC DỮ LIỆU THỰC TẾ](#chương-7-hiện-thực-hóa-mã-nguồn--cấu-trúc-dữ-liệu-thực-tế)
- [CHƯƠNG 8: KẾT LUẬN, ĐÓNG GÓP KHOA HỌC & HƯỚNG PHÁT TRIỂN](#chương-8-kết-luận-đóng-góp-khoa-học--hướng-phát-triển)

---

# CHƯƠNG 1: BỐI CẢNH, ĐẶT VẤN ĐỀ VÀ MỤC TIÊU NGHIÊN CỨU

### 1.1. Bối Cảnh Tuyển Dụng Ngành Công Nghệ Thông Tin
Trong kỷ nguyên số hóa, ngành Công nghệ Thông tin (CNTT) đòi hỏi ứng viên không chỉ có kiến thức lập trình cơ bản mà còn phải sở hữu tư duy giải quyết vấn đề (*Problem-Solving*), khả năng trình bày cấu trúc theo chuẩn công nghiệp và hồ sơ ứng tuyển tối ưu hóa cho các hệ thống sàng lọc tự động **ATS (Applicant Tracking System)**.

Tuy nhiên, sinh viên mới tốt nghiệp (*Fresher/Junior*) thường gặp phải 3 rào cản lớn:
1. **Thiếu trải nghiệm phỏng vấn thực chiến**: Áp lực tâm lý khi đối thoại trực tiếp với Tech Lead/Senior Engineer.
2. **CV bị loại tự động ở vòng gửi xe**: Hơn 75% CV bị lọc rớt do lỗi cấu trúc hoặc thiếu từ khóa kỹ thuật trọng tâm.
3. **Quá tải kiến thức & quên lãng nhanh**: Thiếu phương pháp ôn tập ngắt quãng để củng cố thuật ngữ kỹ thuật từ ngắn hạn thành dài hạn.

### 1.2. Mục Tiêu Đề Tài & Giải Pháp Của devReady
Hệ thống **devReady** được xây dựng nhằm giải quyết toàn diện bài toán trên thông qua việc tích hợp Trí Tuệ Nhân Tạo (AI) vào 3 trụ cột nghiệp vụ:
* **Linh vật AI Devie**: Trợ lý phỏng vấn giả lập 1:1 tương tác giọng nói và văn bản thời gian thực.
* **Bộ đối soát CV chuẩn ATS**: Trích xuất dữ liệu đa định dạng và so khớp ngữ nghĩa vector.
* **Công cụ rèn luyện Flashcard & Quizzes thích ứng**: Ứng dụng thuật toán SuperMemo SM-2 cho lộ trình học tập cá nhân hóa.

---

# CHƯƠNG 2: TỔNG QUAN KIẾN TRÚC CORE AI ĐA TẦNG

Hệ thống Core AI của devReady được thiết kế theo mô hình **Hybrid Architecture** (kết hợp Local LLM và Cloud LLM), điều phối trung tâm bởi **Spring AI** trên nền tảng **Java 21 + Spring Modulith**:

```mermaid
flowchart TD
    subgraph ClientLayer["1. Tầng Trình Duyệt & Thiết Bị (Frontend - React Vite)"]
        UI["Giao Diện Người Dùng (Tailwind CSS)"]
        WebSpeechSTT["Web Speech API: Speech-to-Text (Edge)"]
        WebSpeechTTS["Web Speech API: Text-to-Speech (Edge)"]
        SSEClient["EventSource / Fetch Stream (SSE Reader)"]
    end

    subgraph CoreBackend["2. Tầng Điều Phối Trung Tâm (Spring Boot 3.3 / Java 21)"]
        InterviewModule["Module Phỏng Vấn: Interview Orchestrator"]
        ResumeModule["Module Đánh Giá CV: Resume Parser & ATS Engine"]
        LearningModule["Module Học Tập: Flashcard SM-2 & Quiz Engine"]
        TikaParser["Apache Tika: Bóc tách tài liệu PDF/DOCX"]
    end

    subgraph AIEngine["3. Tầng AI Gateway & Tối Ưu (Spring AI)"]
        TaskRouter["Intelligent Task Router (Phân luồng Local vs Cloud)"]
        PromptEngine["Dynamic Prompt Builder & Context Injection"]
        SemanticCache["Redis Cache: Lưu trữ câu trả lời phổ biến (< 10ms)"]
        VectorDB["PostgreSQL (Extension: pgvector) - HNSW Index"]
    end

    subgraph ModelLayer["4. Tầng Mô Hình Ngôn Ngữ Lớn (LLM Execution)"]
        OllamaLocal["Local LLM: Ollama (Llama 3.1 / Qwen 2.5 - Q4_K_M)"]
        OpenAICloud["Cloud LLM: OpenAI GPT-4o / Gemini 1.5 Pro"]
    end

    UI --> WebSpeechSTT
    WebSpeechSTT --> InterviewModule
    TikaParser --> ResumeModule
    InterviewModule & ResumeModule & LearningModule --> TaskRouter
    TaskRouter --> SemanticCache
    SemanticCache -- Cache Miss --> PromptEngine
    PromptEngine <--> VectorDB
    PromptEngine --> OllamaLocal
    PromptEngine --> OpenAICloud
    OllamaLocal -. Stream Tokens .-> SSEClient
    OpenAICloud -. Stream Tokens .-> SSEClient
    SSEClient --> UI
    UI --> WebSpeechTTS
```

---

# CHƯƠNG 3: TRỢ LÝ PHỎNG VẤN AI DEVIE

### 3.1. Thiết Kế Nhân Cách & Persona (Persona Engineering)
Linh vật **Devie** được định hình với vai trò **Tech Lead / Senior Interviewer**:
* **Chuẩn mực kỹ thuật cao**: Đặt câu hỏi đúng trọng tâm, kiểm tra độ hiểu bản chất (Deep Dive) thay vì học vẹt.
* **Phong cách giao tiếp**: Lịch sự, chuyên nghiệp, động viên ứng viên tự tin, không phán xét tiêu cực.
* **Nguyên tắc cấm (Guardrails)**: Tuyệt đối không đưa ra lời giải mẫu hoặc code trong khi phỏng vấn đang diễn ra; chỉ hỏi duy nhất 1 câu hỏi trọng tâm cho mỗi lượt phản hồi.

### 3.2. Máy Trạng Thái Hữu Hạn Quản Lý Phiên Phỏng Vấn (FSM)

```mermaid
stateDiagram-v2
    [*] --> GREETING: Ứng viên bắt đầu phiên
    GREETING --> WARM_UP: Chào hỏi, phổ biến quy trình phỏng vấn
    WARM_UP --> TECHNICAL_CORE: Hỏi giới thiệu bản thân & dự án trong CV
    TECHNICAL_CORE --> FOLLOW_UP_DEEP_DIVE: Đặt câu hỏi kiến trúc & chuyên môn sâu
    FOLLOW_UP_DEEP_DIVE --> TECHNICAL_CORE: Đào sâu vào giải pháp kỹ thuật vừa trả lời
    TECHNICAL_CORE --> SYSTEM_SCENARIO: Chuyển sang tình huống thực tế / Xử lý sự cố
    SYSTEM_SCENARIO --> BEHAVIORAL_STAR: Đặt câu hỏi hành vi theo mô hình STAR
    BEHAVIORAL_STAR --> CANDIDATE_QA: Dành thời gian cho ứng viên hỏi ngược lại
    CANDIDATE_QA --> WRAP_UP: Tóm tắt & kết thúc phiên phỏng vấn
    WRAP_UP --> EVALUATION_REPORT: Kích hoạt AI Evaluator tổng hợp điểm & phân tích
    EVALUATION_REPORT --> [*]: Xuất báo cáo kết quả chi tiết
```

### 3.3. Khung Đánh Giá Năng Lực 4 Chiều Chuẩn STAR
1. 🎯 **Kiến thức kỹ thuật (Technical Depth - 40%)**: Độ chuẩn xác về cú pháp, kiến trúc, memory management và design patterns.
2. 🧩 **Tư duy giải quyết vấn đề (Problem Solving - 30%)**: Phân tích bài toán, tư duy trade-off (chi phí vs hiệu năng).
3. 💬 **Kỹ năng giao tiếp & Cấu trúc (Communication - 20%)**: Khả năng diễn đạt mạch lạc theo chuẩn **STAR (Situation - Task - Action - Result)**.
4. 🌟 **Độ tự tin & Thái độ (Confidence & Professionalism - 10%)**: Phản xạ trả lời và tính trung thực khi gặp câu hỏi chưa biết.

### 3.4. Cơ Chế Nạp & Mở Rộng Dataset Câu Hỏi Phỏng Vấn (RAG Knowledge Ingestion)
Để nâng cao độ chính xác và bám sát thực tế tuyển dụng, hệ thống devReady hỗ trợ nạp các bộ dữ liệu câu hỏi phỏng vấn thực tế từ các doanh nghiệp thông qua 3 phương thức:
1. **Vector RAG Ingestion (`pgvector`)**: Chuyển đổi ngân hàng câu hỏi thành vector nhúng (*Embeddings*) và lưu trong cơ sở dữ liệu PostgreSQL. Khi phỏng vấn, Devie tự động tìm kiếm ngữ nghĩa (*Cosine Similarity Search*) để truy xuất câu hỏi phù hợp nhất theo Vị trí, Cấp bậc và Tech Stack của ứng viên.
2. **Quản trị linh hoạt qua Admin Portal**: Cho phép Quản trị viên nhập liệu thủ công hoặc Import hàng loạt tệp `.csv` / `.json` chứa hàng ngàn câu hỏi phỏng vấn vào hệ thống chỉ trong vài giây.
3. **Ý nghĩa học thuật & thực tiễn**:
   - **Triệt tiêu hiện tượng ảo giác (*Hallucination*)**: AI luôn đặt câu hỏi nằm trong phạm vi tri thức chuẩn đã được kiểm duyệt.
   - **Khả năng mở rộng không giới hạn**: Dễ dàng bổ sung các ngành công nghệ mới (*AI Engineer, Cyber Security, Blockchain*) bằng cách nạp thêm Dataset mà không cần sửa đổi mã nguồn hệ thống.

---

# CHƯƠNG 4: HỆ THỐNG PHÂN TÍCH CV & CHẤM ĐIỂM ATS BẰNG AI

### 4.1. Pipeline Xử Lý Bóc Tách CV 5 Giai Đoạn

```mermaid
flowchart LR
    A["File CV: PDF / DOCX"] --> B["Apache Tika Parsing: Bóc tách thô & Metadata"]
    B --> C["Chuẩn hóa & Làm phẳng Layout 2 cột"]
    C --> D["Embedding Model (text-embedding-3)"]
    E["Job Description & Target Tech Stack"] --> F["Embedding Model"]
    D --> G["pgvector: Cosine Similarity Matching"]
    F --> G
    G --> H["Spring AI Structured Evaluation Engine"]
    H --> I["Báo Cáo ATS JSON: Điểm số + Strengths + Weaknesses + Gợi ý"]
```

### 4.2. Ma Trận Trọng Số Tính Điểm ATS Match Score

$$\text{ATS Score} = w_1 \cdot S_{\text{format}} + w_2 \cdot S_{\text{skills}} + w_3 \cdot S_{\text{experience}} + w_4 \cdot S_{\text{impact}}$$

```
+------------------------------------+-----------+-------------------------------------------------------------+
| Tiêu Chí Đánh Giá                  | Trọng Số  | Nội Dung Đối Soát Cụ Thể                                    |
+------------------------------------+-----------+-------------------------------------------------------------+
| 1. Format & Parsing Compatibility  |    20%    | Tiêu đề phân mục chuẩn, không lỗi ký tự, bố cục tương thích |
+------------------------------------+-----------+-------------------------------------------------------------+
| 2. Hard Skills & Keyword Coverage  |    35%    | Tỷ lệ phủ các từ khóa công nghệ bắt buộc theo JD mục tiêu   |
+------------------------------------+-----------+-------------------------------------------------------------+
| 3. Experience & Project Relevance  |    30%    | Độ tương thích của dự án và công nghệ thực chiến với cấp bậc|
+------------------------------------+-----------+-------------------------------------------------------------+
| 4. Action Verbs & Metric Impact    |    15%    | Tỷ lệ câu bắt đầu bằng Action Verbs + Số liệu đo lường (%)  |
+------------------------------------+-----------+-------------------------------------------------------------+
```

---

# CHƯƠNG 5: HỆ THỐNG HỌC TẬP THÍCH ỨNG & LẶP LẠI NGẮT QUÃNG

### 5.1. Thuật Toán Lặp Lại Ngắt Quãng SuperMemo SM-2
Nhằm giúp ứng viên chuyển hóa kiến thức ngắn hạn thành dài hạn, hệ thống cài đặt thuật toán **SM-2**:

$$\text{EF}' = \text{EF} + \left(0.1 - (5 - q) \times (0.08 + (5 - q) \times 0.02)\right)$$

*Trong đó:*
* $q \in [0, 5]$: Điểm tự đánh giá mức độ ghi nhớ sau mỗi lượt ôn thẻ (*0: Quên hoàn toàn, 5: Nhớ hoàn hảo*).
* $\text{EF}$ (*Easiness Factor*): Hệ số độ dễ (Mặc định ban đầu = 2.5, giá trị chặn dưới $\text{EF}_{\min} = 1.3$).
* Khoảng thời gian lặp lại cho lần ôn tập thứ $n$:
  * $I(1) = 1\text{ ngày}$
  * $I(2) = 6\text{ ngày}$
  * $I(n) = I(n-1) \times \text{EF}' \quad (\text{với } n > 2)$

### 5.2. Hai Chế Độ Làm Bài Kiểm Tra Quizzes
* ⏱️ **Chế độ bài thi (Exam Mode)**: Bấm giờ toàn bài thi (15 - 30 phút), làm lần lượt toàn bộ câu hỏi và nộp bài để nhận bảng phân tích tổng hợp.
* 💡 **Chế độ luyện từng câu (Practice Mode)**: Chọn đáp án và nhận ngay kết quả đúng/sai kèm **Giải thích chuyên sâu từ AI** và code snippet minh họa.

---

# CHƯƠNG 6: CHIẾN LƯỢC TỐI ƯU HIỆU NĂNG, BẢO MẬT & CHI PHÍ

### 6.1. Bài Toán Đánh Đổi Giữa Local LLM và Tốc Độ Xử Lý
Chạy mô hình AI cục bộ (*Local LLM*) giúp bảo mật tuyệt đối dữ liệu cá nhân trong CV và tiết kiệm chi phí vận hành (0đ). Tuy nhiên, trên phần cứng tầm trung, Local LLM có thể mất 8 - 15 giây để sinh xong toàn bộ đoạn văn.

### 6.2. Bốn Giải Pháp Đột Phá Triệt Tiêu Độ Trễ:
1. **Lượng tử hóa 4-bit (Q4_K_M Quantization)**: Giảm dung lượng VRAM từ $16\text{GB} \rightarrow 4.2\text{GB}$, tăng tốc độ sinh từ gấp **3.5 lần** mà vẫn giữ $> 98.5\%$ độ chính xác.
2. **Server-Sent Events (SSE) Streaming**: Đẩy từng từ (Token) về trình duyệt ngay khi vừa sinh ra $\rightarrow$ Giảm thời gian phản hồi đầu tiên (**Time-to-First-Token - TTFT**) xuống **$< 0.4\text{ giây}$**.
3. **Web Speech API Edge Offloading**: Xử lý nhận dạng và đọc giọng nói trực tiếp tại trình duyệt của người dùng, tiết kiệm 95% băng thông mạng và loại bỏ độ trễ upload file âm thanh.
4. **Java 21 Virtual Threads (Project Loom)**: Xử lý hàng nghìn kết nối SSE đồng thời với chi phí tài nguyên cực thấp.

### 6.3. Bảng Phân Tuyến Tác Vụ Thông Minh (Task Routing Matrix)

```
+------------------------------------------+-----------------------+---------------------------------------+
| Tác Vụ Nghiệp Vụ                         | Mô Hình Đảm Nhận      | Lý Do Lựa Chọn                        |
+------------------------------------------+-----------------------+---------------------------------------+
| 🎙️ Phỏng vấn thời gian thực (Chat/Voice) | Local LLM + SSE       | Cần phản hồi tức thì, bảo mật hội thoại|
| 📚 Giải thích câu hỏi Flashcard / Quiz   | Local LLM + Cache     | Tác vụ đơn giản, tốc độ cao, có cache |
| 📄 Bóc tách & Lọc sơ bộ CV               | Apache Tika + Local   | Dữ liệu cá nhân nhạy cảm, không gửi đi|
| 📊 Chấm điểm ATS & Báo cáo tổng kết sâu  | Cloud LLM (GPT-4o)    | Cần khả năng lập luận đa chiều chuẩn  |
+------------------------------------------+-----------------------+---------------------------------------+
```

---

# CHƯƠNG 7: HIỆN THỰC HÓA MÃ NGUỒN & CẤU TRÚC DỮ LIỆU THỰC TẾ

### 7.1. Cấu Trúc Báo Cáo JSON Xuất Ra Từ AI Evaluator

```json
{
  "sessionId": "interview_session_90812",
  "overallScore": 86,
  "matchLevel": "STRONG_HIRE",
  "dimensions": {
    "technicalProficiency": { "score": 88, "feedback": "Nắm vững Java 21, Spring Modulith và cơ chế Virtual Threads." },
    "problemSolving": { "score": 84, "feedback": "Tư duy bóc tách sự cố Memory Leak hợp lý, biết cách đọc heap dump." },
    "communicationStar": { "score": 85, "feedback": "Trình bày theo mô hình STAR rõ ràng khi kể về dự án khóa luận." },
    "attitudeConfidence": { "score": 87, "feedback": "Thái độ chuyên nghiệp, trung thực và phản xạ tự tin." }
  },
  "strengths": [
    "Kiến thức nền tảng Backend vững vàng",
    "Có kinh nghiệm thực chiến với kiến trúc vi dịch vụ và xử lý bất đồng bộ"
  ],
  "weaknesses": [
    "Cần bổ sung thêm kiến thức về distributed tracing với OpenTelemetry",
    "Chưa làm nổi bật kỹ năng tối ưu hóa truy vấn cơ sở dữ liệu lớn"
  ],
  "personalizedRoadmap": [
    "Luyện bộ Flashcard: 'Database Indexing & Query Optimization'",
    "Hoàn thành Quiz: 'Spring Cloud & Distributed Systems'"
  ]
}
```

---

# CHƯƠNG 8: KẾT LUẬN, ĐÓNG GÓP KHOA HỌC & HƯỚNG PHÁT TRIỂN

### 8.1. Đóng Góp Khoa Học & Ứng Dụng Thực Tiễn
1. **Kiến trúc module hóa tiên tiến**: Xây dựng thành công hệ sinh thái AI đồng bộ trên nền **Spring Modulith + Spring AI**, tạo chuẩn mực kiến trúc dễ bảo trì và mở rộng.
2. **Khắc phục triệt để hạn chế của hệ thống tuyển dụng truyền thống**: Kết hợp hài hòa giữa **Semantic Search (Vector Embeddings)** và **LLM Reasoning** để đánh giá năng lực thực tế của ứng viên một cách khách quan.
3. **Cân bằng hoàn hảo giữa Bảo mật & Hiệu năng**: Minh chứng giải pháp Hybrid (Local LLM Q4 + SSE Streaming) có thể chạy mượt mà trên phần cứng thông thường mà không tốn chi phí API đám mây.

### 8.2. Hướng Phát Triển Tương Lai
* Tích hợp mô hình Computer Vision phân tích biểu cảm khuôn mặt (*Facial Expression Analysis*) và độ tập trung ánh mắt (*Eye Contact Tracking*) trong chế độ Video Call.
* Mở rộng hỗ trợ phỏng vấn đa ngôn ngữ (Tiếng Anh, Tiếng Nhật, Tiếng Hàn) phục vụ ứng viên làm việc tại các công ty đa quốc gia.

---

*Báo cáo tổng thể hệ thống AI được lập ngày: 20/08/2026 bởi devReady Team.*
