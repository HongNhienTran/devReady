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

        CvValidityValidator.ValidationResult resultBlank = CvValidityValidator.validate("   ");
        assertFalse(resultBlank.isValid());
        assertEquals(0, resultBlank.getValidityScore());
    }

    @Test
    @DisplayName("Văn bản quá ngắn hoặc đoạn text ngẫu nhiên không có phân mục phải bị từ chối")
    void testValidate_ShortRandomText_ReturnsInvalid() {
        String randomText = "Hôm nay trời nhiều mây và có thể có mưa rào rải rác ở một số khu vực miền núi phía bắc.";
        CvValidityValidator.ValidationResult result = CvValidityValidator.validate(randomText);

        assertFalse(result.isValid());
        assertTrue(result.getValidityScore() < CvValidityValidator.MIN_VALIDITY_SCORE);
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
        assertTrue(result.getValidityScore() < CvValidityValidator.MIN_VALIDITY_SCORE);
    }

    @Test
    @DisplayName("CV ứng viên chuẩn có đầy đủ thông tin liên hệ, kỹ năng, dự án, học vấn phải hợp lệ")
    void testValidate_StandardCv_ReturnsValid() {
        String standardCv = """
                NGUYỄN VĂN AN - JAVA BACKEND DEVELOPER
                Email: nguyenvanan.dev@gmail.com | Phone: 0912345678 | Địa chỉ: Hà Nội
                Github: github.com/nguyenvanan-dev | LinkedIn: linkedin.com/in/nguyenvanan

                MỤC TIÊU NGHỀ NGHIỆP
                Lập trình viên Java Backend với nền tảng vững chắc về Spring Boot, kiến trúc Microservices và cơ sở dữ liệu. Mong muốn cống hiến và phát triển các hệ thống chịu tải cao tại doanh nghiệp.

                KỸ NĂNG CHUYÊN MÔN (TECHNICAL SKILLS)
                - Ngôn ngữ lập trình: Java 17/21, SQL, JavaScript, HTML/CSS
                - Frameworks & Thư viện: Spring Boot 3, Spring Security, Spring Data JPA, Hibernate
                - Cơ sở dữ liệu: PostgreSQL, MySQL, Redis Caching
                - Công cụ & Khác: Docker, Git, Maven, Postman, Linux, RESTful APIs

                KINH NGHIỆM LÀM VIỆC & DỰ ÁN (WORK EXPERIENCE & PROJECTS)
                Dự án: E-Commerce Microservices System (06/2025 - 12/2025)
                - Vai trò: Backend Developer phụ trách Module Order và Payment.
                - Mô tả: Xây dựng hệ thống bán hàng đa kênh chịu tải 10,000 requests/phút.
                - Công nghệ sử dụng: Spring Boot, PostgreSQL, Redis, Kafka, Docker.
                - Thành tựu: Tối ưu thời gian phản hồi API giảm 30% nhờ áp dụng Redis caching.

                HỌC VẤN (EDUCATION)
                Trường Đại học Bách Khoa Hà Nội (2021 - 2025)
                - Chuyên ngành: Công nghệ thông tin
                - Điểm trung bình GPA: 3.4 / 4.0
                """;

        CvValidityValidator.ValidationResult result = CvValidityValidator.validate(standardCv);
        assertTrue(result.isValid(), "Bản CV chuẩn kỹ thuật phải được thông qua");
        assertTrue(result.getValidityScore() >= CvValidityValidator.MIN_VALIDITY_SCORE);
        assertTrue(result.getReasons().isEmpty());
    }
}
