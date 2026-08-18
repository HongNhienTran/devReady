-- Flyway Schema Migration: V1__init_schema.sql
-- Hệ thống devReady: 29 thực thể chính theo thiết kế Class.xlsx & Architecture.docx

-- 1. Bảng USERS (Quản lý tài khoản người dùng & admin)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    full_name VARCHAR(255),
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Bảng CANDIDATES (Ứng viên)
CREATE TABLE IF NOT EXISTS candidates (
    id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    phone VARCHAR(50),
    avatar TEXT,
    career_goal VARCHAR(100),
    position_goal VARCHAR(100)
);

-- 3. Bảng ADMINS (Quản trị viên)
CREATE TABLE IF NOT EXISTS admins (
    id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE
);

-- 4. Bảng AUTH_ACCOUNTS (Liên kết tài khoản Google / Email)
CREATE TABLE IF NOT EXISTS auth_accounts (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    provider VARCHAR(50) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Bảng EMAIL_VERIFICATIONS (Mã xác thực email)
CREATE TABLE IF NOT EXISTS email_verifications (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    verified_at TIMESTAMPTZ
);

-- 6. Bảng PASSWORD_RESETS (Mã khôi phục mật khẩu)
CREATE TABLE IF NOT EXISTS password_resets (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ
);

-- 7. Bảng CANDIDATE_PROFILES (Hồ sơ chi tiết của ứng viên)
CREATE TABLE IF NOT EXISTS candidate_profiles (
    candidate_id UUID PRIMARY KEY REFERENCES candidates(id) ON DELETE CASCADE,
    address TEXT,
    bio TEXT,
    education TEXT,
    experience TEXT
);

-- 8. Bảng CVS (Danh sách CV đã tải lên)
CREATE TABLE IF NOT EXISTS cvs (
    id UUID PRIMARY KEY,
    candidate_id UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_url TEXT,
    file_type VARCHAR(50),
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Bảng CV_DATA (Dữ liệu trích xuất từ CV)
CREATE TABLE IF NOT EXISTS cv_data (
    id UUID PRIMARY KEY,
    cv_id UUID UNIQUE NOT NULL REFERENCES cvs(id) ON DELETE CASCADE,
    skills TEXT,
    experience TEXT,
    education TEXT
);

-- 10. Bảng CV_ANALYSES (Kết quả phân tích & điểm ATS từ AI)
CREATE TABLE IF NOT EXISTS cv_analyses (
    id UUID PRIMARY KEY,
    cv_id UUID NOT NULL REFERENCES cvs(id) ON DELETE CASCADE,
    score REAL,
    strengths TEXT,
    weaknesses TEXT,
    suggestions TEXT,
    analyzed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Bảng INTERVIEW_SESSIONS (Phiên phỏng vấn giả lập)
CREATE TABLE IF NOT EXISTS interview_sessions (
    id UUID PRIMARY KEY,
    candidate_id UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL,
    topic VARCHAR(255),
    career VARCHAR(100),
    position VARCHAR(100),
    started_at TIMESTAMPTZ,
    ended_at TIMESTAMPTZ
);

-- 12. Bảng INTERVIEW_QUESTIONS (Câu hỏi trong phiên phỏng vấn)
CREATE TABLE IF NOT EXISTS interview_questions (
    id UUID PRIMARY KEY,
    session_id UUID NOT NULL REFERENCES interview_sessions(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    question_type VARCHAR(50),
    order_index INT
);

-- 13. Bảng INTERVIEW_ANSWERS (Câu trả lời của ứng viên)
CREATE TABLE IF NOT EXISTS interview_answers (
    id UUID PRIMARY KEY,
    question_id UUID NOT NULL REFERENCES interview_questions(id) ON DELETE CASCADE,
    content TEXT,
    audio_url TEXT,
    video_url TEXT,
    score REAL
);

-- 14. Bảng INTERVIEW_REPORTS (Báo cáo đánh giá phiên phỏng vấn từ AI)
CREATE TABLE IF NOT EXISTS interview_reports (
    id UUID PRIMARY KEY,
    session_id UUID UNIQUE NOT NULL REFERENCES interview_sessions(id) ON DELETE CASCADE,
    overall_score REAL,
    knowledge_score REAL,
    communication_score REAL,
    feedback TEXT,
    sample_answers TEXT
);

-- 15. Bảng FLASHCARD_SETS (Bộ thẻ ghi nhớ)
CREATE TABLE IF NOT EXISTS flashcard_sets (
    id UUID PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    topic VARCHAR(100)
);

-- 16. Bảng FLASHCARDS (Thẻ ghi nhớ)
CREATE TABLE IF NOT EXISTS flashcards (
    id UUID PRIMARY KEY,
    set_id UUID NOT NULL REFERENCES flashcard_sets(id) ON DELETE CASCADE,
    term TEXT NOT NULL,
    definition TEXT NOT NULL
);

-- 17. Bảng FLASHCARD_CHALLENGES (Thử thách rèn luyện hàng ngày)
CREATE TABLE IF NOT EXISTS flashcard_challenges (
    id UUID PRIMARY KEY,
    candidate_id UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ
);

-- 18. Bảng FLASHCARD_ATTEMPTS (Lượt học Flashcard)
CREATE TABLE IF NOT EXISTS flashcard_attempts (
    id UUID PRIMARY KEY,
    candidate_id UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    flashcard_set_id UUID REFERENCES flashcard_sets(id) ON DELETE SET NULL,
    challenge_id UUID REFERENCES flashcard_challenges(id) ON DELETE SET NULL,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    status VARCHAR(50) NOT NULL,
    last_flashcard UUID
);

-- 19. Bảng FLASHCARD_ATTEMPT_ITEMS (Chi tiết thẻ đã học trong lượt)
CREATE TABLE IF NOT EXISTS flashcard_attempt_items (
    id UUID PRIMARY KEY,
    attempt_id UUID NOT NULL REFERENCES flashcard_attempts(id) ON DELETE CASCADE,
    flashcard_id UUID NOT NULL REFERENCES flashcards(id) ON DELETE CASCADE,
    is_difficult BOOLEAN NOT NULL DEFAULT FALSE
);

-- 20. Bảng FLASHCARD_PROGRESSES (Tiến độ ghi nhớ từng thẻ của ứng viên)
CREATE TABLE IF NOT EXISTS flashcard_progresses (
    id UUID PRIMARY KEY,
    candidate_id UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    flashcard_id UUID NOT NULL REFERENCES flashcards(id) ON DELETE CASCADE,
    is_known BOOLEAN NOT NULL DEFAULT FALSE,
    last_reviewed_at TIMESTAMPTZ,
    CONSTRAINT uq_candidate_flashcard UNIQUE (candidate_id, flashcard_id)
);

-- 21. Bảng QUIZZES (Bộ đề trắc nghiệm)
CREATE TABLE IF NOT EXISTS quizzes (
    id UUID PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    topic VARCHAR(100),
    duration INT NOT NULL, -- Thời lượng làm bài (phút hoặc giây)
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 22. Bảng QUIZ_QUESTIONS (Câu hỏi trắc nghiệm)
CREATE TABLE IF NOT EXISTS quiz_questions (
    id UUID PRIMARY KEY,
    quiz_id UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    explanation TEXT,
    order_index INT
);

-- 23. Bảng QUIZ_OPTIONS (Các đáp án lựa chọn của câu hỏi)
CREATE TABLE IF NOT EXISTS quiz_options (
    id UUID PRIMARY KEY,
    question_id UUID NOT NULL REFERENCES quiz_questions(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    is_correct BOOLEAN NOT NULL DEFAULT FALSE,
    order_index INT
);

-- 24. Bảng QUIZ_ATTEMPTS (Lượt làm bài trắc nghiệm)
CREATE TABLE IF NOT EXISTS quiz_attempts (
    id UUID PRIMARY KEY,
    candidate_id UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    quiz_id UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
    score REAL,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    submitted_at TIMESTAMPTZ,
    status VARCHAR(50) NOT NULL,
    current_question_index INT DEFAULT 0,
    last_saved_at TIMESTAMPTZ
);

-- 25. Bảng QUIZ_ATTEMPT_ANSWERS (Chi tiết câu trả lời bài trắc nghiệm)
CREATE TABLE IF NOT EXISTS quiz_attempt_answers (
    id UUID PRIMARY KEY,
    attempt_id UUID NOT NULL REFERENCES quiz_attempts(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES quiz_questions(id) ON DELETE CASCADE,
    selected_option_id UUID REFERENCES quiz_options(id) ON DELETE SET NULL,
    answered_at TIMESTAMPTZ,
    is_correct BOOLEAN
);

-- 26. Bảng LEARNING_PROGRESSES (Tổng hợp chuỗi ngày rèn luyện và tiến độ học)
CREATE TABLE IF NOT EXISTS learning_progresses (
    id UUID PRIMARY KEY,
    candidate_id UUID UNIQUE NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    streak INT DEFAULT 0,
    total_flashcards INT DEFAULT 0,
    total_quizzes INT DEFAULT 0,
    total_interviews INT DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tạo Index để tối ưu hiệu năng truy vấn
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_cvs_candidate ON cvs(candidate_id);
CREATE INDEX IF NOT EXISTS idx_interview_sessions_candidate ON interview_sessions(candidate_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_candidate ON quiz_attempts(candidate_id);
CREATE INDEX IF NOT EXISTS idx_flashcard_attempts_candidate ON flashcard_attempts(candidate_id);
CREATE INDEX IF NOT EXISTS idx_flashcard_progress_candidate ON flashcard_progresses(candidate_id);
