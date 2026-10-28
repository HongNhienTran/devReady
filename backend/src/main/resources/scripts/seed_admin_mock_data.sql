-- ==============================================================================
-- devReady: Script Seeding 8 Ứng viên & ~316 Phiên Phỏng vấn cho Admin Dashboard
-- Chỉ dùng dữ liệu thuần chèn vào các bảng có sẵn (users, candidates, interview_sessions,...)
-- Cấp bậc (Level) chuẩn xác theo hệ thống: Chỉ gồm INTERN và FRESHER
-- Tuyệt đối KHÔNG tạo thêm bất kỳ bảng mới nào trong CSDL
-- ==============================================================================

-- 1. Xóa dữ liệu cũ của 8 ứng viên nếu đã từng chạy trước đó (đảm bảo tính idempotent)
DELETE FROM users 
WHERE email IN (
    'le.hoangnam@gmail.com',
    'pham.minhtuan@gmail.com',
    'tran.maianh@gmail.com',
    'do.quanghuy@gmail.com',
    'nguyen.ducthang@gmail.com',
    'vu.thutrang@gmail.com',
    'bui.anhkhoa@gmail.com',
    'hoang.giabao@gmail.com'
)
OR id IN (
    'a1111111-1111-4111-8111-111111111111'::UUID,
    'a2222222-2222-4222-8222-222222222222'::UUID,
    'a3333333-3333-4333-8333-333333333333'::UUID,
    'a4444444-4444-4444-8444-444444444444'::UUID,
    'a5555555-5555-4555-8555-555555555555'::UUID,
    'a6666666-6666-4666-8666-666666666666'::UUID,
    'a7777777-7777-4777-8777-777777777777'::UUID,
    'a8888888-8888-4888-8888-888888888888'::UUID
);

-- 2. Chèn 8 tài khoản vào bảng USERS (Mật khẩu: Candidate@123)
INSERT INTO users (id, email, password_hash, full_name, status, role, created_at, updated_at)
VALUES 
('a1111111-1111-4111-8111-111111111111', 'le.hoangnam@gmail.com', '$2a$10$DUixoRcqLkO01BHl/J9aROXMY5YERSaQioJlCF/rHL9eUBl.1gWHa', 'Lê Hoàng Nam', 'ACTIVE', 'CANDIDATE', NOW() - INTERVAL '90 days', NOW() - INTERVAL '1 days'),
('a2222222-2222-4222-8222-222222222222', 'pham.minhtuan@gmail.com', '$2a$10$DUixoRcqLkO01BHl/J9aROXMY5YERSaQioJlCF/rHL9eUBl.1gWHa', 'Phạm Minh Tuấn', 'ACTIVE', 'CANDIDATE', NOW() - INTERVAL '90 days', NOW() - INTERVAL '1 days'),
('a3333333-3333-4333-8333-333333333333', 'tran.maianh@gmail.com', '$2a$10$DUixoRcqLkO01BHl/J9aROXMY5YERSaQioJlCF/rHL9eUBl.1gWHa', 'Trần Thị Mai Anh', 'ACTIVE', 'CANDIDATE', NOW() - INTERVAL '90 days', NOW() - INTERVAL '1 days'),
('a4444444-4444-4444-8444-444444444444', 'do.quanghuy@gmail.com', '$2a$10$DUixoRcqLkO01BHl/J9aROXMY5YERSaQioJlCF/rHL9eUBl.1gWHa', 'Đỗ Quang Huy', 'ACTIVE', 'CANDIDATE', NOW() - INTERVAL '90 days', NOW() - INTERVAL '1 days'),
('a5555555-5555-4555-8555-555555555555', 'nguyen.ducthang@gmail.com', '$2a$10$DUixoRcqLkO01BHl/J9aROXMY5YERSaQioJlCF/rHL9eUBl.1gWHa', 'Nguyễn Đức Thắng', 'ACTIVE', 'CANDIDATE', NOW() - INTERVAL '90 days', NOW() - INTERVAL '1 days'),
('a6666666-6666-4666-8666-666666666666', 'vu.thutrang@gmail.com', '$2a$10$DUixoRcqLkO01BHl/J9aROXMY5YERSaQioJlCF/rHL9eUBl.1gWHa', 'Vũ Thu Trang', 'ACTIVE', 'CANDIDATE', NOW() - INTERVAL '90 days', NOW() - INTERVAL '1 days'),
('a7777777-7777-4777-8777-777777777777', 'bui.anhkhoa@gmail.com', '$2a$10$DUixoRcqLkO01BHl/J9aROXMY5YERSaQioJlCF/rHL9eUBl.1gWHa', 'Bùi Anh Khoa', 'ACTIVE', 'CANDIDATE', NOW() - INTERVAL '90 days', NOW() - INTERVAL '1 days'),
('a8888888-8888-4888-8888-888888888888', 'hoang.giabao@gmail.com', '$2a$10$DUixoRcqLkO01BHl/J9aROXMY5YERSaQioJlCF/rHL9eUBl.1gWHa', 'Hoàng Gia Bảo', 'ACTIVE', 'CANDIDATE', NOW() - INTERVAL '90 days', NOW() - INTERVAL '1 days');

-- 3. Chèn vào bảng CANDIDATES (Đầy đủ 8 mục tiêu nghề nghiệp)
INSERT INTO candidates (id, phone, avatar, position_goal)
VALUES 
('a1111111-1111-4111-8111-111111111111', '0912345671', 'https://ui-avatars.com/api/?name=Le+Hoang+Nam&background=2563eb&color=fff', 'FRONTEND_DEVELOPER'),
('a2222222-2222-4222-8222-222222222222', '0912345672', 'https://ui-avatars.com/api/?name=Pham+Minh+Tuan&background=2563eb&color=fff', 'BACKEND_DEVELOPER'),
('a3333333-3333-4333-8333-333333333333', '0912345673', 'https://ui-avatars.com/api/?name=Tran+Mai+Anh&background=2563eb&color=fff', 'FULLSTACK_DEVELOPER'),
('a4444444-4444-4444-8444-444444444444', '0912345674', 'https://ui-avatars.com/api/?name=Do+Quang+Huy&background=2563eb&color=fff', 'MOBILE_DEVELOPER'),
('a5555555-5555-4555-8555-555555555555', '0912345675', 'https://ui-avatars.com/api/?name=Nguyen+Duc+Thang&background=2563eb&color=fff', 'DEVOPS_ENGINEER'),
('a6666666-6666-4666-8666-666666666666', '0912345676', 'https://ui-avatars.com/api/?name=Vu+Thu+Trang&background=2563eb&color=fff', 'AI_ENGINEER'),
('a7777777-7777-4777-8777-777777777777', '0912345677', 'https://ui-avatars.com/api/?name=Bui+Anh+Khoa&background=2563eb&color=fff', 'DATA_ENGINEER'),
('a8888888-8888-4888-8888-888888888888', '0912345678', 'https://ui-avatars.com/api/?name=Hoang+Gia+Bao&background=2563eb&color=fff', 'QA_AUTOMATION');

-- 4. Chèn vào bảng CANDIDATE_PROFILES
INSERT INTO candidate_profiles (candidate_id, address, bio, education, experience)
VALUES 
('a1111111-1111-4111-8111-111111111111', 'Hà Nội, Việt Nam', 'Ứng viên định hướng Frontend Developer, tích cực thực hành phỏng vấn cùng AI.', 'Đại học Bách Khoa Hà Nội', 'Đồ án tốt nghiệp ứng dụng React, Next.js và Tailwind CSS.'),
('a2222222-2222-4222-8222-222222222222', 'TP. Hồ Chí Minh', 'Ứng viên Backend Developer đam mê xây dựng hệ thống Java & Spring Boot.', 'Đại học Khoa học Tự nhiên TP.HCM', 'Thực tập sinh Backend, xây dựng API Microservices và tối ưu PostgreSQL.'),
('a3333333-3333-4333-8333-333333333333', 'Đà Nẵng, Việt Nam', 'Sinh viên năm cuối mong muốn trở thành Fullstack Developer chuyên nghiệp.', 'Đại học Bách Khoa - ĐH Đà Nẵng', 'Phát triển dự án Web e-commerce với React, Node.js và MongoDB.'),
('a4444444-4444-4444-8444-444444444444', 'Cần Thơ, Việt Nam', 'Ứng viên Mobile Developer chuyên sâu nền tảng Flutter & React Native.', 'Đại học Cần Thơ', 'Đã xây dựng và phát hành ứng dụng di động cá nhân trên Google Play.'),
('a5555555-5555-4555-8555-555555555555', 'Hải Phòng, Việt Nam', 'Đam mê hạ tầng tự động hóa, CI/CD, containerization với Docker & K8s.', 'Đại học Hàng Hải Việt Nam', 'Triển khai pipeline GitHub Actions và giám sát hệ thống với Prometheus.'),
('a6666666-6666-4666-8666-666666666666', 'Hà Nội, Việt Nam', 'Ứng viên AI Engineer nghiên cứu LLM, Prompt Engineering và hệ thống RAG.', 'Đại học Công nghệ - ĐHQGHN', 'Nghiên cứu ứng dụng Transformer models và fine-tuning mô hình ngôn ngữ.'),
('a7777777-7777-4777-8777-777777777777', 'Bình Dương, Việt Nam', 'Ứng viên Data Engineer đam mê xử lý dữ liệu lớn, ETL pipeline và SQL.', 'Đại học Quốc tế - ĐHQG TP.HCM', 'Xây dựng data warehouse trên PostgreSQL và pipeline phân tích với Apache Spark.'),
('a8888888-8888-4888-8888-888888888888', 'Hà Nội, Việt Nam', 'Định hướng QA Automation với khả năng viết automation test script chuyên nghiệp.', 'Học viện Công nghệ Bưu chính Viễn thông', 'Xây dựng test suite tự động với Selenium WebDriver, Playwright và JUnit.');

-- 5. Chèn vào bảng LEARNING_PROGRESS
INSERT INTO learning_progress (candidate_id, total_flashcards, total_quizzes, total_interviews, updated_at)
VALUES 
('a1111111-1111-4111-8111-111111111111', 45, 18, 38, NOW()),
('a2222222-2222-4222-8222-222222222222', 52, 22, 42, NOW()),
('a3333333-3333-4333-8333-333333333333', 35, 14, 35, NOW()),
('a4444444-4444-4444-8444-444444444444', 48, 20, 45, NOW()),
('a5555555-5555-4555-8555-555555555555', 40, 16, 40, NOW()),
('a6666666-6666-4666-8666-666666666666', 30, 12, 32, NOW()),
('a7777777-7777-4777-8777-777777777777', 55, 25, 48, NOW()),
('a8888888-8888-4888-8888-888888888888', 38, 15, 36, NOW());

-- 6. Sinh các phiên phỏng vấn và báo cáo kết quả hoàn chỉnh vào các bảng có sẵn
DO $$
DECLARE
    -- Cấu hình 8 ứng viên: (id, position_name, target_level: CHỈ INTERN HOẶC FRESHER, session_count, topic_name)
    v_cand_ids UUID[] := ARRAY[
        'a1111111-1111-4111-8111-111111111111'::UUID,
        'a2222222-2222-4222-8222-222222222222'::UUID,
        'a3333333-3333-4333-8333-333333333333'::UUID,
        'a4444444-4444-4444-8444-444444444444'::UUID,
        'a5555555-5555-4555-8555-555555555555'::UUID,
        'a6666666-6666-4666-8666-666666666666'::UUID,
        'a7777777-7777-4777-8777-777777777777'::UUID,
        'a8888888-8888-4888-8888-888888888888'::UUID
    ];
    v_cand_names TEXT[] := ARRAY[
        'Lê Hoàng Nam', 'Phạm Minh Tuấn', 'Trần Thị Mai Anh', 'Đỗ Quang Huy',
        'Nguyễn Đức Thắng', 'Vũ Thu Trang', 'Bùi Anh Khoa', 'Hoàng Gia Bảo'
    ];
    v_cand_positions TEXT[] := ARRAY[
        'Frontend Developer', 'Backend Developer', 'Fullstack Developer', 'Mobile Developer',
        'DevOps Engineer', 'AI Engineer', 'Data Engineer', 'QA Automation'
    ];
    -- CẤP BẬC: HỆ THỐNG CHỈ CÓ INTERN VÀ FRESHER
    v_cand_levels TEXT[] := ARRAY[
        'INTERN', 'FRESHER', 'INTERN', 'FRESHER',
        'INTERN', 'FRESHER', 'INTERN', 'FRESHER'
    ];
    v_cand_topics TEXT[] := ARRAY[
        'HTML/CSS & React Component Lifecycle',
        'Spring Boot, JPA & RESTful Microservices',
        'Next.js Fullstack & API Integration',
        'Flutter State Management & Native Bridge',
        'Docker, CI/CD Pipeline & GitHub Actions',
        'Prompt Engineering & Python AI Integration',
        'SQL Optimization & Data Pipeline ETL',
        'Automation Testing with Playwright & JUnit'
    ];
    v_cand_counts INT[] := ARRAY[38, 42, 35, 45, 40, 32, 48, 36];

    v_c_idx INT;
    v_sess_idx INT;
    v_sess_id UUID;
    v_sess_status TEXT;
    v_sess_mode TEXT;
    v_sess_stage TEXT;
    v_sess_created TIMESTAMPTZ;
    v_sess_started TIMESTAMPTZ;
    v_sess_ended TIMESTAMPTZ;
    v_days_ago INT;
    v_duration_secs INT;

    v_q_id UUID;
    v_ans_id UUID;
    v_rep_id UUID;

    v_tech_score REAL;
    v_prob_score REAL;
    v_comm_score REAL;
    v_focus_score REAL;
    v_attire_score REAL;
    v_overall_score REAL;
    v_recommendation TEXT;

    v_rand_val REAL;
    v_total_interviews INT := 0;
BEGIN
    FOR v_c_idx IN 1..8 LOOP
        FOR v_sess_idx IN 1..v_cand_counts[v_c_idx] LOOP
            v_sess_id := gen_random_uuid();
            v_days_ago := (random() * 85)::INT;
            v_sess_created := NOW() - (v_days_ago || ' days')::INTERVAL - ((random() * 12 + 1) || ' hours')::INTERVAL;
            v_sess_started := v_sess_created + INTERVAL '2 minutes';
            v_duration_secs := (random() * 600 + 900)::INT;
            v_sess_ended := v_sess_started + (v_duration_secs || ' seconds')::INTERVAL;

            -- 75% Video Call, 25% Text Chat
            IF random() < 0.75 THEN
                v_sess_mode := 'VIDEO_CALL';
            ELSE
                v_sess_mode := 'TEXT_CHAT';
            END IF;

            -- 88% COMPLETED, 6% IN_PROGRESS, 6% CANCELLED
            v_rand_val := random();
            IF v_rand_val < 0.88 THEN
                v_sess_status := 'COMPLETED';
                v_sess_stage := 'COMPLETED';
            ELSIF v_rand_val < 0.94 THEN
                v_sess_status := 'IN_PROGRESS';
                v_sess_stage := 'TECHNICAL_CORE';
                v_sess_ended := NULL;
            ELSE
                v_sess_status := 'CANCELLED';
                v_sess_stage := 'GREETING';
                v_sess_ended := v_sess_started + INTERVAL '3 minutes';
            END IF;

            -- Chèn vào bảng INTERVIEW_SESSIONS (Sử dụng level chuẩn: INTERN hoặc FRESHER)
            INSERT INTO interview_sessions (
                id, candidate_id, mode, type, status, position, level, topic,
                duration_minutes, active_modules, current_stage, current_question_index,
                started_at, ended_at, created_at
            ) VALUES (
                v_sess_id,
                v_cand_ids[v_c_idx],
                v_sess_mode,
                'FULL',
                v_sess_status,
                v_cand_positions[v_c_idx],
                v_cand_levels[v_c_idx],
                v_cand_topics[v_c_idx],
                30,
                '["FUNDAMENTALS","PROBLEM_SOLVING","BEHAVIORAL"]',
                v_sess_stage,
                CASE WHEN v_sess_status = 'COMPLETED' THEN 4 ELSE 1 END,
                v_sess_started,
                v_sess_ended,
                v_sess_created
            );

            -- Nếu phiên COMPLETED, chèn câu hỏi, câu trả lời và báo cáo chi tiết
            IF v_sess_status = 'COMPLETED' THEN
                v_tech_score := round((random() * 30 + 65)::NUMERIC, 1);
                v_prob_score := round((random() * 32 + 62)::NUMERIC, 1);
                v_comm_score := round((random() * 28 + 68)::NUMERIC, 1);

                IF v_sess_mode = 'VIDEO_CALL' THEN
                    v_focus_score := round((random() * 20 + 78)::NUMERIC, 1);
                    v_attire_score := round((random() * 15 + 85)::NUMERIC, 1);
                    v_overall_score := round((v_tech_score * 0.45 + v_prob_score * 0.25 + v_comm_score * 0.15 + v_focus_score * 0.075 + v_attire_score * 0.075)::NUMERIC, 1);
                ELSE
                    v_focus_score := 100.0;
                    v_attire_score := 100.0;
                    v_overall_score := round((v_tech_score * 0.50 + v_prob_score * 0.30 + v_comm_score * 0.20)::NUMERIC, 1);
                END IF;

                IF v_overall_score >= 82.0 AND v_tech_score >= 75.0 THEN
                    v_recommendation := 'STRONG_HIRE';
                ELSIF v_overall_score >= 68.0 AND v_tech_score >= 55.0 THEN
                    v_recommendation := 'HIRE';
                ELSIF v_overall_score >= 50.0 THEN
                    v_recommendation := 'TRAIN_MORE';
                ELSE
                    v_recommendation := 'NO_HIRE';
                END IF;

                -- Câu 1: Fundamentals
                v_q_id := gen_random_uuid();
                INSERT INTO interview_questions (id, session_id, content, question_type, order_index, category, is_follow_up, created_at, module, is_reserve)
                VALUES (v_q_id, v_sess_id, 'Hãy giải thích cơ chế cốt lõi và các nguyên lý cơ bản trong ' || v_cand_topics[v_c_idx] || '.', 'TECHNICAL', 0, 'FUNDAMENTALS', FALSE, v_sess_started, 'FUNDAMENTALS', FALSE);

                v_ans_id := gen_random_uuid();
                INSERT INTO interview_answers (id, question_id, transcript_text, duration_seconds, score, feedback, suggested_answer, answered_at)
                VALUES (v_ans_id, v_q_id, 'Ứng viên nắm được các khái niệm nền tảng trọng tâm, hiểu bản chất luồng dữ liệu theo tiêu chuẩn cấp bậc ' || v_cand_levels[v_c_idx] || '.', 75, v_tech_score, 'Nắm chắc kiến thức lý thuyết cơ bản và diễn đạt mạch lạc.', 'Cần tự tin hơn và đưa thêm ví dụ thực hành cụ thể.', v_sess_started + INTERVAL '2 minutes');

                -- Câu 2: Technical Deep Dive
                v_q_id := gen_random_uuid();
                INSERT INTO interview_questions (id, session_id, content, question_type, order_index, category, is_follow_up, created_at, module, is_reserve)
                VALUES (v_q_id, v_sess_id, 'Bạn tiếp cận và tối ưu mã nguồn như thế nào khi gặp vấn đề về hiệu năng trong dự án?', 'TECHNICAL', 1, 'DEEP_DIVE', FALSE, v_sess_started + INTERVAL '3 minutes', 'FUNDAMENTALS', FALSE);

                v_ans_id := gen_random_uuid();
                INSERT INTO interview_answers (id, question_id, transcript_text, duration_seconds, score, feedback, suggested_answer, answered_at)
                VALUES (v_ans_id, v_q_id, 'Em phân tích log, kiểm tra các thao tác lặp không cần thiết và tối ưu thuật toán xử lý dữ liệu.', 85, v_tech_score - 2, 'Có tư duy tối ưu mã nguồn tốt và biết cách phân tích nguyên nhân.', 'Nên tìm hiểu thêm về cấu trúc dữ liệu nâng cao.', v_sess_started + INTERVAL '5 minutes');

                -- Câu 3: Problem Solving
                v_q_id := gen_random_uuid();
                INSERT INTO interview_questions (id, session_id, content, question_type, order_index, category, is_follow_up, created_at, module, is_reserve)
                VALUES (v_q_id, v_sess_id, 'Tình huống: Khi gặp một bug khó tái hiện trên môi trường thực tế, các bước xử lý của bạn là gì?', 'SITUATIONAL', 2, 'PROBLEM_SOLVING', FALSE, v_sess_started + INTERVAL '7 minutes', 'PROBLEM_SOLVING', FALSE);

                v_ans_id := gen_random_uuid();
                INSERT INTO interview_answers (id, question_id, transcript_text, duration_seconds, score, feedback, suggested_answer, answered_at)
                VALUES (v_ans_id, v_q_id, 'Em sẽ rà soát log hệ thống, tái hiện từng bước biên (edge cases) và nhờ đồng nghiệp hỗ trợ pair-debugging.', 90, v_prob_score, 'Tư duy bóc tách vấn đề khoa học, không lúng túng.', 'Cần bổ sung thêm unit test để chặn hồi quy bug.', v_sess_started + INTERVAL '10 minutes');

                -- Câu 4: Behavioral
                v_q_id := gen_random_uuid();
                INSERT INTO interview_questions (id, session_id, content, question_type, order_index, category, is_follow_up, created_at, module, is_reserve)
                VALUES (v_q_id, v_sess_id, 'Khi được giao một task sử dụng công nghệ hoàn toàn mới với thời hạn gấp, bạn phân bổ thời gian ra sao?', 'BEHAVIORAL', 3, 'BEHAVIORAL', FALSE, v_sess_started + INTERVAL '12 minutes', 'BEHAVIORAL', FALSE);

                v_ans_id := gen_random_uuid();
                INSERT INTO interview_answers (id, question_id, transcript_text, duration_seconds, score, feedback, suggested_answer, answered_at)
                VALUES (v_ans_id, v_q_id, 'Em dành 20% thời gian đọc tài liệu chính thức, làm PoC nhanh 30% và 50% còn lại triển khai tính năng chính.', 70, v_comm_score, 'Có phương pháp tự học tốt, biết cân đối thời gian thực tế.', 'Rất phù hợp với tiêu chí tuyển dụng vị trí ' || v_cand_levels[v_c_idx] || '.', v_sess_started + INTERVAL '15 minutes');

                -- Báo cáo đánh giá INTERVIEW_REPORTS (Schema V29)
                v_rep_id := gen_random_uuid();
                INSERT INTO interview_reports (
                    id, session_id, overall_score, technical_score, problem_solving_score,
                    communication_score, confidence_score, focus_score, attire_score, cv_score,
                    cv_match_details, recommendation, strengths, weaknesses, overall_summary,
                    star_breakdown, action_plan, technical_details, technical_tip,
                    problem_solving_details, problem_solving_tip, communication_details, communication_tip,
                    focus_details, focus_tip, attire_details, attire_tip, evaluated_at
                ) VALUES (
                    v_rep_id,
                    v_sess_id,
                    v_overall_score,
                    v_tech_score,
                    v_prob_score,
                    v_comm_score,
                    v_comm_score + 2.0,
                    v_focus_score,
                    v_attire_score,
                    round((random() * 15 + 78)::NUMERIC, 1),
                    'Hồ sơ năng lực khớp ' || round((random() * 15 + 78)::NUMERIC, 0) || '% với yêu cầu vị trí ' || v_cand_positions[v_c_idx] || ' (' || v_cand_levels[v_c_idx] || ')',
                    v_recommendation,
                    '["Nắm chắc các nguyên lý cốt lõi của ' || v_cand_positions[v_c_idx] || '", "Tư duy phản xạ logic và tinh thần học hỏi tốt"]',
                    '["Cần rèn luyện thêm khả năng giải quyết bài toán tình huống thực tế", "Luyện tập diễn đạt súc tích hơn theo cấu trúc STAR"]',
                    'Ứng viên ' || v_cand_names[v_c_idx] || ' thể hiện sự chuẩn bị tốt cho vị trí ' || v_cand_positions[v_c_idx] || ' (' || v_cand_levels[v_c_idx] || '). Thể hiện tiềm năng phát triển nhanh trong môi trường doanh nghiệp.',
                    '["Situation: Được giao xử lý bài toán trong ' || v_cand_topics[v_c_idx] || '", "Task: Cần tìm ra giải pháp phù hợp với thời gian ngắn", "Action: Nghiên cứu tài liệu, xây dựng giải pháp và kiểm thử cẩn thận", "Result: Hoàn thành đúng yêu cầu và hiểu sâu bản chất công nghệ"]',
                    '["Bước 1: Ôn tập các bộ thẻ Flashcard về công nghệ cốt lõi", "Bước 2: Hoàn thành bài Quiz kiểm tra kiến thức", "Bước 3: Thực hành làm thêm các bài tập tình huống thực tế"]',
                    '["Nắm chắc các khái niệm nền tảng chuyên môn của vị trí ' || v_cand_positions[v_c_idx] || '.", "Khả năng liên hệ kiến thức với các bài toán cơ bản tự tin."]',
                    'Tiếp tục đào sâu vào thực hành để nâng cao tốc độ giải quyết bài toán.',
                    '["Tiếp cận bài toán có phương pháp, biết phân tách vấn đề.", "Tư duy logic khá tốt, phản xạ nhanh trước các gợi ý."]',
                    'Rèn luyện thêm kỹ năng xử lý các trường hợp biên (edge cases).',
                    '["Trình bày tự tin, rõ ràng và mạch lạc trong suốt buổi phỏng vấn.", "Cấu trúc câu trả lời logic, tập trung đúng vào trọng tâm câu hỏi."]',
                    'Phát huy phong thái tự tin và duy trì ngôn ngữ cơ thể tích cực.',
                    CASE WHEN v_sess_mode = 'VIDEO_CALL' THEN '["Duy trì giao tiếp bằng mắt trực diện với camera tự nhiên, ổn định.", "Ít đảo mắt hoặc phân tâm bởi các yếu tố bên ngoài."]' ELSE '[]' END,
                    CASE WHEN v_sess_mode = 'VIDEO_CALL' THEN 'Tiếp tục duy trì cự ly ngồi và góc nhìn màn hình chuẩn mực như hiện tại.' ELSE NULL END,
                    CASE WHEN v_sess_mode = 'VIDEO_CALL' THEN '["Trang phục lịch sự, chỉnh chu phù hợp với môi trường công nghệ chuyên nghiệp.", "Tư thế ngồi thẳng thắn, góc máy quay ngang tầm mắt, đủ sáng."]' ELSE '[]' END,
                    CASE WHEN v_sess_mode = 'VIDEO_CALL' THEN 'Tác phong chuyên nghiệp này tạo ấn tượng ban đầu rất tốt với nhà tuyển dụng.' ELSE NULL END,
                    v_sess_ended
                );
            END IF;

            v_total_interviews := v_total_interviews + 1;
        END LOOP;

        RAISE NOTICE 'Đã tạo xong ứng viên: % (%) cấp bậc % với % phiên phỏng vấn.', v_cand_names[v_c_idx], v_cand_positions[v_c_idx], v_cand_levels[v_c_idx], v_cand_counts[v_c_idx];
    END LOOP;

    RAISE NOTICE '>>> HOÀN TẤT! Đã nạp thành công 8 Ứng viên và % Phiên phỏng vấn vào các bảng có sẵn.', v_total_interviews;
END $$;
