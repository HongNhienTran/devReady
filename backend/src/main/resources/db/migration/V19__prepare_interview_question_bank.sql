-- ============================================================
-- V19 - Recreate interview_question_bank
-- ============================================================

-- Xóa nguyên bảng cũ
DROP TABLE IF EXISTS public.interview_question_bank;

-- Tạo lại từ đầu
CREATE TABLE public.interview_question_bank (
    id UUID NOT NULL,

    answer_detail text NULL,

    category varchar(100) NOT NULL,

    code_examples text NULL,

    created_at timestamptz(6) NOT NULL,

    external_id varchar(255) NOT NULL,

    question text NOT NULL,


    "source" text NULL,

    tags text NULL,

    target_level varchar(50) NULL,

    target_positions varchar(255) NULL,

    question_type varchar(50) NULL,

    updated_at timestamptz(6) NULL,

    CONSTRAINT interview_question_bank_pkey
        PRIMARY KEY (id),

    CONSTRAINT uk_interview_question_bank_external_id
        UNIQUE (external_id)
);
-- ============================================================
-- Sau migration, cấu trúc mapping sẽ là:
-- interview_question_bank
-- │
-- ├── id                  UUID
-- ├── answer_detail       TEXT
-- ├── category            VARCHAR(100)
-- ├── code_examples       TEXT
-- ├── created_at          TIMESTAMPTZ
-- ├── external_id         VARCHAR(255) UNIQUE
-- ├── question            TEXT
-- ├── question_number     INTEGER
-- ├── source              TEXT
-- ├── tags                TEXT
-- ├── target_level        VARCHAR(50)
-- ├── target_positions     VARCHAR(255)
-- ├── question_type       VARCHAR(50)
-- └── updated_at          TIMESTAMPTZ
-- ============================================================