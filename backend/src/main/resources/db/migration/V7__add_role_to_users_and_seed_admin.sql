-- Flyway Migration: V7__add_role_to_users_and_seed_admin.sql
-- Thêm cột role vào bảng users và khởi tạo tài khoản demo

-- 1. Thêm cột role nếu chưa tồn tại
ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(50) NOT NULL DEFAULT 'CANDIDATE';

-- 2. Khởi tạo tài khoản Candidate Demo (candidate@devready.com / password123) nếu chưa có
DO $$
DECLARE
    candidate_user_id UUID := 'fae93b16-43cb-4659-9f66-1c251433b9f3';
    admin_user_id UUID := 'e1a3b5c7-8901-4234-5678-9abcdef01234';
BEGIN
    -- Candidate
    IF NOT EXISTS (SELECT 1 FROM users WHERE email = 'candidate@devready.com') THEN
        INSERT INTO users (id, email, password_hash, full_name, status, role, created_at, updated_at)
        VALUES (
            candidate_user_id,
            'candidate@devready.com',
            '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW', -- password123
            'Nguyễn Văn Ứng Viên',
            'ACTIVE',
            'CANDIDATE',
            NOW(),
            NOW()
        );

        INSERT INTO candidates (id, phone, career_goal, position_goal)
        VALUES (
            candidate_user_id,
            '0901234567',
            'SOFTWARE_ENGINEERING',
            'BACKEND_DEVELOPER'
        ) ON CONFLICT (id) DO NOTHING;
    END IF;

    -- Admin
    IF NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@devready.com') THEN
        INSERT INTO users (id, email, password_hash, full_name, status, role, created_at, updated_at)
        VALUES (
            admin_user_id,
            'admin@devready.com',
            '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW', -- password123
            'Hệ Thống Admin',
            'ACTIVE',
            'ADMIN',
            NOW(),
            NOW()
        );

        INSERT INTO admins (id)
        VALUES (admin_user_id) ON CONFLICT (id) DO NOTHING;
    END IF;
END $$;
