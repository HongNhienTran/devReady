package com.devready.ai.cv;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class CvValidityValidatorTest {

    @Test
    @DisplayName("Văn bản rỗng hoặc null phải bị từ chối")
    void testValidate_NullOrBlank_ReturnsInvalid() {
        CvValidityValidator.ValidationResult resultNull = CvValidityValidator.validate(null);
        assertFalse(resultNull.isValid());
        assertEquals(0, resultNull.getValidityScore());
        assertTrue(resultNull.isScannedOrImage());

        CvValidityValidator.ValidationResult resultBlank = CvValidityValidator.validate("   ");
        assertFalse(resultBlank.isValid());
        assertEquals(0, resultBlank.getValidityScore());
        assertTrue(resultBlank.isScannedOrImage());
    }

    @Test
    @DisplayName("CV dạng hình ảnh / scan không có Text Layer phải bị từ chối với cờ isScannedOrImage")
    void testValidate_ScannedOrImageCv_ReturnsInvalidWithFlag() {
        String metadataOnlyText = "Producer: Canva PDF Generator 2026";
        CvValidityValidator.ValidationResult result = CvValidityValidator.validate(metadataOnlyText);

        assertFalse(result.isValid());
        assertTrue(result.isScannedOrImage());
        assertTrue(result.getMessage().contains("hình ảnh hoặc file scan"));
        assertTrue(result.getMessage().contains("Text Layer"));
    }

    @Test
    @DisplayName("Văn bản quá ngắn hoặc đoạn text ngẫu nhiên không có phân mục phải bị từ chối")
    void testValidate_ShortRandomText_ReturnsInvalid() {
        String randomText = "Hôm nay trời nhiều mây và có thể có mưa rào rải rác ở một số khu vực miền núi phía bắc.";
        CvValidityValidator.ValidationResult result = CvValidityValidator.validate(randomText);

        assertFalse(result.isValid());
        assertFalse(result.getReasons().isEmpty());
    }

    @Test
    @DisplayName("Hóa đơn hoặc văn bản hợp đồng không phải CV phải bị từ chối")
    void testValidate_InvoiceText_ReturnsInvalid() {
        String invoiceText = """
                CÔNG TY CỔ PHẦN DỊCH VỤ THƯƠNG MẠI TỔNG HỢP VINCOMMERCE
                HÓA ĐƠN GIÁ TRỊ GIA TĂNG (TIỀN ĐIỆN TỬ)
                Số hóa đơn: 0012938
                Ngày lập: 15/09/2026
                Khách hàng: Nguyễn Văn A
                Mã số thuế: 0102938475
                Hình thức thanh toán: Chuyển khoản ngân hàng Vietcombank
                Chi tiết hàng hóa:
                1. Máy in Laser Canon 2900 - Số lượng: 01 - Đơn giá: 3.500.000 VNĐ
                2. Mực in Cartridge 303 - Số lượng: 02 - Đơn giá: 450.000 VNĐ
                Tổng tiền thanh toán: 4.400.000 VNĐ
                Thuế suất GTGT: 10%
                Tiền thuế GTGT: 440.000 VNĐ
                Tổng cộng tiền thanh toán: 4.840.000 VNĐ
                Người mua hàng ký tên và xác nhận đã nhận đủ hàng hóa dịch vụ.
                """;

        CvValidityValidator.ValidationResult result = CvValidityValidator.validate(invoiceText);
        assertFalse(result.isValid(), "Hóa đơn không được coi là một bản CV");
    }

    @Test
    @DisplayName("CV ứng viên chuẩn có đầy đủ 5/5 phân mục và trong giới hạn 200-1000 từ phải hợp lệ")
    void testValidate_StandardCv_ReturnsValid() {
        String standardCv = """
                NGUYỄN VĂN AN - FRESHER JAVA BACKEND DEVELOPER
                Email: nguyenvanan.dev@gmail.com | Số điện thoại: 0912345678 | Địa chỉ: Cầu Giấy, Hà Nội
                LinkedIn: linkedin.com/in/nguyenvanan-dev | GitHub: github.com/nguyenvanan-dev | Portfolio: annguyen.dev

                TÓM TẮT NGHỀ NGHIỆP (SUMMARY)
                Kỹ sư phần mềm Backend với hơn 3 năm kinh nghiệm chuyên sâu trong việc thiết kế và phát triển các hệ thống phân tán chịu tải cao (High-Concurrency Distributed Systems) sử dụng Java và Spring Boot. Có tư duy giải thuật vững chắc, kinh nghiệm thực tiễn phong phú về tối ưu hóa truy vấn cơ sở dữ liệu PostgreSQL, MySQL, phân vùng dữ liệu và triển khai kiến trúc Event-Driven với Apache Kafka và Redis. Đam mê áp dụng phương pháp Domain-Driven Design (DDD), Clean Architecture, tự động hóa quy trình CI/CD và văn hóa kiểm thử tự động toàn diện. Mong muốn đóng góp giải pháp công nghệ hiệu năng cao và giải quyết các bài toán hóc búa tại doanh nghiệp.

                KỸ NĂNG CHUYÊN MÔN (TECHNICAL SKILLS)
                - Ngôn ngữ lập trình: Java 17, Java 21, SQL, JavaScript, TypeScript, HTML5, CSS3, Python cơ bản.
                - Khung làm việc Backend: Spring Boot 3, Spring Framework 6, Spring Security, Spring Data JPA, Hibernate ORM, Liquibase, Flyway Migration.
                - Kiến trúc hệ thống: Microservices Architecture, RESTful API Design, GraphQL, Event-Driven Architecture, CQRS Pattern, Saga Pattern.
                - Cơ sở dữ liệu & Caching: PostgreSQL, MySQL, Redis Caching, Elasticsearch cho tìm kiếm toàn văn, tối ưu Index và Query Execution Plan.
                - Message Broker & Streaming: Apache Kafka, RabbitMQ, xử lý Dead Letter Queue (DLQ) và idempotent consumers.
                - Cloud & DevOps: Docker, Docker Compose, Kubernetes cơ bản, AWS (S3, EC2, RDS), Git, GitHub Actions CI/CD Pipeline, Linux shell scripting.
                - Giám sát & Đo lường: Prometheus, Grafana, ELK Stack, Zipkin Distributed Tracing, SonarQube Code Quality.

                KINH NGHIỆM LÀM VIỆC & DỰ ÁN (WORK EXPERIENCE & PROJECTS)
                1. Công ty Cổ phần Công nghệ ABC (03/2023 - Hiện tại)
                Vị trí: Backend Developer - Trưởng nhóm kỹ thuật module Thanh toán & Đơn hàng
                - Thiết kế và phát triển hệ thống Core E-Commerce phục vụ hơn 200,000 người dùng hoạt động mỗi ngày và 15,000 giao dịch đồng thời vào các dịp flash-sale.
                - Áp dụng Redis Distributed Lock để giải quyết bài toán trừ trùng tồn kho (concurrency race condition) khi hàng nghìn người cùng đặt một mặt hàng.
                - Tích hợp cổng thanh toán đa kênh (VNPay, MoMo, ZaloPay, Stripe) qua cơ chế Webhook bảo mật bằng chữ ký số HMAC-SHA256.
                - Cải tiến hiệu năng các API tìm kiếm sản phẩm: Tích hợp Elasticsearch giúp giảm thời gian truy vấn trung bình từ 850ms xuống còn 65ms (tối ưu 92%).
                - Viết hơn 300 unit tests và integration tests sử dụng JUnit 5, Mockito và Testcontainers, nâng cao độ bao phủ kiểm thử lên 85%.

                2. Dự án Hệ thống Đánh giá CV và Phỏng vấn Trực tuyến AI (devReady) (08/2024 - 02/2025)
                Vai trò: Kiến trúc sư phần mềm & Core Developer
                - Xây dựng đường ống bóc tách hồ sơ CV sử dụng Apache Tika, bảo vệ dữ liệu PII và chuyển đổi vector đặc trưng TF-IDF so khớp Cosine Similarity.
                - Tích hợp mô hình AI Google Gemini Flash qua giao thức REST API bảo mật, chấm điểm tự động hồ sơ theo 4 tiêu chí chuẩn ATS quốc tế.
                - Triển khai toàn bộ hạ tầng backend với Docker trên máy chủ Ubuntu Linux, cấu hình Nginx Reverse Proxy và chứng chỉ bảo mật SSL Let's Encrypt.

                HỌC VẤN & BẰNG CẤP (EDUCATION & CERTIFICATIONS)
                - Trường Đại học Bách Khoa Hà Nội (2019 - 2024)
                - Chuyên ngành: Công nghệ thông tin (Khoa học Máy tính) - Bằng Kỹ sư loại Giỏi
                - Điểm trung bình tích lũy GPA: 3.52 / 4.0
                - Đề tài tốt nghiệp: Nghiên cứu giải thuật phân cụm và tối ưu hóa truy vấn trong kiến trúc Microservices phân tán
                - Chứng chỉ quốc tế: Oracle Certified Professional: Java SE 11 Developer (OCP Java)
                - Chứng chỉ tiếng Anh: TOEIC 850 / 990 (Khả năng đọc hiểu tài liệu kỹ thuật và giao tiếp tự tin)
                """;

        CvValidityValidator.ValidationResult result = CvValidityValidator.validate(standardCv);
        assertTrue(result.isValid(), "Bản CV chuẩn kỹ thuật có đủ 5/5 phân mục và trong khoảng 200-1000 từ phải được thông qua");
        assertTrue(result.getReasons().isEmpty());
    }

    @Test
    @DisplayName("CV thiếu phân mục Học vấn (chỉ có 4/5 phân mục) phải bị từ chối và thông báo rõ danh mục thiếu")
    void testValidate_MissingOneLandmark_ReturnsInvalid() {
        // CV đủ từ (trên 400 từ) nhưng THIẾU phân mục Education
        String cvMissingEducation = """
                NGUYỄN VĂN AN - FRESHER JAVA BACKEND DEVELOPER
                Email: nguyenvanan.dev@gmail.com | Số điện thoại: 0912345678 | Địa chỉ: Cầu Giấy, Hà Nội
                LinkedIn: linkedin.com/in/nguyenvanan-dev | GitHub: github.com/nguyenvanan-dev

                TÓM TẮT NGHỀ NGHIỆP (SUMMARY)
                Kỹ sư phần mềm Backend với hơn 3 năm kinh nghiệm chuyên sâu trong việc thiết kế và phát triển các hệ thống phân tán chịu tải cao (High-Concurrency Distributed Systems) sử dụng Java và Spring Boot. Có tư duy giải thuật vững chắc, kinh nghiệm thực tiễn phong phú về tối ưu hóa truy vấn cơ sở dữ liệu PostgreSQL, MySQL, phân vùng dữ liệu và triển khai kiến trúc Event-Driven với Apache Kafka và Redis. Đam mê áp dụng phương pháp Domain-Driven Design (DDD), Clean Architecture, tự động hóa quy trình CI/CD và văn hóa kiểm thử tự động toàn diện. Mong muốn đóng góp giải pháp công nghệ hiệu năng cao và giải quyết các bài toán hóc búa tại doanh nghiệp.

                KỸ NĂNG CHUYÊN MÔN (TECHNICAL SKILLS)
                - Ngôn ngữ lập trình: Java 17, Java 21, SQL, JavaScript, TypeScript, HTML5, CSS3, Python cơ bản.
                - Khung làm việc Backend: Spring Boot 3, Spring Framework 6, Spring Security, Spring Data JPA, Hibernate ORM, Liquibase, Flyway Migration.
                - Kiến trúc hệ thống: Microservices Architecture, RESTful API Design, GraphQL, Event-Driven Architecture, CQRS Pattern, Saga Pattern.
                - Cơ sở dữ liệu & Caching: PostgreSQL, MySQL, Redis Caching, Elasticsearch cho tìm kiếm toàn văn, tối ưu Index và Query Execution Plan.
                - Message Broker & Streaming: Apache Kafka, RabbitMQ, xử lý Dead Letter Queue (DLQ) và idempotent consumers.
                - Cloud & DevOps: Docker, Docker Compose, Kubernetes cơ bản, AWS (S3, EC2, RDS), Git, GitHub Actions CI/CD Pipeline, Linux shell scripting.

                KINH NGHIỆM LÀM VIỆC & DỰ ÁN (WORK EXPERIENCE & PROJECTS)
                1. Công ty Cổ phần Công nghệ ABC (03/2023 - Hiện tại)
                Vị trí: Backend Developer - Trưởng nhóm kỹ thuật module Thanh toán & Đơn hàng
                - Thiết kế và phát triển hệ thống Core E-Commerce phục vụ hơn 200,000 người dùng hoạt động mỗi ngày và 15,000 giao dịch đồng thời vào các dịp flash-sale.
                - Áp dụng Redis Distributed Lock để giải quyết bài toán trừ trùng tồn kho (concurrency race condition) khi hàng nghìn người cùng đặt một mặt hàng.
                - Tích hợp cổng thanh toán đa kênh (VNPay, MoMo, ZaloPay, Stripe) qua cơ chế Webhook bảo mật bằng chữ ký số HMAC-SHA256.
                - Cải tiến hiệu năng các API tìm kiếm sản phẩm: Tích hợp Elasticsearch giúp giảm thời gian truy vấn trung bình từ 850ms xuống còn 65ms (tối ưu 92%).
                - Viết hơn 300 unit tests và integration tests sử dụng JUnit 5, Mockito và Testcontainers, nâng cao độ bao phủ kiểm thử lên 85%.

                2. Dự án Hệ thống Đánh giá CV và Phỏng vấn Trực tuyến AI (devReady) (08/2024 - 02/2025)
                Vai trò: Kiến trúc sư phần mềm & Core Developer
                - Xây dựng đường ống bóc tách hồ sơ CV sử dụng Apache Tika, bảo vệ dữ liệu PII và chuyển đổi vector đặc trưng TF-IDF so khớp Cosine Similarity.
                - Tích hợp mô hình AI Google Gemini Flash qua giao thức REST API bảo mật, chấm điểm tự động hồ sơ theo 4 tiêu chí chuẩn ATS quốc tế.
                """;

        CvValidityValidator.ValidationResult result = CvValidityValidator.validate(cvMissingEducation);
        assertFalse(result.isValid(), "CV thiếu phân mục Học vấn bắt buộc phải bị từ chối");
        assertTrue(result.getMessage().contains("Thiếu danh mục bắt buộc"), "Thông báo phải chỉ rõ lỗi thiếu danh mục");
        assertTrue(result.getMessage().contains("Học vấn / Đào tạo"), "Thông báo phải nêu tên danh mục Học vấn");
    }

    @Test
    @DisplayName("CV thiếu phân mục Tóm tắt nghề nghiệp (Summary) phải bị từ chối và thông báo rõ danh mục thiếu")
    void testValidate_MissingSummary_ReturnsInvalid() {
        // CV đủ từ, có Contact + Skills + Projects + Education nhưng THIẾU Summary
        String cvMissingSummary = """
                NGUYỄN VĂN AN - FRESHER JAVA BACKEND DEVELOPER
                Email: nguyenvanan.dev@gmail.com | Số điện thoại: 0912345678 | Địa chỉ: Cầu Giấy, Hà Nội
                LinkedIn: linkedin.com/in/nguyenvanan-dev | GitHub: github.com/nguyenvanan-dev

                KỸ NĂNG CHUYÊN MÔN (TECHNICAL SKILLS)
                - Ngôn ngữ lập trình: Java 17, Java 21, SQL, JavaScript, TypeScript, HTML5, CSS3, Python cơ bản.
                - Khung làm việc Backend: Spring Boot 3, Spring Framework 6, Spring Security, Spring Data JPA, Hibernate ORM, Liquibase, Flyway Migration.
                - Kiến trúc hệ thống: Microservices Architecture, RESTful API Design, GraphQL, Event-Driven Architecture, CQRS Pattern, Saga Pattern.
                - Cơ sở dữ liệu & Caching: PostgreSQL, MySQL, Redis Caching, Elasticsearch cho tìm kiếm toàn văn, tối ưu Index và Query Execution Plan.
                - Message Broker & Streaming: Apache Kafka, RabbitMQ, xử lý Dead Letter Queue (DLQ) và idempotent consumers.
                - Cloud & DevOps: Docker, Docker Compose, Kubernetes cơ bản, AWS (S3, EC2, RDS), Git, GitHub Actions CI/CD Pipeline, Linux shell scripting.

                KINH NGHIỆM LÀM VIỆC & DỰ ÁN (WORK EXPERIENCE & PROJECTS)
                1. Công ty Cổ phần Công nghệ ABC (03/2023 - Hiện tại)
                Vị trí: Backend Developer - Trưởng nhóm kỹ thuật module Thanh toán & Đơn hàng
                - Thiết kế và phát triển hệ thống Core E-Commerce phục vụ hơn 200,000 người dùng hoạt động mỗi ngày và 15,000 giao dịch đồng thời vào các dịp flash-sale.
                - Áp dụng Redis Distributed Lock để giải quyết bài toán trừ trùng tồn kho khi hàng nghìn người cùng đặt một mặt hàng.
                - Tích hợp cổng thanh toán đa kênh (VNPay, MoMo, ZaloPay, Stripe) qua cơ chế Webhook bảo mật bằng chữ ký số HMAC-SHA256.
                - Cải tiến hiệu năng các API tìm kiếm sản phẩm: Tích hợp Elasticsearch giúp giảm thời gian truy vấn trung bình từ 850ms xuống còn 65ms (tối ưu 92%).
                - Viết hơn 300 unit tests và integration tests sử dụng JUnit 5, Mockito và Testcontainers, nâng cao độ bao phủ kiểm thử lên 85%.

                2. Dự án Hệ thống Đánh giá CV và Phỏng vấn Trực tuyến AI (devReady) (08/2024 - 02/2025)
                Vai trò: Kiến trúc sư phần mềm & Core Developer
                - Xây dựng đường ống bóc tách hồ sơ CV sử dụng Apache Tika, bảo vệ dữ liệu PII và chuyển đổi vector đặc trưng TF-IDF so khớp Cosine Similarity.
                - Tích hợp mô hình AI Google Gemini Flash qua giao thức REST API bảo mật, chấm điểm tự động hồ sơ theo 4 tiêu chí chuẩn ATS quốc tế.

                HỌC VẤN & BẰNG CẤP (EDUCATION & CERTIFICATIONS)
                - Trường Đại học Bách Khoa Hà Nội (2019 - 2024)
                - Chuyên ngành: Công nghệ thông tin (Khoa học Máy tính) - Bằng Kỹ sư loại Giỏi
                - Điểm trung bình tích lũy GPA: 3.52 / 4.0
                """;

        CvValidityValidator.ValidationResult result = CvValidityValidator.validate(cvMissingSummary);
        assertFalse(result.isValid(), "CV thiếu phân mục Summary bắt buộc phải bị từ chối");
        assertTrue(result.getMessage().contains("Tóm tắt nghề nghiệp / Mục tiêu"), "Thông báo phải chỉ rõ thiếu Summary");
    }

    @Test
    @DisplayName("CV có đủ 5 phân mục nhưng số từ dưới 200 từ phải bị từ chối và thông báo rõ số từ chưa đạt chuẩn")
    void testValidate_WordCountTooFew_ReturnsInvalid() {
        // Có đủ 5 phân mục nhưng độ dài chỉ khoảng 105 từ (< 200 từ)
        String shortCv = """
                NGUYỄN VĂN AN - JAVA DEVELOPER
                Email: an.nguyen@gmail.com | Điện thoại: 0912345678 | Địa chỉ: Hà Nội
                GitHub: github.com/an-dev | LinkedIn: linkedin.com/in/an-dev

                TÓM TẮT MỤC TIÊU NGHỀ NGHIỆP (SUMMARY)
                Lập trình viên nhiệt huyết mong muốn phát triển hệ thống backend.

                KỸ NĂNG CHUYÊN MÔN (SKILLS)
                Java, Spring Boot, PostgreSQL, Docker, Git, RESTful API.

                KINH NGHIỆM LÀM VIỆC & DỰ ÁN (PROJECTS & EXPERIENCE)
                Dự án Quản lý Bán hàng (01/2024 - 06/2024):
                - Lập trình các API xác thực người dùng và giỏ hàng với Spring Boot và PostgreSQL.
                - Tối ưu truy vấn và viết unit test cho các service chính.

                HỌC VẤN (EDUCATION)
                Đại học Bách Khoa Hà Nội (2020 - 2024)
                Chuyên ngành Công nghệ thông tin. Điểm GPA: 3.2/4.0.
                """;

        CvValidityValidator.ValidationResult result = CvValidityValidator.validate(shortCv);
        assertFalse(result.isValid(), "CV dưới 200 từ phải bị từ chối");
        assertTrue(result.getMessage().contains("Số lượng từ không đạt chuẩn"), "Thông báo phải nêu rõ số từ không đạt chuẩn");
        assertTrue(result.getMessage().contains("200"), "Thông báo phải nêu mức tối thiểu 200 từ");
    }

    @Test
    @DisplayName("CV có đủ 5 phân mục và đạt khoảng 250 từ (thuộc ngưỡng 200 - 1000 từ) phải được chấp thuận hợp lệ")
    void testValidate_WordCountAround250_ReturnsValid() {
        String cv250Words = """
                TRẦN THỊ BÍCH NGỌC - FRONTEND DEVELOPER
                Email: ngoc.tran@gmail.com | SĐT: 0987654321 | Địa chỉ: Quận 1, TP. Hồ Chí Minh
                GitHub: github.com/bichngoc-dev | LinkedIn: linkedin.com/in/bichngoc-fe

                MỤC TIÊU NGHỀ NGHIỆP & TÓM TẮT BẢN THÂN (CAREER OBJECTIVE)
                Lập trình viên Frontend với nền tảng vững vàng về React, TypeScript, TailwindCSS và Next.js. Có niềm đam mê mãnh liệt với việc xây dựng giao diện người dùng hiện đại, trực quan, tối ưu trải nghiệm và khả năng tiếp cận (Web Accessibility). Mong muốn học hỏi và đóng góp vào các dự án quy mô lớn.

                KỸ NĂNG CHUYÊN MÔN (TECHNICAL SKILLS)
                - Ngôn ngữ: HTML5, CSS3, JavaScript (ES6+), TypeScript.
                - Framework & Thư viện: ReactJS, Next.js, Redux Toolkit, Zustand, Tailwind CSS, Ant Design.
                - Công cụ & Khác: Git, GitHub, RESTful API, Postman, Vite, Webpack, Figma to Code.

                KINH NGHIỆM LÀM VIỆC & DỰ ÁN THỰC CHIẾN (EXPERIENCE & PROJECTS)
                1. Dự án Nền tảng Học trực tuyến E-Learning (02/2024 - 08/2024)
                Vai trò: Frontend Developer
                - Xây dựng giao diện xem video khóa học, làm bài kiểm tra trắc nghiệm tương tác thời gian thực bằng React và TailwindCSS.
                - Tích hợp RESTful API cho luồng đăng ký, đăng nhập và thanh toán khóa học an toàn.
                - Tối ưu điểm số Google Lighthouse từ 68 lên 92 điểm nhờ lazy loading và nén ảnh WebP.

                HỌC VẤN & BẰNG CẤP ĐÀO TẠO (EDUCATION)
                - Trường Đại học Công nghệ Thông tin - ĐHQG TP.HCM (2020 - 2024)
                - Chuyên ngành: Kỹ thuật Phần mềm | Bằng Cử nhân | Điểm GPA: 3.4 / 4.0
                """;

        CvValidityValidator.ValidationResult result = CvValidityValidator.validate(cv250Words);
        assertTrue(result.isValid(), "CV có đủ 5 phân mục và trong khoảng 200 - 1000 từ phải được chấp thuận");
        assertTrue(result.getWordCount() >= 200 && result.getWordCount() <= 1000);
    }

    @Test
    @DisplayName("CV có số từ vượt quá 1000 từ phải bị từ chối và thông báo rõ số từ vượt quá giới hạn")
    void testValidate_WordCountTooMany_ReturnsInvalid() {
        // Nhân bản nội dung để vượt quá 1000 từ
        StringBuilder longCvBuilder = new StringBuilder();
        longCvBuilder.append("""
                NGUYỄN VĂN AN - FRESHER JAVA BACKEND DEVELOPER
                Email: an.nguyen@gmail.com | Điện thoại: 0912345678 | Địa chỉ: Hà Nội
                GitHub: github.com/an-dev | LinkedIn: linkedin.com/in/an-dev

                HỌC VẤN (EDUCATION)
                Đại học Bách Khoa Hà Nội (2015 - 2019)
                Chuyên ngành Kỹ thuật Phần mềm, GPA 3.8/4.0.

                KỸ NĂNG CHUYÊN MÔN (TECHNICAL SKILLS)
                Java, Spring Boot, Microservices, Kubernetes, Docker, Kafka, Redis, PostgreSQL, Elasticsearch.

                KINH NGHIỆM LÀM VIỆC & DỰ ÁN (WORK EXPERIENCE & PROJECTS)
                """);

        // Thêm các đoạn văn lặp lại để tạo độ dài > 1050 từ
        for (int i = 1; i <= 30; i++) {
            longCvBuilder.append("Dự án ").append(i).append(": Xây dựng và mở rộng nền tảng phân tán với kiến trúc hướng dịch vụ microservices chịu tải cao, tích hợp hệ thống thanh toán điện tử, xử lý dữ liệu lớn với Kafka streaming, tối ưu hóa cơ sở dữ liệu quan hệ PostgreSQL và caching đa tầng với Redis cluster nhằm đảm bảo tính sẵn sàng cao và độ trễ thấp nhất có thể cho hàng triệu người dùng trực tuyến đồng thời.\n");
        }

        CvValidityValidator.ValidationResult result = CvValidityValidator.validate(longCvBuilder.toString());
        assertFalse(result.isValid(), "CV vượt quá 1000 từ phải bị từ chối");
        assertTrue(result.getMessage().contains("Số lượng từ vượt quá giới hạn"), "Thông báo phải nêu rõ số từ vượt quá giới hạn");
        assertTrue(result.getMessage().contains("1000"), "Thông báo phải nêu mức trần 1000 từ");
    }
}
