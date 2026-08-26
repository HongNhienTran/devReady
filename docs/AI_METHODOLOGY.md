# 🧠 BÁO CÁO PHƯƠNG PHÁP & KIẾN TRÚC TRÍ TUỆ NHÂN TẠO (AI)
**Dự án:** devReady - Nền Tảng Luyện Phỏng Vấn & Phát Triển Năng Lực Lập Trình Viên Toàn Diện  
**Đề tài:** Khóa luận tốt nghiệp ngành Công nghệ Thông tin  
**Nhóm tác giả:** devReady Team  

---

## 📑 MỤC LỤC
1. [Tổng Quan Kiến Trúc AI (AI System Architecture)](#1-tổng-quan-kiến-trúc-ai)
2. [Trụ Cột 1: Trợ Lý Phỏng Vấn Giả Lập AI (AI Mock Interviewer - Devie)](#2-trụ-cột-1-trợ-lý-phỏng-vấn-giả-lập-ai)
3. [Trụ Cột 2: Phân Tích CV & Chấm Điểm Tương Thích ATS (AI Resume & ATS Engine)](#3-trụ-cột-2-phân-tích-cv--chấm-điểm-tương-thích-ats)
4. [Trụ Cột 3: Học Tập Thích Ứng & Lặp Lại Ngắt Quãng (Spaced Repetition & Adaptive Quizzes)](#4-trụ-cột-3-học-tập-thích-ứng--lặp-lại-ngắt-quãng)
5. [So Khớp Thuật Toán & Công Thức Tính Toán](#5-so-khớp-thuật-toán--công-thức-tính-toán)
6. [Bảng Đánh Giá & So Sánh Giải Pháp Kỹ Thuật](#6-bảng-đánh-giá--so-sánh-giải-pháp-kỹ-thuật)

---

## 🏛️ 1. TỔNG QUAN KIẾN TRÚC AI

devReady áp dụng mô hình **Hybrid AI Architecture** kết hợp giữa năng lực xử lý cục bộ (*Local Inference*) và các mô hình ngôn ngữ lớn điện toán đám mây (*Cloud LLMs*), được điều phối trung tâm bởi **Spring AI (Java 21)**.

### 📐 Sơ Đồ Khối Kiến Trúc AI

```mermaid
flowchart TD
    subgraph Client["Lớp Giao Diện & Thiết Bị (Frontend - React Vite)"]
        UI[Giao diện ứng viên]
        SpeechIn[Web Speech API: Speech-to-Text]
        SpeechOut[Web Speech API: Text-to-Speech]
        SSE[Server-Sent Events: SSE Client]
    end

    subgraph BackendCore["Lớp Xử Lý Trung Tâm (Spring Modulith - Java 21)"]
        InterviewModule[Module Phỏng Vấn: Interview Service]
        ResumeModule[Module Đánh Giá CV: Resume Service]
        LearningModule[Module Flashcard & Quiz: Learning Service]
        DocParser[Apache Tika: Bóc tách PDF / DOCX]
    end

    subgraph AIEngine["Tầng Điều Phối AI (Spring AI Framework)"]
        PromptEngine[Prompt Builder & Context Injection]
        VectorStore[pgvector: PostgreSQL Vector Database]
        ModelSelector[LLM Client & Model Gateway]
    end

    subgraph LLMProviders["Mô Hình Ngôn Ngữ Lớn (LLM Providers)"]
        OllamaLocal["Local LLM: Ollama (Llama 3 / Qwen 2.5 / Mistral)"]
        OpenAICloud["Cloud LLM: OpenAI GPT-4o / Gemini 1.5"]
    end

    UI --> SpeechIn
    SpeechIn --> InterviewModule
    DocParser --> ResumeModule
    InterviewModule & ResumeModule & LearningModule --> PromptEngine
    PromptEngine --> VectorStore
    PromptEngine --> ModelSelector
    ModelSelector --> OllamaLocal
    ModelSelector --> OpenAICloud
    ModelSelector -. Stream Tokens .-> SSE
    SSE --> UI
    UI --> SpeechOut
```

---

## 🎙️ 2. TRỤ CỘT 1: TRỢ LÝ PHỎNG VẤN GIẢ LẬP AI (AI MOCK INTERVIEWER - DEVIE)

### 2.1. Mục Tiêu
Mô phỏng chân thực một buổi phỏng vấn kỹ thuật 1:1 với linh vật trợ lý ảo **Devie** (đóng vai trò Tech Lead / Senior Engineer), hỗ trợ 2 chế độ: **Văn bản (Chat Realtime)** và **Video Call (Voice Interactive)**.

### 2.2. Quy Trình Hoạt Động (Pipeline)

```mermaid
sequenceDiagram
    autonumber
    actor Candidate as Ứng viên (Candidate)
    participant FE as Frontend UI (React)
    participant BE as Interview Engine (Spring AI)
    participant Vector as pgvector Database
    participant LLM as LLM Model (Ollama / OpenAI)

    Candidate->>FE: Chọn Vị trí, Cấp bậc, Tech Stack & Nộp CV
    FE->>BE: Khởi tạo phiên phỏng vấn (POST /api/v1/interviews/start)
    BE->>Vector: Truy xuất Ngân hàng câu hỏi & Tiêu chuẩn đánh giá
    Vector-->>BE: Domain Knowledge Context
    BE->>LLM: Sinh System Prompt định hình Persona phỏng vấn
    LLM-->>FE: Chào hỏi & Đưa ra câu hỏi khởi động (SSE Stream)

    loop Vòng Lặp Phỏng Vấn (Multi-turn Loop)
        Candidate->>FE: Trả lời (Voice / Text)
        FE->>BE: Gửi nội dung câu trả lời (POST /api/v1/interviews/chat)
        BE->>LLM: Phân tích câu trả lời & Sinh câu hỏi đào sâu (Follow-up)
        LLM-->>FE: Phản hồi tức thì dạng Streaming Tokens
    end

    Candidate->>FE: Kết thúc buổi phỏng vấn
    FE->>BE: Yêu cầu tổng kết & Đánh giá (POST /api/v1/interviews/evaluate)
    BE->>LLM: Chấm điểm 4 tiêu chí theo khung chuẩn STAR
    LLM-->>BE: JSON Report (Điểm số, Phân tích mạnh/yếu, Lộ trình khắc phục)
    BE-->>FE: Hiển thị Báo cáo Phỏng vấn Toàn diện
```

### 2.3. Cấu Trúc Đánh Giá Phỏng Vấn
* 🎯 **Kiến thức kỹ thuật (Technical Proficiency)**: Đánh giá độ chính xác của các khái niệm, cú pháp và kiến trúc.
* 🧩 **Tư duy giải quyết vấn đề (Problem Solving)**: Cách tiếp cận bài toán từ tổng quan đến chi tiết, phân tích Trade-off.
* 💬 **Kỹ năng giao tiếp & Cấu trúc (Communication - STAR Method)**:
  - **S**ituation (Bối cảnh dự án)
  - **T**ask (Nhiệm vụ cần giải quyết)
  - **A**ction (Hành động & Giải pháp kỹ thuật)
  - **R**esult (Kết quả định lượng đạt được)
* 🌟 **Độ tự tin & Thái độ (Confidence & Attitude)**: Phản xạ trả lời và tính trung thực trong chuyên môn.

---

## 📄 3. TRỤ CỘT 2: PHÂN TÍCH CV & CHẤM ĐIỂM TƯƠNG THÍCH ATS

### 3.1. Mục Tiêu
Giúp ứng viên phát hiện các lỗ hổng trong CV trước khi nộp hồ sơ vào doanh nghiệp, mô phỏng cơ chế quét của hệ thống lọc hồ sơ tự động **ATS (Applicant Tracking System)**.

### 3.2. Luồng Xử Lý Dữ Liệu CV

```mermaid
flowchart LR
    A[File CV PDF / DOCX] --> B[Apache Tika Extraction]
    B --> C[Văn bản thô đã làm sạch: Clean Text]
    C --> D[Embedding Model: text-embedding-3 / BGE]
    E[Job Description & Tech Requirements] --> F[Embedding Model]
    D --> G[Cosine Similarity Matching]
    F --> G
    G --> H[LLM Structured Evaluation]
    H --> I[Báo Cáo ATS: Điểm số + Điểm mạnh + Điểm yếu + Gợi ý tối ưu]
```

### 3.3. Các Tiêu Chí Kiểm Tra ATS
1. **ATS Formatting & Structure**: Kiểm tra tiêu đề phân mục chuẩn (*Summary, Skills, Experience, Education*), loại bỏ định dạng phức tạp dễ gây lỗi bộ lọc (bảng lồng nhau, đồ họa không đọc được).
2. **Keyword Density & Hard Skills**: Đối soát tỷ lệ xuất hiện các từ khóa công nghệ bắt buộc theo vị trí mục tiêu.
3. **Action Verbs & Impact Metrics**: Nhận diện các động từ hành động mạnh (*Architected, Implemented, Optimized*) và số liệu đo lường cụ thể (*tăng 30% hiệu năng, giảm 50% thời gian tải*).

---

## 📚 4. TRỤ CỘT 3: HỌC TẬP THÍCH ỨNG & LẶP LẠI NGẮT QUÃNG

### 4.1. Thuật Toán Lặp Lại Ngắt Quãng (SuperMemo SM-2 Algorithm)
devReady ứng dụng thuật toán **SM-2** để tối ưu hóa thời gian ghi nhớ kiến thức kỹ thuật:

$$\text{EF}' = \text{EF} + \left(0.1 - (5 - q) \times (0.08 + (5 - q) \times 0.02)\right)$$

*Trong đó:*
* $q \in [0, 5]$: Điểm đánh giá mức độ nhớ của ứng viên sau khi lật thẻ flashcard.
* $\text{EF}$ (*Easiness Factor*): Hệ số độ dễ của khái niệm (mặc định ban đầu = 2.5, giá trị tối thiểu = 1.3).
* Khoảng cách ngày ôn tập tiếp theo:
  * Lần 1: $I(1) = 1\text{ ngày}$
  * Lần 2: $I(2) = 6\text{ ngày}$
  * Lần $n > 2$: $I(n) = I(n-1) \times \text{EF}'$

### 4.2. Hai Chế Độ Làm Bài Quizzes
1. ⏱️ **Chế độ bài thi (Exam Mode)**: Bấm giờ tính thời gian toàn bộ đề thi (15 - 30 phút), chỉ nộp bài và nhận điểm số/xếp loại sau khi hoàn thành.
2. 💡 **Chế độ luyện từng câu (Practice Mode)**: Sau khi chọn đáp án, hệ thống tức thời hiển thị đúng/sai kèm **Giải thích chuyên sâu từ AI** và đoạn code dẫn chứng.

---

## 📐 5. SO KHỚP THUẬT TOÁN & CÔNG THỨC TÍNH TOÁN

| Hạng Mục | Thuật Toán / Kỹ Thuật | Vai Trò & Công Thức |
| :--- | :--- | :--- |
| **So khớp ngữ nghĩa CV** | **Cosine Similarity trên Vector Embeddings** | $\text{Similarity}(u, v) = \frac{u \cdot v}{\|u\| \|v\|}$ |
| **Ghi nhớ kiến thức** | **Spaced Repetition SM-2** | Tự động tăng/giảm chu kỳ ôn tập dựa trên độ phản xạ của người dùng |
| **Tạo luồng phản hồi** | **Server-Sent Events (SSE)** | Giảm độ trễ giao tiếp thời gian thực, stream từng token |
| **Trích xuất dữ liệu** | **Structured Output (JSON Schema Enforcing)** | Ép kiểu đầu ra của LLM luôn tuân thủ đúng định dạng DTO của Backend |

---

## 📊 6. BẢNG ĐÁNH GIÁ & SO SÁNH GIẢI PHÁP KỸ THUẬT

```
+--------------------------+-------------------------------+-------------------------------+
| Tiêu Chí Đánh Giá        | Giải Pháp Thông Thường        | Giải Pháp Của devReady        |
+--------------------------+-------------------------------+-------------------------------+
| Cơ chế sinh câu hỏi      | Ngân hàng câu hỏi tĩnh        | Dynamic Follow-up theo câu trả|
|                          | theo kịch bản cố định         | lời thực tế của ứng viên      |
+--------------------------+-------------------------------+-------------------------------+
| Chấm điểm CV             | So khớp chuỗi từ khóa cứng    | So khớp ngữ nghĩa (Embedding) |
|                          | (Exact keyword match)         | kết hợp phân tích năng lực AI |
+--------------------------+-------------------------------+-------------------------------+
| Bảo mật & Chi phí        | Phụ thuộc hoàn toàn vào API   | Hybrid: Hỗ trợ cả Local LLM   |
|                          | đám mây tốn kém               | (Ollama) & Cloud LLM linh hoạt|
+--------------------------+-------------------------------+-------------------------------+
| Kiến trúc tích hợp       | Backend rời rạc, khó mở rộng  | Spring Modulith + Spring AI   |
|                          |                               | chuẩn module doanh nghiệp     |
+--------------------------+-------------------------------+-------------------------------+
```

---

*Tài liệu được cập nhật ngày: 20/08/2026 bởi devReady Team.*
