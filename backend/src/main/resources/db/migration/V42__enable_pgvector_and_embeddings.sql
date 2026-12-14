-- Kích hoạt pgvector cho tìm kiếm ngữ nghĩa không gian vector
CREATE EXTENSION IF NOT EXISTS vector;

-- Cột embedding 384 chiều (paraphrase-multilingual-MiniLM-L12-v2) cho Ngân hàng câu hỏi phỏng vấn
ALTER TABLE interview_question_bank
    ADD COLUMN IF NOT EXISTS embedding vector(384);

CREATE INDEX IF NOT EXISTS idx_question_bank_embedding_hnsw
    ON interview_question_bank
    USING hnsw (embedding vector_cosine_ops);

-- Cột embedding 384 chiều cho JD mẫu (hỗ trợ gợi ý vị trí & so khớp ngữ nghĩa)
ALTER TABLE sample_jds
    ADD COLUMN IF NOT EXISTS embedding vector(384);

CREATE INDEX IF NOT EXISTS idx_sample_jds_embedding_hnsw
    ON sample_jds
    USING hnsw (embedding vector_cosine_ops);
