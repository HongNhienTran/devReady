# Sơ Đồ Kiến Trúc Hệ Thống (System Architecture Diagram) - devReady Platform

Tài liệu này mô tả chi tiết kiến trúc tổng thể, mô hình phân lớp và luồng tương tác của nền tảng **devReady** theo mô hình **C4 Model (Context, Container, Component)** và nguyên lý **Spring Modulith Modular Monolith**.

---

## 1. Sơ Đồ Kiến Trúc Tổng Thể Hệ Thống (System Context & Container)

```mermaid
flowchart TB
    %% Users
    subgraph Users ["👤 Người Dùng Hệ Thống"]
        Candidate["👨‍💻 Ứng viên IT (Candidate)\n• Luyện phỏng vấn AI Devie\n• Phân tích điểm CV ATS\n• Rèn luyện Flashcard & Quiz"]
        Admin["👨‍💼 Quản trị viên (Admin)\n• Quản lý tài khoản & đề thi\n• Cấu hình hệ thống & thống kê"]
    end

    %% Frontend Layer
    subgraph FrontendApp ["🌐 Tầng Frontend (Single Page Application)"]
        SPA["⚛️ React 18 + Vite + TypeScript\n• Tailwind CSS Design System (Light/Dark)\n• Zustand State Management\n• Axios Interceptors + JWT Token Handling\n• Lucide Icons & Responsive Layout"]
    end

    %% Backend Layer
    subgraph BackendApp ["⚙️ Tầng Backend (Spring Boot 3.3 Modular Monolith)"]
        Gateway["🛡️ Spring Security & API Gateway Filter\n• JWT Filter & Token Blacklist Check\n• Bucket4j Rate Limiter\n• Global Exception Handler"]
        
        subgraph ModulithCore ["🧩 9 Phân Hệ Spring Modulith"]
            M_Auth["🔐 Module Auth\n(JWT, OAuth2 Google, OTP)"]
            M_Candidate["👤 Module Candidate\n(Profile, Career & Goal)"]
            M_Resume["📄 Module Resume\n(Tika Parser, ATS Scoring)"]
            M_Interview["🎙️ Module Interview\n(Mock Interview, Audio/Video)"]
            M_Learning["🧠 Module Learning\n(Flashcards, Quizzes, Streaks)"]
            M_AI["🤖 Module AI\n(Spring AI Gateway, Prompt Eng)"]
            M_Notify["📧 Module Notification\n(SMTP Email Service)"]
            M_Admin["📊 Module Admin\n(User Mgmt, Statistics)"]
            M_Common["📦 Module Common\n(BaseEntity, Security, Configs)"]
        end

        EventBus["⚡ Spring ApplicationEventPublisher\n(Domain Events / Asynchronous Listeners)"]
    end

    %% External & Storage Infrastructure
    subgraph StorageLayer ["🗄️ Tầng Hạ Tầng & Lưu Trữ Dữ Liệu"]
        Postgres[("🐘 PostgreSQL 16\n26 Bảng Quan Hệ Thực Thể\n(User, CV, Quiz, Session, History)")]
        Redis[("⚡ Redis 7\n• Token Blacklist & Refresh Token\n• Rate Limiting State\n• Session & Streak Cache")]
        MinIO[("🪣 MinIO Object Storage\n• CV Documents (PDF/DOCX)\n• Audio & Video Recordings")]
        Ollama[("🦙 Ollama Local LLM\n(Llama 3 / Qwen 2.5 / DeepSeek)\n• Sinh câu hỏi phỏng vấn theo ngữ cảnh\n• Chấm điểm ATS & Nhận xét chi tiết")]
        SMTP[("✉️ SMTP Mail Server\n(Gửi mã OTP 6 số, Khôi phục mật khẩu)")]
    end

    %% Connections
    Candidate -->|HTTPS / REST API| SPA
    Admin -->|HTTPS / REST API| SPA
    SPA -->|JSON REST Requests| Gateway
    Gateway --> ModulithCore
    
    M_Auth -.->|UserRegisteredEvent| EventBus
    M_Resume -.->|CvUploadedEvent| EventBus
    M_Interview -.->|InterviewCompletedEvent| EventBus
    
    EventBus -.->|Listener| M_Candidate
    EventBus -.->|Listener| M_Notify
    EventBus -.->|Listener| M_Learning

    ModulithCore -->|Spring Data JPA| Postgres
    ModulithCore -->|Spring Data Redis| Redis
    M_Resume -->|MinIO SDK / Tika| MinIO
    M_Interview -->|Media Streaming| MinIO
    M_AI -->|Spring AI HTTP Client| Ollama
    M_Notify -->|JavaMailSender| SMTP

    %% Styling
    classDef client fill:#E0F2FE,stroke:#0284C7,stroke-width:2px;
    classDef frontend fill:#E0E7FF,stroke:#4F46E5,stroke-width:2px;
    classDef backend fill:#FEF3C7,stroke:#D97706,stroke-width:2px;
    classDef storage fill:#DCFCE7,stroke:#16A34A,stroke-width:2px;

    class Candidate,Admin client;
    class SPA frontend;
    class Gateway,M_Auth,M_Candidate,M_Resume,M_Interview,M_Learning,M_AI,M_Notify,M_Admin,M_Common,EventBus backend;
    class Postgres,Redis,MinIO,Ollama,SMTP storage;
```

---

## 2. Sơ Đồ Ranh Giới & Phụ Thuộc Kiến Trúc 9 Modules (Spring Modulith Architecture)

Hệ thống tuân thủ nghiêm ngặt mô hình **Modular Monolith** được kiểm soát tự động bởi `ModularityTests` (không có vòng lặp phụ thuộc và các module giao tiếp thông qua Domain Events):

```mermaid
graph TD
    %% Common Layer
    Common["📦 common\n(BaseEntity, ApiResponse, SecurityUtils, TokenBlacklistService)"]

    %% High Level Core Modules
    Auth["🔐 auth"]
    Notification["📧 notification"]
    Candidate["👤 candidate"]
    AI["🤖 ai (Spring AI / Ollama)"]

    %% Feature Domain Modules
    Resume["📄 resume"]
    Interview["🎙️ interview"]
    Learning["🧠 learning"]
    Admin["📊 admin"]

    %% Dependencies
    Auth -->|depends on| Common
    Auth -.->|publishes UserRegisteredEvent| Notification
    Auth -.->|publishes PasswordResetRequestedEvent| Notification

    Candidate -->|depends on| Common
    Candidate -->|depends on| Auth
    Candidate -.->|listens UserRegisteredEvent| Candidate

    Notification -->|depends on| Common
    Notification -->|depends on| Auth

    AI -->|depends on| Common

    Resume -->|depends on| Common
    Resume -->|depends on| Candidate
    Resume -->|depends on| AI

    Interview -->|depends on| Common
    Interview -->|depends on| Candidate
    Interview -->|depends on| AI

    Learning -->|depends on| Common
    Learning -->|depends on| Candidate
    Learning -->|depends on| AI

    Admin -->|depends on| Common
    Admin -->|depends on| Auth
    Admin -->|depends on| Candidate
    Admin -->|depends on| Interview
    Admin -->|depends on| Resume
    Admin -->|depends on| Learning

    %% Styling
    classDef baseModule fill:#F1F5F9,stroke:#64748B,stroke-width:2px;
    classDef coreModule fill:#DBEAFE,stroke:#2563EB,stroke-width:2px;
    classDef featureModule fill:#FEF08A,stroke:#CA8A04,stroke-width:2px;
    classDef adminModule fill:#FCE7F3,stroke:#DB2777,stroke-width:2px;

    class Common baseModule;
    class Auth,Notification,Candidate,AI coreModule;
    class Resume,Interview,Learning featureModule;
    class Admin adminModule;
```

---

## 3. Luồng Xử Lý Nghiệp Vụ Cốt Lõi (Sequence Diagrams)

### 3.1. Luồng Xác Thực Đăng Ký & Xác Minh Email OTP 6 Số
```mermaid
sequenceDiagram
    autonumber
    actor User as Ứng viên
    participant FE as React Frontend
    participant Auth as Auth Module
    participant DB as PostgreSQL
    participant Redis as Redis Cache
    participant Mail as Notification Module (SMTP)

    User->>FE: Nhập email, họ tên, mật khẩu
    FE->>Auth: POST /api/v1/auth/register
    Auth->>DB: Lưu User (Status: INACTIVE)
    Auth->>DB: Sinh mã OTP 6 số (Hạn 15 phút)
    Auth->>Mail: Phát sinh UserRegisteredEvent(OTP)
    Mail-->>User: Gửi Email chứa mã xác thực OTP 6 số
    Auth-->>FE: Trả về kết quả 201 Created

    User->>FE: Nhập mã OTP 6 số nhận từ Email
    FE->>Auth: POST /api/v1/auth/verify-otp {email, otp}
    Auth->>DB: Kiểm tra OTP hợp lệ & chưa hết hạn
    Auth->>DB: Cập nhật User (Status: ACTIVE)
    Auth-->>FE: Kích hoạt tài khoản thành công!
```

---

### 3.2. Luồng Phân Tích CV & Đánh Giá Điểm ATS
```mermaid
sequenceDiagram
    autonumber
    actor User as Ứng viên
    participant FE as React Frontend
    participant Resume as Resume Module
    participant MinIO as MinIO Object Storage
    participant Tika as Apache Tika Parser
    participant AI as AI Module (Ollama LLM)
    participant DB as PostgreSQL

    User->>FE: Tải lên file CV (PDF / DOCX)
    FE->>Resume: POST /api/v1/resumes/upload (MultipartFile)
    Resume->>MinIO: Lưu trữ file gốc an toàn
    Resume->>Tika: Trích xuất Text thô và cấu trúc Sections
    Resume->>DB: Lưu bản ghi `cvs` và `cv_data`
    
    Resume->>AI: Gửi Prompt phân tích ATS + Trích xuất kỹ năng + Đánh giá JD
    AI->>AI: Phân tích điểm mạnh, điểm thiếu sót, gợi ý tối ưu
    AI-->>Resume: Trả về JSON {score, strengths, weaknesses, suggestions}
    Resume->>DB: Lưu bản ghi `cv_analyses`
    Resume-->>FE: Trả về Báo cáo ATS trực quan (Radar Chart + Gợi ý)
```

---

### 3.3. Luồng Phỏng Vấn Giả Lập Thời Gian Thực Với AI Devie
```mermaid
sequenceDiagram
    autonumber
    actor User as Ứng viên
    participant FE as React Frontend
    participant Interview as Interview Module
    participant AI as AI Module (Ollama Devie)
    participant MinIO as MinIO Storage
    participant DB as PostgreSQL

    User->>FE: Chọn Vị trí, Cấp độ & Chế độ phỏng vấn (Text / Call)
    FE->>Interview: POST /api/v1/interviews/start
    Interview->>AI: Prompt khởi tạo câu hỏi mở đầu dựa trên Profile & Vị trí
    AI-->>Interview: Câu hỏi phỏng vấn số 1
    Interview->>DB: Tạo `interview_sessions` & `interview_questions`
    Interview-->>FE: Hiển thị câu hỏi cho ứng viên

    loop Từng vòng câu hỏi (5 - 10 câu)
        User->>FE: Trả lời (Nhập text hoặc ghi âm/video)
        FE->>Interview: POST /api/v1/interviews/{id}/answer (Text / Audio Blob)
        Interview->>MinIO: Lưu trữ Media Recording
        Interview->>AI: Phân tích câu trả lời, chấm điểm từng câu & sinh câu hỏi tiếp theo
        AI-->>Interview: Trả về điểm câu hỏi + Câu hỏi kế tiếp
        Interview-->>FE: Hiển thị phản hồi từ Devie và câu hỏi tiếp theo
    end

    FE->>Interview: POST /api/v1/interviews/{id}/finish
    Interview->>AI: Tổng hợp toàn bộ phiên, tính điểm tổng, kiến thức & kỹ năng mềm
    AI-->>Interview: Trả về Báo cáo chi tiết + Câu trả lời mẫu chuẩn
    Interview->>DB: Lưu `interview_reports`
    Interview-->>FE: Hiển thị Báo cáo Năng lực & Gợi ý cải thiện
```

---

## 4. Danh Mục Công Nghệ & Tiêu Chuẩn Kỹ Thuật

| Hạng Mục | Công Nghệ / Thư Viện | Phiên Bản | Vai Trò Kỹ Thuật |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | React + TypeScript + Vite | React 18, Vite 5, TS 5 | Xây dựng giao diện Single Page Application hiện đại, tải nhanh |
| **UI & Styling** | Tailwind CSS + Lucide Icons | Tailwind 3.4 | Hệ thống màu sắc Dark/Light mode, Glassmorphism cao cấp |
| **State Management** | Zustand | 4.5.x | Quản lý trạng thái xác thực (`authStore`) và giao diện (`themeStore`) |
| **Backend Framework** | Spring Boot | 3.3.3 | Nền tảng Microservice/Modular Monolith với Java 21 LTS |
| **Module Governance** | Spring Modulith | 1.2.3 | Tự động hóa kiểm tra ranh giới module và tài liệu hóa kiến trúc |
| **AI Integration** | Spring AI | 1.0.0-M1 | Kết nối với Ollama Local LLM thông qua REST & ChatClient API |
| **Database** | PostgreSQL | 16-alpine | Cơ sở dữ liệu quan hệ ACID, hỗ trợ JSONB và UUID |
| **Cache & Security** | Redis | 7-alpine | Lưu trữ Token Blacklist, Refresh Token và Rate Limiting |
| **Object Storage** | MinIO Client | 8.5.10 | Lưu trữ tệp tin nhị phân (CV PDF/DOCX, Audio, Video phỏng vấn) |
| **Text Extraction** | Apache Tika | 2.9.2 | Trích xuất văn bản từ nhiều định dạng tài liệu CV |
| **Database Migration** | Flyway DB | 10.x | Quản lý phiên bản Schema Database tự động |
| **API Documentation** | Springdoc OpenAPI | 2.6.0 | Tự động sinh Swagger UI tương tác tại `/api/v1/swagger-ui.html` |
