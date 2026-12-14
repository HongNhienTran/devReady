-- Bổ sung thêm 1 JD mẫu cho mỗi vị trí (tổng 2 JD/vị trí = 16 JD mẫu)
INSERT INTO sample_jds (title, position, level, core_skills, bonus_skills, content, is_active)
SELECT v.title, v.position, v.level, v.core_skills, v.bonus_skills, v.content, true
FROM (
    VALUES
        (
            'Frontend Developer (Next.js / Tailwind CSS)',
            'FRONTEND_DEVELOPER',
            'FRESHER',
            'React, Next.js, TypeScript, Tailwind CSS, RESTful API, Git',
            'React Query, Zustand, Responsive Design, SEO, Jest',
            'Tuyển dụng Fresher Frontend Developer tham gia phát triển giao diện web hiện đại với Next.js, TypeScript và Tailwind CSS. Yêu cầu nắm vững SSR/CSR, quản lý state, tối ưu hiệu năng render và làm việc chặt chẽ với Backend qua RESTful API.'
        ),
        (
            'Backend Developer (Node.js / NestJS / PostgreSQL)',
            'BACKEND_DEVELOPER',
            'FRESHER',
            'Node.js, TypeScript, NestJS, PostgreSQL, Redis, RESTful API, Docker',
            'JWT, Microservices, Unit Test, Message Queue, CI/CD',
            'Tham gia xây dựng và bảo trì hệ thống API hiệu năng cao sử dụng NestJS/TypeScript và PostgreSQL. Thiết kế schema dữ liệu, tối ưu truy vấn SQL, áp dụng Redis caching và đảm bảo bảo mật xác thực JWT.'
        ),
        (
            'Fullstack Developer (Java Spring Boot & React)',
            'FULLSTACK_DEVELOPER',
            'INTERN',
            'Java, Spring Boot, React, TypeScript, SQL, Git',
            'Docker, Tailwind CSS, Spring Data JPA, RESTful API',
            'Cơ hội thực tập Fullstack Developer phát triển tính năng end-to-end từ Backend Java Spring Boot đến giao diện React/TypeScript. Thực hành thiết kế REST API, làm việc với CSDL quan hệ và triển khai qua Docker.'
        ),
        (
            'Mobile Developer (Kotlin Android / Jetpack Compose)',
            'MOBILE_DEVELOPER',
            'FRESHER',
            'Kotlin, Android SDK, Jetpack Compose, MVVM, Retrofit, Git',
            'Coroutines, Flow, Room DB, Firebase, Unit Test',
            'Phát triển ứng dụng Android native sử dụng Kotlin và Jetpack Compose theo kiến trúc MVVM. Yêu cầu biết xử lý bất đồng bộ với Coroutines/Flow, kết nối REST API bằng Retrofit và tối ưu trải nghiệm người dùng.'
        ),
        (
            'DevOps / SRE Engineer (Kubernetes / Terraform / AWS)',
            'DEVOPS_ENGINEER',
            'FRESHER',
            'Linux, Docker, Kubernetes, GitHub Actions, Nginx, Networking',
            'Terraform, AWS, Prometheus, Grafana, Bash Scripting',
            'Vận hành và tự động hóa quy trình CI/CD trên nền tảng Docker và Kubernetes. Cấu hình reverse proxy Nginx, giám sát log/metrics hệ thống với Prometheus & Grafana và quản lý hạ tầng cloud.'
        ),
        (
            'Data Engineer (Apache Spark / Kafka / Data Warehouse)',
            'DATA_ENGINEER',
            'FRESHER',
            'Python, SQL, Apache Spark, Kafka, PostgreSQL, ETL',
            'Airflow, dbt, BigQuery, Docker, Data Modeling',
            'Xây dựng luồng xử lý dữ liệu batch và streaming bằng Python, Apache Spark và Kafka. Thiết kế mô hình dữ liệu Data Warehouse (Star Schema), viết SQL tối ưu và đảm bảo chất lượng dữ liệu đầu ra.'
        ),
        (
            'AI Engineer (RAG / Vector Database / Spring AI)',
            'AI_ENGINEER',
            'FRESHER',
            'Python, LLM, RAG, pgvector, Embeddings, FastAPI, Prompt Engineering',
            'ONNX, HuggingFace, LangChain, Docker, Evaluation',
            'Phát triển hệ thống AI ứng dụng RAG (Retrieval-Augmented Generation) kết hợp Vector Database (pgvector) và mô hình ngôn ngữ lớn. Tối ưu embedding, chunking văn bản, giảm hallucination và đánh giá độ chính xác phản hồi.'
        ),
        (
            'QA / Automation Tester (Selenium / API Testing / JMeter)',
            'QA_AUTOMATION',
            'INTERN',
            'Test Case, Manual Testing, Selenium, Postman, SQL, Bug Tracking',
            'JMeter, Cypress, Git, CI/CD, Agile/Scrum',
            'Tham gia kiểm thử chức năng web/API cho hệ thống phần mềm. Thiết kế test case chi tiết, kiểm thử API với Postman, viết kịch bản automation cơ bản với Selenium và truy vấn SQL kiểm tra dữ liệu.'
        )
) AS v(title, position, level, core_skills, bonus_skills, content)
WHERE NOT EXISTS (
    SELECT 1 FROM sample_jds s WHERE LOWER(s.title) = LOWER(v.title)
);
