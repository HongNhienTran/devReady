-- ==============================================================================
-- V21: Create AI Training Samples and Benchmark Job Descriptions Knowledge Base
-- ==============================================================================

-- 1. Table: ml_training_samples (Tập dữ liệu mẫu phân loại nghề nghiệp KNN Classifier)
CREATE TABLE IF NOT EXISTS ml_training_samples (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    label VARCHAR(100) NOT NULL,
    category VARCHAR(50),
    keywords TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ml_training_samples_category ON ml_training_samples(category);

-- 2. Table: benchmark_jds (Ngân hàng mô tả công việc chuẩn hóa Benchmark JD Context Bank)
CREATE TABLE IF NOT EXISTS benchmark_jds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    position_category VARCHAR(50) NOT NULL UNIQUE,
    title_template VARCHAR(255) NOT NULL,
    default_tech_stack VARCHAR(500) NOT NULL,
    template_content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_benchmark_jds_position_category ON benchmark_jds(position_category);

-- ==============================================================================
-- SEED DATA: ml_training_samples
-- ==============================================================================
INSERT INTO ml_training_samples (label, category, keywords)
VALUES 
(
    'Java Backend Developer', 
    'BACKEND', 
    'java, spring boot, spring mvc, hibernate, jpa, mysql, postgresql, oracle, sql, rest api, oop, git, github, maven, gradle, database, backend, microservices, docker, data structure, algorithm, lập trình java, cơ sở dữ liệu, phát triển backend'
),
(
    'Frontend Developer', 
    'FRONTEND', 
    'javascript, typescript, html, css, html5, css3, react js, react, vue js, vue, angular js, angular, next js, nuxt js, bootstrap, tailwind, tailwind css, responsive, ajax, json, rest api, frontend, ui ux, sass, webpack, npm, lập trình web, giao diện, phát triển frontend'
),
(
    'Python / AI / Data Engineer', 
    'DATA_AI', 
    'python, machine learning, deep learning, pandas, numpy, matplotlib, scikit learn, tensorflow, pytorch, keras, sql, data analyst, data science, data visualization, jupyter notebook, ai, nlp, computer vision, opencv, git, phân tích dữ liệu, trí tuệ nhân tạo, học máy'
),
(
    'QA/QC / Software Tester', 
    'QA_QC', 
    'testing, tester, qa, qc, manual test, automation test, selenium, junit, testng, cucumber, test case, test plan, bug, jira, trello, postman, api testing, sql, regression testing, performance testing, kiểm thử phần mềm, viết testcase, kiểm thử tự động'
),
(
    'Mobile App Developer', 
    'MOBILE', 
    'dart, flutter, kotlin, java, swift, objective c, react native, android studio, xcode, mobile developer, ios, android, app development, sqlite, rest api, firebase, sdk, git, lập trình di động, phát triển app'
),
(
    'DevOps / Cloud Engineer', 
    'DEVOPS', 
    'docker, kubernetes, k8s, ci/cd, jenkins, github actions, gitlab ci, aws, azure, gcp, terraform, ansible, linux, nginx, prometheus, grafana, helm, shell scripting, bash, cloud computing'
)
ON CONFLICT DO NOTHING;

-- ==============================================================================
-- SEED DATA: benchmark_jds
-- ==============================================================================
INSERT INTO benchmark_jds (position_category, title_template, default_tech_stack, template_content)
VALUES
(
    'BACKEND',
    'VỊ TRÍ: KỸ SƯ PHÁT TRIỂN BACKEND ({{LEVEL_UPPER}})',
    'Java, Spring Boot, Spring Data JPA, PostgreSQL, MySQL, RESTful API',
    'VỊ TRÍ: KỸ SƯ PHÁT TRIỂN BACKEND ({{LEVEL_UPPER}})

1. TỔNG QUAN VAI TRÒ (JOB SUMMARY):
Chúng tôi đang tìm kiếm Kỹ sư Backend ở cấp bậc {{LEVEL}} tham gia phát triển hệ thống backend xử lý dữ liệu tin cậy, hiệu năng cao và mở rộng linh hoạt. Ứng viên sẽ trực tiếp xây dựng các dịch vụ backend phục vụ hàng ngàn người dùng hoạt động đồng thời, phối hợp chặt chẽ cùng đội ngũ Frontend, QA và Product Owner theo quy trình Agile/Scrum.

2. KỸ NĂNG CHUYÊN MÔN BẮT BUỘC (REQUIRED CORE SKILLS):
- Thành thạo ngôn ngữ lập trình Backend cốt lõi và hệ sinh thái: {{TECH_STACK}}.
- Nắm vững kiến trúc ứng dụng: Phân tầng Layered Architecture, Clean Architecture hoặc Microservices cơ bản.
- Thiết kế và triển khai RESTful API chuẩn mực, xử lý ngoại lệ toàn cục (Global Exception Handling), xác thực và phân quyền (JWT, Spring Security / OAuth2).
- Thành thạo cơ sở dữ liệu quan hệ (PostgreSQL, MySQL, Oracle): Thiết kế ERD, viết câu truy vấn SQL tối ưu hóa chỉ mục Index, giao dịch ACID, cơ chế ORM (Hibernate / JPA).
- Sử dụng thành thạo Git workflow (feature branching, pull request, merge conflict).

3. KỸ NĂNG KHUYẾN KHÍCH & ĐIỂM CỘNG (BONUS / PREFERRED SKILLS):
- Kinh nghiệm với giải pháp Caching bộ nhớ đệm phân tán Redis để tối ưu tốc độ phản hồi.
- Hiểu biết về Message Broker: RabbitMQ hoặc Apache Kafka trong kiến trúc hướng sự kiện (Event-Driven).
- Kiến thức về Containerization với Docker, Docker Compose và cơ bản về CI/CD pipeline (GitHub Actions).
- Kỹ năng viết kiểm thử tự động: Unit Test, Mockito, JUnit để đảm bảo độ tin cậy của mã nguồn.

4. TRÁCH NHIỆM & KẾT QUẢ ĐẦU RA (KEY RESPONSIBILITIES & DELIVERABLES):
- Phân tích yêu cầu nghiệp vụ và mô hình hóa cơ sở dữ liệu quan hệ tối ưu.
- Phát triển các API endpoints đạt chuẩn RESTful, có tài liệu Swagger / OpenAPI rõ ràng.
- Tham gia đánh giá mã nguồn (Code Review), tối ưu hóa hiệu năng câu truy vấn cơ sở dữ liệu.
- Chủ động xử lý lỗi, viết Unit Test cho các luồng xử lý quan trọng và tài liệu hóa giải pháp kỹ thuật.'
),
(
    'FRONTEND',
    'VỊ TRÍ: KỸ SƯ PHÁT TRIỂN FRONTEND ({{LEVEL_UPPER}})',
    'TypeScript, JavaScript, React.js, Next.js, HTML5, CSS3, Tailwind CSS, Redux Toolkit',
    'VỊ TRÍ: KỸ SƯ PHÁT TRIỂN FRONTEND ({{LEVEL_UPPER}})

1. TỔNG QUAN VAI TRÒ (JOB SUMMARY):
Chúng tôi tìm kiếm Kỹ sư Frontend ở cấp bậc {{LEVEL}} chịu trách nhiệm xây dựng giao diện ứng dụng web hiện đại, mượt mà, thân thiện với người dùng và tối ưu trải nghiệm (UI/UX). Ứng viên sẽ phối hợp với UI/UX Designer và Backend team để biến bản thiết kế Figma thành sản phẩm hoàn chỉnh và kết nối API liền mạch.

2. KỸ NĂNG CHUYÊN MÔN BẮT BUỘC (REQUIRED CORE SKILLS):
- Thành thạo công nghệ Frontend hiện đại: {{TECH_STACK}}.
- Nắm vững kiến trúc Component, React Hooks (useState, useEffect, useMemo, useCallback), Custom Hooks và Life-cycle.
- Thành thạo quản lý trạng thái ứng dụng (State Management) với Redux Toolkit, Zustand hoặc React Context API.
- Kỹ năng thiết kế giao diện thích ứng đa màn hình (Responsive Design) với Tailwind CSS, CSS Flexbox/Grid.
- Nắm vững cách tích hợp RESTful API với Axios / Fetch, xử lý trạng thái Loading, Error, Pagination và Caching dữ liệu (React Query / TanStack Query).
- Nền tảng vững chắc về TypeScript: Types, Interfaces, Generics giúp kiểm soát lỗi chặt chẽ từ thời điểm biên dịch.

3. KỸ NĂNG KHUYẾN KHÍCH & ĐIỂM CỘNG (BONUS / PREFERRED SKILLS):
- Kinh nghiệm với Server-Side Rendering (SSR) và Static Site Generation (SSG) trên Next.js.
- Hiểu biết về tối ưu hóa hiệu năng Frontend: Lazy loading, Code splitting, Web Vitals, Bundle Analyzer.
- Biết viết Unit Testing cho Component với Jest và React Testing Library.
- Kỹ năng sử dụng Git, tạo Pull Request và trao đổi giải pháp trên GitHub/GitLab.

4. TRÁCH NHIỆM & KẾT QUẢ ĐẦU RA (KEY RESPONSIBILITIES & DELIVERABLES):
- Triển khai giao diện pixel-perfect từ bản thiết kế Figma / Adobe XD.
- Tích hợp các RESTful API từ Backend, đảm bảo xử lý lỗi và phản hồi mượt mà cho người dùng.
- Tối ưu hóa tốc độ tải trang, trải nghiệm trên thiết bị di động và tính tương thích trình duyệt.'
),
(
    'FULLSTACK',
    'VỊ TRÍ: KỸ SƯ PHẦN MỀM FULLSTACK ({{LEVEL_UPPER}})',
    'React.js, Next.js, TypeScript, Java/Node.js, Spring Boot, PostgreSQL, Docker, REST API',
    'VỊ TRÍ: KỸ SƯ PHẦN MỀM FULLSTACK ({{LEVEL_UPPER}})

1. TỔNG QUAN VAI TRÒ (JOB SUMMARY):
Tuyển dụng Kỹ sư Fullstack ({{LEVEL}}) có khả năng làm chủ cả hai đầu cầu phát triển: Giao diện người dùng hiện đại và hệ thống dịch vụ backend vững chắc.

2. KỸ NĂNG CHUYÊN MÔN BẮT BUỘC (REQUIRED CORE SKILLS):
- Công nghệ chủ đạo: {{TECH_STACK}}.
- Frontend: React / Next.js, TypeScript, Tailwind CSS, State Management, Responsive Web Design.
- Backend: Xây dựng RESTful API với Spring Boot / Express / NestJS, cấu trúc phân tầng, bảo mật JWT.
- Cơ sở dữ liệu: Thiết kế schema, truy vấn SQL tối ưu hóa trên PostgreSQL hoặc MySQL.
- Khả năng tích hợp trọn vẹn (End-to-End Feature Delivery) từ Database -> API -> UI Component.

3. KỸ NĂNG KHUYẾN KHÍCH (BONUS SKILLS):
- Đóng gói ứng dụng với Docker, Docker Compose; triển khai cơ bản lên Cloud (AWS, Vercel, Railway).
- Viết Unit Test và Integration Test.

4. TRÁCH NHIỆM CHÍNH (KEY DELIVERABLES):
- Phát triển tính năng trọn gói End-to-End theo yêu cầu của dự án.
- Đảm bảo chất lượng mã nguồn, hiệu năng tải trang và tính bảo mật của các API endpoints.'
),
(
    'DATA_AI',
    'VỊ TRÍ: KỸ SƯ PYTHON / AI / DATA ENGINEER ({{LEVEL_UPPER}})',
    'Python, Pandas, NumPy, Scikit-learn, PyTorch, SQL, Machine Learning, Data Processing',
    'VỊ TRÍ: KỸ SƯ PYTHON / AI / DATA ENGINEER ({{LEVEL_UPPER}})

1. TỔNG QUAN VAI TRÒ (JOB SUMMARY):
Tuyển dụng Kỹ sư Dữ liệu / Trí tuệ Nhân tạo cấp bậc {{LEVEL}} tham gia xử lý dữ liệu lớn, huấn luyện và tích hợp các mô hình học máy vào sản phẩm thực tế.

2. KỸ NĂNG CHUYÊN MÔN BẮT BUỘC (REQUIRED CORE SKILLS):
- Ngôn ngữ và thư viện trọng tâm: {{TECH_STACK}}.
- Thuần thục xử lý, làm sạch và biến đổi dữ liệu với Pandas, NumPy.
- Nắm vững các thuật toán học máy cổ điển (Supervised / Unsupervised Learning) với Scikit-learn.
- Truy vấn, tổng hợp và phân tích dữ liệu chuyên sâu với SQL.
- Kiến thức về xử lý ngôn ngữ tự nhiên (NLP) hoặc thị giác máy tính (Computer Vision).

3. KỸ NĂNG KHUYẾN KHÍCH (BONUS SKILLS):
- Kinh nghiệm xây dựng API phục vụ mô hình với FastAPI hoặc Flask.
- Hiểu biết về RAG (Retrieval-Augmented Generation), Vector Database (pgvector, ChromaDB) và mô hình ngôn ngữ lớn (LLM, LangChain).
- Sử dụng Git, Docker để containerize mô hình AI.'
),
(
    'MOBILE',
    'VỊ TRÍ: KỸ SƯ PHÁT TRIỂN ỨNG DỤNG DI ĐỘNG ({{LEVEL_UPPER}})',
    'Flutter, Dart, React Native, Kotlin, Swift, REST API, SQLite, Firebase',
    'VỊ TRÍ: KỸ SƯ PHÁT TRIỂN ỨNG DỤNG DI ĐỘNG ({{LEVEL_UPPER}})

1. TỔNG QUAN VAI TRÒ (JOB SUMMARY):
Tuyển dụng Kỹ sư Lập trình Di động cấp bậc {{LEVEL}} phát triển các ứng dụng di động đa nền tảng (iOS & Android) mượt mà, chuẩn trải nghiệm native.

2. KỸ NĂNG CHUYÊN MÔN BẮT BUỘC (REQUIRED CORE SKILLS):
- Thành thạo nền tảng di động: {{TECH_STACK}}.
- Nắm vững State Management (BLoC, Provider, Riverpod hoặc Redux).
- Tích hợp RESTful API, quản lý bộ nhớ đệm cục bộ (SQLite, Hive, SharedPreferences).
- Xử lý mượt mà luồng xác thực người dùng, Push Notification (Firebase Cloud Messaging).
- Thành thạo công cụ phát triển Android Studio, Xcode, quản lý phiên bản với Git.'
),
(
    'DEVOPS',
    'VỊ TRÍ: KỸ SƯ CLOUD & DEVOPS ({{LEVEL_UPPER}})',
    'Docker, Kubernetes, Linux, CI/CD, GitHub Actions, AWS, Terraform, Nginx',
    'VỊ TRÍ: KỸ SƯ CLOUD & DEVOPS ({{LEVEL_UPPER}})

1. TỔNG QUAN VAI TRÒ (JOB SUMMARY):
Tuyển dụng Kỹ sư Vận hành và Đám mây cấp bậc {{LEVEL}} xây dựng hạ tầng tự động hóa, giám sát và đảm bảo tính sẵn sàng cao của hệ thống.

2. KỸ NĂNG BẮT BUỘC (REQUIRED CORE SKILLS):
- Công nghệ cốt lõi: {{TECH_STACK}}.
- Thành thạo quản trị hệ điều hành Linux (Bash script, Networking, Permissions).
- Đóng gói container với Docker, tối ưu hóa multi-stage build.
- Thiết lập và bảo trì đường ống CI/CD tự động (GitHub Actions, GitLab CI hoặc Jenkins).
- Quản trị web server / reverse proxy: Nginx, Apache.'
),
(
    'QA_QC',
    'VỊ TRÍ: CHUYÊN VIÊN KIỂM THỬ PHẦN MỀM QA/QC ({{LEVEL_UPPER}})',
    'Manual Testing, Automation Testing, Selenium, Postman, JUnit, Test Case, Jira, SQL',
    'VỊ TRÍ: CHUYÊN VIÊN KIỂM THỬ PHẦN MỀM QA/QC ({{LEVEL_UPPER}})

1. TỔNG QUAN VAI TRÒ (JOB SUMMARY):
Tuyển dụng Chuyên viên Kiểm thử Phần mềm cấp bậc {{LEVEL}} đảm bảo chất lượng toàn diện của sản phẩm phần mềm trước khi phát hành.

2. KỸ NĂNG BẮT BUỘC (REQUIRED CORE SKILLS):
- Bộ kỹ năng: {{TECH_STACK}}.
- Nắm vững quy trình kiểm thử phần mềm (STLC), vòng đời lỗi (Bug Life Cycle).
- Viết Test Plan, thiết kế Test Cases bao phủ các luồng chức năng, ngoại lệ và biên giá trị.
- Kiểm thử giao diện (UI Testing), kiểm thử API bằng Postman, truy vấn SQL để kiểm tra tính toàn vẹn dữ liệu.
- Sử dụng thành thạo Jira hoặc Trello để quản lý và theo dõi lỗi.'
),
(
    'DEFAULT',
    'VỊ TRÍ: {{POSITION_UPPER}} ({{LEVEL_UPPER}})',
    'OOP, Cấu trúc dữ liệu và giải thuật, RESTful API, Cơ sở dữ liệu SQL, Git',
    'VỊ TRÍ: {{POSITION_UPPER}} ({{LEVEL_UPPER}})

1. TỔNG QUAN VAI TRÒ:
Tuyển dụng vị trí {{POSITION}} ({{LEVEL}}) tham gia thiết kế, phát triển và vận hành các module chức năng của hệ thống phần mềm.

2. KỸ NĂNG BẮT BUỘC:
- Công nghệ yêu cầu: {{TECH_STACK}}.
- Nền tảng tư duy lập trình vững chắc, áp dụng tốt các mẫu thiết kế hướng đối tượng (OOP, Clean Code).
- Kỹ năng làm việc với cơ sở dữ liệu quan hệ (SQL) và trao đổi dữ liệu qua RESTful API.
- Sử dụng thành thạo hệ thống quản lý phiên bản Git trong làm việc nhóm.'
)
ON CONFLICT (position_category) DO NOTHING;
