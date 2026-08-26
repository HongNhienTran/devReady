# Sơ Đồ Cơ Sở Dữ Liệu Chi Tiết (Database Diagram) - devReady Platform

Tài liệu này mô tả chi tiết toàn bộ kiến trúc cơ sở dữ liệu quan hệ (PostgreSQL) của hệ thống **devReady**, bao gồm **26 bảng thực thể** được phân chia theo 6 phân hệ cốt lõi.

---

## 1. Sơ Đồ Tổng Quan Thực Thể (ERD - Entity Relationship Diagram)

```mermaid
erDiagram
    %% Core & Authentication
    USERS ||--|| CANDIDATES : "1:1 extends"
    USERS ||--o| ADMINS : "1:1 extends"
    USERS ||--o{ AUTH_ACCOUNTS : "1:N"
    USERS ||--o{ EMAIL_VERIFICATIONS : "1:N"
    USERS ||--o{ PASSWORD_RESETS : "1:N"

    %% Candidate Profile & Stats
    CANDIDATES ||--|| CANDIDATE_PROFILES : "1:1"
    CANDIDATES ||--|| LEARNING_PROGRESSES : "1:1"

    %% Resume & ATS Module
    CANDIDATES ||--o{ CVS : "1:N uploads"
    CVS ||--|| CV_DATA : "1:1 extracts"
    CVS ||--o{ CV_ANALYSES : "1:N evaluates"

    %% Mock Interview Module (Devie AI)
    CANDIDATES ||--o{ INTERVIEW_SESSIONS : "1:N participates"
    INTERVIEW_SESSIONS ||--o{ INTERVIEW_QUESTIONS : "1:N contains"
    INTERVIEW_SESSIONS ||--|| INTERVIEW_REPORTS : "1:1 evaluates"
    INTERVIEW_QUESTIONS ||--o{ INTERVIEW_ANSWERS : "1:N records"

    %% Flashcard Learning Module
    FLASHCARD_SETS ||--o{ FLASHCARDS : "1:N has"
    CANDIDATES ||--o{ FLASHCARD_CHALLENGES : "1:N assigned"
    CANDIDATES ||--o{ FLASHCARD_ATTEMPTS : "1:N practices"
    FLASHCARD_SETS ||--o{ FLASHCARD_ATTEMPTS : "0..1:N"
    FLASHCARD_CHALLENGES ||--o{ FLASHCARD_ATTEMPTS : "0..1:N"
    FLASHCARD_ATTEMPTS ||--o{ FLASHCARD_ATTEMPT_ITEMS : "1:N contains"
    FLASHCARDS ||--o{ FLASHCARD_ATTEMPT_ITEMS : "1:N references"
    CANDIDATES ||--o{ FLASHCARD_PROGRESSES : "1:N tracks"
    FLASHCARDS ||--o{ FLASHCARD_PROGRESSES : "1:N targets"

    %% Quiz Module
    QUIZZES ||--o{ QUIZ_QUESTIONS : "1:N has"
    QUIZ_QUESTIONS ||--o{ QUIZ_OPTIONS : "1:N choices"
    CANDIDATES ||--o{ QUIZ_ATTEMPTS : "1:N takes"
    QUIZZES ||--o{ QUIZ_ATTEMPTS : "1:N attempts"
    QUIZ_ATTEMPTS ||--o{ QUIZ_ATTEMPT_ANSWERS : "1:N answers"
    QUIZ_QUESTIONS ||--o{ QUIZ_ATTEMPT_ANSWERS : "1:N question"
    QUIZ_OPTIONS ||--o{ QUIZ_ATTEMPT_ANSWERS : "0..1:N selected"

    USERS {
        uuid id PK
        string email UK
        string password_hash
        string full_name
        string status
        timestamp created_at
        timestamp updated_at
    }

    CANDIDATES {
        uuid id PK, FK
        string phone
        string avatar
        string career_goal
        string position_goal
    }

    ADMINS {
        uuid id PK, FK
    }

    AUTH_ACCOUNTS {
        uuid id PK
        uuid user_id FK
        string provider
        timestamp created_at
    }

    EMAIL_VERIFICATIONS {
        uuid id PK
        uuid user_id FK
        string token UK
        timestamp expires_at
        timestamp verified_at
    }

    PASSWORD_RESETS {
        uuid id PK
        uuid user_id FK
        string token UK
        timestamp expires_at
        timestamp used_at
    }

    CANDIDATE_PROFILES {
        uuid candidate_id PK, FK
        text address
        text bio
        text education
        text experience
    }

    LEARNING_PROGRESSES {
        uuid id PK
        uuid candidate_id FK, UK
        int streak
        int total_flashcards
        int total_quizzes
        int total_interviews
        timestamp updated_at
    }

    CVS {
        uuid id PK
        uuid candidate_id FK
        string file_name
        text file_url
        string file_type
        boolean is_default
        timestamp uploaded_at
    }

    CV_DATA {
        uuid id PK
        uuid cv_id FK, UK
        text skills
        text experience
        text education
    }

    CV_ANALYSES {
        uuid id PK
        uuid cv_id FK
        real score
        text strengths
        text weaknesses
        text suggestions
        timestamp analyzed_at
    }

    INTERVIEW_SESSIONS {
        uuid id PK
        uuid candidate_id FK
        string type
        string status
        string topic
        string career
        string position
        timestamp started_at
        timestamp ended_at
    }

    INTERVIEW_QUESTIONS {
        uuid id PK
        uuid session_id FK
        text content
        string question_type
        int order_index
    }

    INTERVIEW_ANSWERS {
        uuid id PK
        uuid question_id FK
        text content
        text audio_url
        text video_url
        real score
    }

    INTERVIEW_REPORTS {
        uuid id PK
        uuid session_id FK, UK
        real overall_score
        real knowledge_score
        real communication_score
        text feedback
        text sample_answers
    }

    FLASHCARD_SETS {
        uuid id PK
        string title
        string topic
    }

    FLASHCARDS {
        uuid id PK
        uuid set_id FK
        text term
        text definition
    }

    FLASHCARD_CHALLENGES {
        uuid id PK
        uuid candidate_id FK
        string title
        text description
        string status
        timestamp generated_at
        timestamp started_at
        timestamp completed_at
    }

    FLASHCARD_ATTEMPTS {
        uuid id PK
        uuid candidate_id FK
        uuid flashcard_set_id FK
        uuid challenge_id FK
        timestamp started_at
        timestamp completed_at
        string status
        uuid last_flashcard
    }

    FLASHCARD_ATTEMPT_ITEMS {
        uuid id PK
        uuid attempt_id FK
        uuid flashcard_id FK
        boolean is_difficult
    }

    FLASHCARD_PROGRESSES {
        uuid id PK
        uuid candidate_id FK
        uuid flashcard_id FK
        boolean is_known
        timestamp last_reviewed_at
    }

    QUIZZES {
        uuid id PK
        string title
        string topic
        int duration
        timestamp created_at
        timestamp updated_at
    }

    QUIZ_QUESTIONS {
        uuid id PK
        uuid quiz_id FK
        text content
        text explanation
        int order_index
    }

    QUIZ_OPTIONS {
        uuid id PK
        uuid question_id FK
        text content
        boolean is_correct
        int order_index
    }

    QUIZ_ATTEMPTS {
        uuid id PK
        uuid candidate_id FK
        uuid quiz_id FK
        real score
        timestamp started_at
        timestamp submitted_at
        string status
        int current_question_index
        timestamp last_saved_at
    }

    QUIZ_ATTEMPT_ANSWERS {
        uuid id PK
        uuid attempt_id FK
        uuid question_id FK
        uuid selected_option_id FK
        timestamp answered_at
        boolean is_correct
    }
```

---

## 2. Chi Tiết Các Phân Hệ Dữ Liệu (6 Domains)

### 2.1. Phân hệ Xác thực & Người dùng (Core & Auth)
| Bảng | Khóa chính | Quan hệ (Foreign Key) | Mục đích nghiệp vụ |
| :--- | :--- | :--- | :--- |
| `users` | `id` (UUID) | - | Lưu tài khoản, email, hash mật khẩu, vai trò và trạng thái (`ACTIVE`, `INACTIVE`, `LOCKED`). |
| `candidates` | `id` (UUID) | `id` -> `users(id)` (1:1) | Hồ sơ ứng viên mở rộng, mục tiêu nghề nghiệp (`career_goal`, `position_goal`). |
| `admins` | `id` (UUID) | `id` -> `users(id)` (1:1) | Phân quyền Quản trị viên hệ thống. |
| `auth_accounts` | `id` (UUID) | `user_id` -> `users(id)` | Liên kết nhà cung cấp danh tính (`EMAIL`, `GOOGLE`). |
| `email_verifications` | `id` (UUID) | `user_id` -> `users(id)` | Lưu mã OTP 6 chữ số xác thực Email khi đăng ký. |
| `password_resets` | `id` (UUID) | `user_id` -> `users(id)` | Lưu token khôi phục mật khẩu qua email. |

---

### 2.2. Phân hệ Hồ Sơ & Thống Kê Học Tập (Candidate Profile & Progress)
| Bảng | Khóa chính | Quan hệ (Foreign Key) | Mục đích nghiệp vụ |
| :--- | :--- | :--- | :--- |
| `candidate_profiles` | `candidate_id` | `candidate_id` -> `candidates(id)` (1:1) | Chi tiết tiểu sử, học vấn, kinh nghiệm của ứng viên. |
| `learning_progresses` | `id` (UUID) | `candidate_id` -> `candidates(id)` (1:1) | Thống kê số ngày rèn luyện liên tục (`streak`), tổng số Flashcard, Quiz, Phỏng vấn đã làm. |

---

### 2.3. Phân hệ Quản Lý CV & Đánh Giá ATS (Resume & ATS Evaluation)
| Bảng | Khóa chính | Quan hệ (Foreign Key) | Mục đích nghiệp vụ |
| :--- | :--- | :--- | :--- |
| `cvs` | `id` (UUID) | `candidate_id` -> `candidates(id)` | Danh sách file CV PDF/DOCX lưu trữ trên MinIO Object Storage. |
| `cv_data` | `id` (UUID) | `cv_id` -> `cvs(id)` (1:1) | Dữ liệu văn bản và kỹ năng trích xuất tự động qua Apache Tika. |
| `cv_analyses` | `id` (UUID) | `cv_id` -> `cvs(id)` | Báo cáo đánh giá điểm số ATS (0-100), phân tích điểm mạnh, điểm yếu và gợi ý cải thiện từ AI. |

---

### 2.4. Phân hệ Phỏng Vấn Giả Lập AI Devie (Mock Interview Simulation)
| Bảng | Khóa chính | Quan hệ (Foreign Key) | Mục đích nghiệp vụ |
| :--- | :--- | :--- | :--- |
| `interview_sessions` | `id` (UUID) | `candidate_id` -> `candidates(id)` | Phiên phỏng vấn (dạng `TEXT` hoặc `VIDEO_CALL`), chủ đề, vị trí ứng tuyển. |
| `interview_questions` | `id` (UUID) | `session_id` -> `interview_sessions(id)` | Danh sách câu hỏi tình huống / kỹ thuật do AI Devie sinh ra theo thời gian thực. |
| `interview_answers` | `id` (UUID) | `question_id` -> `interview_questions(id)` | Câu trả lời của ứng viên, lưu kèm đường dẫn file ghi âm/video trên MinIO. |
| `interview_reports` | `id` (UUID) | `session_id` -> `interview_sessions(id)` (1:1) | Báo cáo tổng kết năng lực, điểm chuyên môn, điểm kỹ năng mềm và câu trả lời mẫu gợi ý. |

---

### 2.5. Phân hệ Flashcard & Rèn Luyện Hàng Ngày (Spaced Repetition Learning)
| Bảng | Khóa chính | Quan hệ (Foreign Key) | Mục đích nghiệp vụ |
| :--- | :--- | :--- | :--- |
| `flashcard_sets` | `id` (UUID) | - | Bộ thẻ ghi nhớ theo chủ đề công nghệ (Java, React, DevOps,...). |
| `flashcards` | `id` (UUID) | `set_id` -> `flashcard_sets(id)` | Từng thẻ gồm Thuật ngữ (`term`) và Định nghĩa (`definition`). |
| `flashcard_challenges`| `id` (UUID) | `candidate_id` -> `candidates(id)` | Thử thách học tập thích ứng cá nhân hóa được AI sinh ra hàng ngày. |
| `flashcard_attempts` | `id` (UUID) | `candidate_id` -> `candidates(id)` | Phiên thực hành lật thẻ của ứng viên. |
| `flashcard_attempt_items` | `id` (UUID) | `attempt_id`, `flashcard_id` | Chi tiết thẻ đã học và đánh dấu độ khó để lặp lại ngắt quãng. |
| `flashcard_progresses` | `id` (UUID) | `candidate_id`, `flashcard_id` (Unique) | Ghi nhận thẻ đã thuộc (`is_known`) và ngày ôn tập gần nhất. |

---

### 2.6. Phân hệ Trắc Nghiệm Kỹ Thuật (Quiz & Technical Assessment)
| Bảng | Khóa chính | Quan hệ (Foreign Key) | Mục đích nghiệp vụ |
| :--- | :--- | :--- | :--- |
| `quizzes` | `id` (UUID) | - | Đề thi trắc nghiệm theo chủ đề, giới hạn thời gian làm bài (`duration`). |
| `quiz_questions` | `id` (UUID) | `quiz_id` -> `quizzes(id)` | Câu hỏi trắc nghiệm kèm giải thích đáp án. |
| `quiz_options` | `id` (UUID) | `question_id` -> `quiz_questions(id)` | Các đáp án lựa chọn và cờ `is_correct`. |
| `quiz_attempts` | `id` (UUID) | `candidate_id`, `quiz_id` | Lượt làm bài thi, lưu điểm số và trạng thái nộp bài. |
| `quiz_attempt_answers` | `id` (UUID) | `attempt_id`, `question_id`, `selected_option_id` | Chi tiết từng câu ứng viên đã chọn và kết quả đúng/sai. |

---

## 3. Danh Mục Các File Sơ Đồ Được Cung Cấp

Bạn có thể mở và sử dụng sơ đồ cơ sở dữ liệu này dưới nhiều công cụ khác nhau:

1. **Xem trực tiếp trên GitHub / Markdown Preview**:
   - Mở file này [DATABASE_DIAGRAM.md](file:///D:/KhoaLuan/DeTai1_AI_Interview/devReady/docs/DATABASE_DIAGRAM.md) (hỗ trợ Mermaid diagram tương tác trực quan).
2. **Kéo thả vào công cụ vẽ trực tuyến dbdiagram.io**:
   - Sử dụng file [database_schema.dbml](file:///D:/KhoaLuan/DeTai1_AI_Interview/devReady/docs/database_schema.dbml) ➜ Truy cập [dbdiagram.io](https://dbdiagram.io) ➜ Paste toàn bộ nội dung để xem và xuất ảnh PNG/PDF/SVG độ phân giải cao.
3. **Mở trong IntelliJ IDEA / VSCode PlantUML Plugin**:
   - Sử dụng file [database_schema.puml](file:///D:/KhoaLuan/DeTai1_AI_Interview/devReady/docs/database_schema.puml) để sinh sơ đồ vector PlantUML.
