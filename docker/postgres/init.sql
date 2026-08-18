-- Khởi tạo database devready_db và kích hoạt extension UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Log thông báo khởi tạo thành công
DO $$
BEGIN
    RAISE NOTICE 'devReady PostgreSQL Database initialized with UUID extensions.';
END $$;
