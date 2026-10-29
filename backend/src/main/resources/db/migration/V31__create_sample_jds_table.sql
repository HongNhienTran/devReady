-- ==============================================================================
-- devReady Migration V31: Tạo bảng sample_jds quản lý JD mẫu cho ứng viên & Admin
-- ==============================================================================

CREATE TABLE IF NOT EXISTS sample_jds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    position VARCHAR(64) NOT NULL,
    level VARCHAR(32) NOT NULL DEFAULT 'ALL',
    core_skills TEXT NOT NULL,
    bonus_skills TEXT,
    content TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_sample_jds_position_level ON sample_jds(position, level);
CREATE INDEX IF NOT EXISTS idx_sample_jds_is_active ON sample_jds(is_active);

-- Khởi tạo 8 JD mẫu mặc định bao phủ toàn bộ 8 vị trí phỏng vấn trên hệ thống
INSERT INTO sample_jds (title, position, level, core_skills, bonus_skills, content, is_active)
VALUES
(
    'Frontend Developer (ReactJS / TypeScript)',
    'FRONTEND_DEVELOPER',
    'ALL',
    'HTML5/CSS3, JavaScript (ES6+), TypeScript, ReactJS, RESTful API',
    'TailwindCSS, Zustand/Redux, Git, Responsive UI',
    E'Vị trí: Intern/Fresher Frontend Developer (ReactJS, TypeScript, HTML5/CSS3, TailwindCSS, RESTful API).\n- Phát triển giao diện web responsive, tối ưu trải nghiệm người dùng và hiệu năng hiển thị.\n- Nắm vững JavaScript (ES6+), React Hooks, quản lý state, bất đồng bộ (Promise/Async-Await) và tích hợp REST API.\n- Biết sử dụng Git cơ bản, có tư duy clean code và chủ động học hỏi công nghệ mới.',
    TRUE
),
(
    'Backend Developer (Java Spring Boot / SQL)',
    'BACKEND_DEVELOPER',
    'ALL',
    'Java, OOP, Spring Boot, RESTful API, PostgreSQL/MySQL, JPA/Hibernate',
    'Redis, Docker, Spring Security/JWT, Git',
    E'Vị trí: Intern/Fresher Backend Developer (Java, Spring Boot, RESTful API, SQL/PostgreSQL, JPA/Hibernate).\n- Tham gia xây dựng và bảo trì hệ thống API phía server, thiết kế cơ sở dữ liệu quan hệ và tối ưu truy vấn SQL.\n- Nắm chắc lập trình hướng đối tượng (OOP), cấu trúc dữ liệu, xác thực JWT/Spring Security cơ bản và xử lý ngoại lệ.\n- Hiểu biết về Git, Docker hoặc Redis caching cơ bản là điểm cộng.',
    TRUE
),
(
    'Fullstack Developer (React & Node.js / Spring Boot)',
    'FULLSTACK_DEVELOPER',
    'ALL',
    'ReactJS, TypeScript, Node.js/Spring Boot, SQL, RESTful API',
    'Docker, Git, Authentication/JWT, TailwindCSS',
    E'Vị trí: Intern/Fresher Fullstack Developer (ReactJS, TypeScript, Node.js/Spring Boot, PostgreSQL, RESTful API).\n- Phát triển tính năng trọn vẹn từ giao diện người dùng (Frontend) đến xử lý nghiệp vụ và cơ sở dữ liệu (Backend).\n- Nắm vững thiết kế REST API, xác thực phân quyền, quản lý state phía client và truy vấn SQL.\n- Có kinh nghiệm làm đồ án/dự án thực tế, sử dụng thành thạo Git và kỹ năng debug tốt.',
    TRUE
),
(
    'Mobile Developer (Flutter / React Native)',
    'MOBILE_DEVELOPER',
    'ALL',
    'Flutter/React Native, Dart/TypeScript, RESTful API, State Management',
    'Firebase, Local Storage, Mobile UI/UX, Git',
    E'Vị trí: Intern/Fresher Mobile Developer (Flutter/React Native, RESTful API, State Management, Mobile UI/UX).\n- Phát triển ứng dụng di động đa nền tảng trên iOS và Android, đảm bảo giao diện mượt mà trên nhiều kích thước màn hình.\n- Nắm vững vòng đời ứng dụng (Lifecycle), quản lý trạng thái, xử lý bất đồng bộ, lưu trữ cục bộ và kết nối API.\n- Có tư duy tối ưu hiệu năng render và xử lý lỗi mạng trên thiết bị di động.',
    TRUE
),
(
    'DevOps / Cloud Engineer (Docker / CI-CD / Linux)',
    'DEVOPS_ENGINEER',
    'ALL',
    'Linux, Docker, CI/CD, GitHub Actions/GitLab CI, Networking',
    'AWS/GCP cơ bản, Nginx, Bash/Python Scripting, Monitoring',
    E'Vị trí: Intern/Fresher DevOps / Cloud Engineer (Linux, Docker, CI/CD, GitHub Actions/GitLab CI, AWS/Cloud cơ bản).\n- Hỗ trợ đóng gói ứng dụng bằng Docker, thiết lập luồng CI/CD tự động hóa build/test/deploy.\n- Nắm vững quản trị hệ điều hành Linux, mạng máy tính (TCP/IP, DNS, HTTP/HTTPS, Nginx) và Bash/Python scripting.\n- Có hiểu biết cơ bản về giám sát hệ thống (Monitoring/Logging) và bảo mật hạ tầng.',
    TRUE
),
(
    'Data Engineer (SQL / Python / ETL Pipeline)',
    'DATA_ENGINEER',
    'ALL',
    'SQL nâng cao, Python, ETL/ELT Pipeline, PostgreSQL, Data Modeling',
    'Pandas/PySpark, Airflow, Data Warehouse, Docker',
    E'Vị trí: Intern/Fresher Data Engineer (SQL, Python, ETL/ELT Pipeline, Data Modeling, PostgreSQL/Data Warehouse).\n- Xây dựng luồng thu thập, làm sạch và chuẩn hóa dữ liệu (ETL/ELT) phục vụ phân tích và báo cáo.\n- Thành thạo truy vấn SQL (Join, Window Functions, Indexing) và xử lý dữ liệu với Python (Pandas/PySpark cơ bản).\n- Hiểu khái niệm Data Warehouse, thiết kế bảng dữ liệu (Star/Snowflake Schema) và lập lịch tác vụ.',
    TRUE
),
(
    'AI / Machine Learning Engineer (Python / LLM)',
    'AI_ENGINEER',
    'ALL',
    'Python, Machine Learning, Deep Learning, NLP/LLM, FastAPI',
    'PyTorch/Scikit-learn, RAG, Prompt Engineering, Docker',
    E'Vị trí: Intern/Fresher AI / Machine Learning Engineer (Python, Machine Learning, Deep Learning, LLM/RAG, FastAPI).\n- Nghiên cứu, huấn luyện/tinh chỉnh mô hình học máy hoặc tích hợp LLM/RAG vào sản phẩm thực tế.\n- Nắm vững nền tảng xác suất thống kê, tiền xử lý dữ liệu, đánh giá mô hình (Precision/Recall/F1) và Python.\n- Biết triển khai mô hình qua REST API (FastAPI/Docker) và tối ưu độ trễ suy luận.',
    TRUE
),
(
    'QA / Automation Tester (Testing / Playwright / API)',
    'QA_AUTOMATION',
    'ALL',
    'Test Case Design, Manual Testing, API Testing (Postman), SQL',
    'Playwright/Selenium, Cypress, Jira, Bug Tracking',
    E'Vị trí: Intern/Fresher QA / Automation Tester (Manual & Automation Testing, Test Case, Postman API, Playwright/Selenium).\n- Phân tích yêu cầu, thiết kế kịch bản kiểm thử (Test Case), thực thi kiểm thử giao diện và API (Postman).\n- Viết kịch bản kiểm thử tự động cơ bản với Playwright/Selenium hoặc Cypress, quản lý lỗi trên Jira.\n- Nắm vững quy trình kiểm thử phần mềm (STLC), truy vấn SQL cơ bản để đối chiếu dữ liệu.',
    TRUE
);

