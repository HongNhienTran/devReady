package com.devready.ai.cv;

import com.devready.ai.entity.BenchmarkJd;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Ngân hàng Mô tả công việc chuẩn hóa theo chuẩn công nghiệp (Benchmark JD Context Bank)
 * Cung cấp văn bản JD chuẩn mực 300 - 500 từ theo Vị trí, Cấp bậc và Tech Stack mục tiêu,
 * giải quyết triệt để vấn đề Ma trận thưa (Sparse Vector Problem) khi ứng viên không nhập JD chi tiết.
 * 
 * Hỗ trợ nạp động từ CSDL (Database) kết hợp bộ nhớ đệm In-Memory và cơ chế dự phòng tĩnh (Fallback).
 */
public class BenchmarkJdBank {

    private static volatile Map<String, BenchmarkJd> cachedTemplates = null;

    /**
     * Nạp dữ liệu bản mẫu JD từ CSDL vào bộ nhớ In-Memory (gọi bởi AiKnowledgeBaseService).
     */
    public static void setLoadedTemplates(Map<String, BenchmarkJd> templates) {
        if (templates != null && !templates.isEmpty()) {
            cachedTemplates = new ConcurrentHashMap<>(templates);
        } else {
            cachedTemplates = null;
        }
    }

    /**
     * Lấy mô tả công việc chuẩn hóa theo Vị trí, Cấp bậc và Tech stack.
     */
    public static String getBenchmarkJd(String position, String level, String userTechStack) {
        String pos = (position == null ? "" : position).toLowerCase();
        String lvl = (level == null ? "Fresher" : level).trim();
        String tech = (userTechStack == null ? "" : userTechStack).trim();

        String category = resolveCategory(pos);

        // 1. Ưu tiên render từ bộ nhớ đệm In-Memory (nạp từ Database)
        Map<String, BenchmarkJd> currentCache = cachedTemplates;
        if (currentCache != null && currentCache.containsKey(category)) {
            BenchmarkJd jd = currentCache.get(category);
            return renderTemplate(jd, position, lvl, tech);
        }

        // 2. Fallback sang logic mặc định tĩnh trong code
        return getFallbackJd(category, position, lvl, tech);
    }

    public static String resolveCategory(String posLower) {
        if (posLower.contains("front") || posLower.contains("react") || posLower.contains("vue") || posLower.contains("angular") || posLower.contains("web client")) {
            return "FRONTEND";
        } else if (posLower.contains("back") || posLower.contains("java") || posLower.contains("spring") || posLower.contains("node") || posLower.contains("golang") || posLower.contains("c#") || posLower.contains(".net")) {
            return "BACKEND";
        } else if (posLower.contains("fullstack") || posLower.contains("full stack") || posLower.contains("toàn diện")) {
            return "FULLSTACK";
        } else if (posLower.contains("ai") || posLower.contains("python") || posLower.contains("data") || posLower.contains("machine learning") || posLower.contains("trí tuệ nhân tạo")) {
            return "DATA_AI";
        } else if (posLower.contains("mobile") || posLower.contains("flutter") || posLower.contains("android") || posLower.contains("ios") || posLower.contains("react native") || posLower.contains("di động")) {
            return "MOBILE";
        } else if (posLower.contains("devops") || posLower.contains("cloud") || posLower.contains("sysadmin") || posLower.contains("hạ tầng")) {
            return "DEVOPS";
        } else if (posLower.contains("test") || posLower.contains("qa") || posLower.contains("qc") || posLower.contains("kiểm thử")) {
            return "QA_QC";
        } else {
            return "DEFAULT";
        }
    }

    public static String renderTemplate(BenchmarkJd jd, String position, String level, String userTechStack) {
        String lvl = (level == null ? "Fresher" : level).trim();
        String tech = (userTechStack != null && !userTechStack.isBlank()) ? userTechStack.trim() : jd.getDefaultTechStack();
        String pos = (position == null || position.isBlank()) ? "Software Engineer" : position.trim();

        String content = jd.getTemplateContent();
        return content
            .replace("{{LEVEL_UPPER}}", lvl.toUpperCase())
            .replace("{{LEVEL}}", lvl)
            .replace("{{TECH_STACK}}", tech)
            .replace("{{POSITION}}", pos)
            .replace("{{POSITION_UPPER}}", pos.toUpperCase());
    }

    private static String getFallbackJd(String category, String position, String lvl, String tech) {
        return switch (category) {
            case "FRONTEND" -> buildFrontendJd(lvl, tech);
            case "BACKEND" -> buildBackendJd(lvl, tech);
            case "FULLSTACK" -> buildFullstackJd(lvl, tech);
            case "DATA_AI" -> buildDataAiJd(lvl, tech);
            case "MOBILE" -> buildMobileJd(lvl, tech);
            case "DEVOPS" -> buildDevOpsJd(lvl, tech);
            case "QA_QC" -> buildQaTesterJd(lvl, tech);
            default -> buildDefaultSoftwareEngineerJd(position, lvl, tech);
        };
    }

    private static String buildBackendJd(String level, String customTech) {
        String techDisplay = customTech.isEmpty() ? "Java, Spring Boot, Spring Data JPA, PostgreSQL, MySQL, RESTful API" : customTech;
        return String.format("""
            VỊ TRÍ: KỸ SƯ PHÁT TRIỂN BACKEND (%s)
            
            1. TỔNG QUAN VAI TRÒ (JOB SUMMARY):
            Chúng tôi đang tìm kiếm Kỹ sư Backend ở cấp bậc %s tham gia phát triển hệ thống backend xử lý dữ liệu tin cậy, hiệu năng cao và mở rộng linh hoạt. Ứng viên sẽ trực tiếp xây dựng các dịch vụ backend phục vụ hàng ngàn người dùng hoạt động đồng thời, phối hợp chặt chẽ cùng đội ngũ Frontend, QA và Product Owner theo quy trình Agile/Scrum.
            
            2. KỸ NĂNG CHUYÊN MÔN BẮT BUỘC (REQUIRED CORE SKILLS):
            - Thành thạo ngôn ngữ lập trình Backend cốt lõi và hệ sinh thái: %s.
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
            - Chủ động xử lý lỗi, viết Unit Test cho các luồng xử lý quan trọng và tài liệu hóa giải pháp kỹ thuật.
            """, level.toUpperCase(), level, techDisplay);
    }

    private static String buildFrontendJd(String level, String customTech) {
        String techDisplay = customTech.isEmpty() ? "TypeScript, JavaScript, React.js, Next.js, HTML5, CSS3, Tailwind CSS, Redux Toolkit" : customTech;
        return String.format("""
            VỊ TRÍ: KỸ SƯ PHÁT TRIỂN FRONTEND (%s)
            
            1. TỔNG QUAN VAI TRÒ (JOB SUMMARY):
            Chúng tôi tìm kiếm Kỹ sư Frontend ở cấp bậc %s chịu trách nhiệm xây dựng giao diện ứng dụng web hiện đại, mượt mà, thân thiện với người dùng và tối ưu trải nghiệm (UI/UX). Ứng viên sẽ phối hợp với UI/UX Designer và Backend team để biến bản thiết kế Figma thành sản phẩm hoàn chỉnh và kết nối API liền mạch.
            
            2. KỸ NĂNG CHUYÊN MÔN BẮT BUỘC (REQUIRED CORE SKILLS):
            - Thành thạo công nghệ Frontend hiện đại: %s.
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
            - Tối ưu hóa tốc độ tải trang, trải nghiệm trên thiết bị di động và tính tương thích trình duyệt.
            """, level.toUpperCase(), level, techDisplay);
    }

    private static String buildFullstackJd(String level, String customTech) {
        String techDisplay = customTech.isEmpty() ? "React.js, Next.js, TypeScript, Java/Node.js, Spring Boot, PostgreSQL, Docker, REST API" : customTech;
        return String.format("""
            VỊ TRÍ: KỸ SƯ PHẦN MỀM FULLSTACK (%s)
            
            1. TỔNG QUAN VAI TRÒ (JOB SUMMARY):
            Tuyển dụng Kỹ sư Fullstack (%s) có khả năng làm chủ cả hai đầu cầu phát triển: Giao diện người dùng hiện đại và hệ thống dịch vụ backend vững chắc.
            
            2. KỸ NĂNG CHUYÊN MÔN BẮT BUỘC (REQUIRED CORE SKILLS):
            - Công nghệ chủ đạo: %s.
            - Frontend: React / Next.js, TypeScript, Tailwind CSS, State Management, Responsive Web Design.
            - Backend: Xây dựng RESTful API với Spring Boot / Express / NestJS, cấu trúc phân tầng, bảo mật JWT.
            - Cơ sở dữ liệu: Thiết kế schema, truy vấn SQL tối ưu hóa trên PostgreSQL hoặc MySQL.
            - Khả năng tích hợp trọn vẹn (End-to-End Feature Delivery) từ Database -> API -> UI Component.
            
            3. KỸ NĂNG KHUYẾN KHÍCH (BONUS SKILLS):
            - Đóng gói ứng dụng với Docker, Docker Compose; triển khai cơ bản lên Cloud (AWS, Vercel, Railway).
            - Viết Unit Test và Integration Test.
            
            4. TRÁCH NHIỆM CHÍNH (KEY DELIVERABLES):
            - Phát triển tính năng trọn gói End-to-End theo yêu cầu của dự án.
            - Đảm bảo chất lượng mã nguồn, hiệu năng tải trang và tính bảo mật của các API endpoints.
            """, level.toUpperCase(), level, techDisplay);
    }

    private static String buildDataAiJd(String level, String customTech) {
        String techDisplay = customTech.isEmpty() ? "Python, Pandas, NumPy, Scikit-learn, PyTorch, SQL, Machine Learning, Data Processing" : customTech;
        return String.format("""
            VỊ TRÍ: KỸ SƯ PYTHON / AI / DATA ENGINEER (%s)
            
            1. TỔNG QUAN VAI TRÒ (JOB SUMMARY):
            Tuyển dụng Kỹ sư Dữ liệu / Trí tuệ Nhân tạo cấp bậc %s tham gia xử lý dữ liệu lớn, huấn luyện và tích hợp các mô hình học máy vào sản phẩm thực tế.
            
            2. KỸ NĂNG CHUYÊN MÔN BẮT BUỘC (REQUIRED CORE SKILLS):
            - Ngôn ngữ và thư viện trọng tâm: %s.
            - Thuần thục xử lý, làm sạch và biến đổi dữ liệu với Pandas, NumPy.
            - Nắm vững các thuật toán học máy cổ điển (Supervised / Unsupervised Learning) với Scikit-learn.
            - Truy vấn, tổng hợp và phân tích dữ liệu chuyên sâu với SQL.
            - Kiến thức về xử lý ngôn ngữ tự nhiên (NLP) hoặc thị giác máy tính (Computer Vision).
            
            3. KỸ NĂNG KHUYẾN KHÍCH (BONUS SKILLS):
            - Kinh nghiệm xây dựng API phục vụ mô hình với FastAPI hoặc Flask.
            - Hiểu biết về RAG (Retrieval-Augmented Generation), Vector Database (pgvector, ChromaDB) và mô hình ngôn ngữ lớn (LLM, LangChain).
            - Sử dụng Git, Docker để containerize mô hình AI.
            """, level.toUpperCase(), level, techDisplay);
    }

    private static String buildMobileJd(String level, String customTech) {
        String techDisplay = customTech.isEmpty() ? "Flutter, Dart, React Native, Kotlin, Swift, REST API, SQLite, Firebase" : customTech;
        return String.format("""
            VỊ TRÍ: KỸ SƯ PHÁT TRIỂN ỨNG DỤNG DI ĐỘNG (%s)
            
            1. TỔNG QUAN VAI TRÒ (JOB SUMMARY):
            Tuyển dụng Kỹ sư Lập trình Di động cấp bậc %s phát triển các ứng dụng di động đa nền tảng (iOS & Android) mượt mà, chuẩn trải nghiệm native.
            
            2. KỸ NĂNG CHUYÊN MÔN BẮT BUỘC (REQUIRED CORE SKILLS):
            - Thành thạo nền tảng di động: %s.
            - Nắm vững State Management (BLoC, Provider, Riverpod hoặc Redux).
            - Tích hợp RESTful API, quản lý bộ nhớ đệm cục bộ (SQLite, Hive, SharedPreferences).
            - Xử lý mượt mà luồng xác thực người dùng, Push Notification (Firebase Cloud Messaging).
            - Thành thạo công cụ phát triển Android Studio, Xcode, quản lý phiên bản với Git.
            """, level.toUpperCase(), level, techDisplay);
    }

    private static String buildDevOpsJd(String level, String customTech) {
        String techDisplay = customTech.isEmpty() ? "Docker, Kubernetes, Linux, CI/CD, GitHub Actions, AWS, Terraform, Nginx" : customTech;
        return String.format("""
            VỊ TRÍ: KỸ SƯ CLOUD & DEVOPS (%s)
            
            1. TỔNG QUAN VAI TRÒ (JOB SUMMARY):
            Tuyển dụng Kỹ sư Vận hành và Đám mây cấp bậc %s xây dựng hạ tầng tự động hóa, giám sát và đảm bảo tính sẵn sàng cao của hệ thống.
            
            2. KỸ NĂNG BẮT BUỘC (REQUIRED CORE SKILLS):
            - Công nghệ cốt lõi: %s.
            - Thành thạo quản trị hệ điều hành Linux (Bash script, Networking, Permissions).
            - Đóng gói container với Docker, tối ưu hóa multi-stage build.
            - Thiết lập và bảo trì đường ống CI/CD tự động (GitHub Actions, GitLab CI hoặc Jenkins).
            - Quản trị web server / reverse proxy: Nginx, Apache.
            """, level.toUpperCase(), level, techDisplay);
    }

    private static String buildQaTesterJd(String level, String customTech) {
        String techDisplay = customTech.isEmpty() ? "Manual Testing, Automation Testing, Selenium, Postman, JUnit, Test Case, Jira, SQL" : customTech;
        return String.format("""
            VỊ TRÍ: CHUYÊN VIÊN KIỂM THỬ PHẦN MỀM QA/QC (%s)
            
            1. TỔNG QUAN VAI TRÒ (JOB SUMMARY):
            Tuyển dụng Chuyên viên Kiểm thử Phần mềm cấp bậc %s đảm bảo chất lượng toàn diện của sản phẩm phần mềm trước khi phát hành.
            
            2. KỸ NĂNG BẮT BUỘC (REQUIRED CORE SKILLS):
            - Bộ kỹ năng: %s.
            - Nắm vững quy trình kiểm thử phần mềm (STLC), vòng đời lỗi (Bug Life Cycle).
            - Viết Test Plan, thiết kế Test Cases bao phủ các luồng chức năng, ngoại lệ và biên giá trị.
            - Kiểm thử giao diện (UI Testing), kiểm thử API bằng Postman, truy vấn SQL để kiểm tra tính toàn vẹn dữ liệu.
            - Sử dụng thành thạo Jira hoặc Trello để quản lý và theo dõi lỗi.
            """, level.toUpperCase(), level, techDisplay);
    }

    private static String buildDefaultSoftwareEngineerJd(String position, String level, String customTech) {
        String posDisplay = (position == null || position.isBlank()) ? "Software Engineer" : position;
        String techDisplay = customTech.isEmpty() ? "OOP, Cấu trúc dữ liệu và giải thuật, RESTful API, Cơ sở dữ liệu SQL, Git" : customTech;
        return String.format("""
            VỊ TRÍ: %s (%s)
            
            1. TỔNG QUAN VAI TRÒ:
            Tuyển dụng vị trí %s (%s) tham gia thiết kế, phát triển và vận hành các module chức năng của hệ thống phần mềm.
            
            2. KỸ NĂNG BẮT BUỘC:
            - Công nghệ yêu cầu: %s.
            - Nền tảng tư duy lập trình vững chắc, áp dụng tốt các mẫu thiết kế hướng đối tượng (OOP, Clean Code).
            - Kỹ năng làm việc với cơ sở dữ liệu quan hệ (SQL) và trao đổi dữ liệu qua RESTful API.
            - Sử dụng thành thạo hệ thống quản lý phiên bản Git trong làm việc nhóm.
            """, posDisplay.toUpperCase(), level.toUpperCase(), posDisplay, level, techDisplay);
    }
}
