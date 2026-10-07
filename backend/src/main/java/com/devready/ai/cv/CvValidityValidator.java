package com.devready.ai.cv;

import lombok.Builder;
import lombok.Getter;
import lombok.extern.slf4j.Slf4j;

import java.util.ArrayList;
import java.util.List;

/**
 * Cổng kiểm định tính hợp lệ của CV (CV Validity Gatekeeper)
 * Nhận diện tệp bất kỳ (hóa đơn, bài báo, đề thi, file code rác, v.v.) và ngắt sớm nếu không đủ tiêu chuẩn là một bản CV.
 */
@Slf4j
public class CvValidityValidator {

    public static final int MIN_WORD_COUNT = 200;
    public static final int MAX_WORD_COUNT = 1000;
    public static final int REQUIRED_LANDMARKS = 5;

    @Getter
    @Builder
    public static class ValidationResult {
        private final boolean valid;
        private final boolean scannedOrImage;
        private final int landmarkCount;
        private final int wordCount;
        private final String message;
        private final List<String> reasons;
        private final CvStructureAnalyzer.StructureAnalysisResult structure;

        public int getValidityScore() {
            return valid ? 100 : (landmarkCount * 20);
        }
    }

    /**
     * Thẩm định văn bản trích xuất xem có thỏa mãn các tiêu chuẩn tối thiểu của một bản CV hay không
     */
    public static ValidationResult validate(String cvText) {
        if (cvText == null || cvText.trim().isEmpty() || cvText.trim().length() < 80) {
            String warningMsg = "Tài liệu không đạt chuẩn CV: Phát hiện tệp CV dạng hình ảnh hoặc file scan (không có lớp văn bản số - Text Layer).\n"
                    + "• Tử huyệt ATS: Hầu hết hệ thống ATS của doanh nghiệp (Taleo, Workday, TopCV...) sẽ xem đây là file trắng (0 điểm từ khóa) và tự động đánh trượt hồ sơ ngay từ vòng lọc đầu tiên.\n"
                    + "👉 Hướng dẫn khắc phục:\n"
                    + "1. Nếu dùng Canva: Chọn Chia sẻ > Tải xuống > Chọn loại tệp là 'PDF Tiêu chuẩn' (PDF Standard) thay vì xuất ảnh PNG/JPG.\n"
                    + "2. Nếu dùng Word/Google Docs: Chọn Tệp > Xuất/Lưu dưới dạng PDF (đảm bảo bôi đen copy được chữ trên máy tính).\n"
                    + "3. Vui lòng nạp lại tệp PDF văn bản chuẩn (Text-based PDF) để hệ thống phân tích và chấm điểm chính xác nhất.";

            int currentWords = (cvText == null || cvText.trim().isEmpty()) ? 0 : cvText.trim().split("\\s+").length;
            return ValidationResult.builder()
                    .valid(false)
                    .scannedOrImage(true)
                    .landmarkCount(0)
                    .wordCount(currentWords)
                    .message(warningMsg)
                    .reasons(List.of("Tệp CV dạng hình ảnh / Không có Text Layer"))
                    .build();
        }

        CvStructureAnalyzer.StructureAnalysisResult structure = CvStructureAnalyzer.analyze(cvText);
        int wordCount = structure.getWordCount();

        // Chốt chặn đặc biệt: Nếu tổng số từ < 20 thì chắc chắn là ảnh scan hoặc chỉ trích xuất được vài từ metadata rác
        if (wordCount < 20) {
            String warningMsg = "Tài liệu không đạt chuẩn CV: Phát hiện tệp CV dạng hình ảnh hoặc file scan (không có lớp văn bản số - Text Layer).\n"
                    + "• Tử huyệt ATS: Tệp chỉ trích xuất được " + wordCount + " từ (chủ yếu là metadata hoặc chữ mờ). Hầu hết hệ thống ATS của doanh nghiệp sẽ tự động đánh trượt file này vì không đủ nội dung để chấm điểm.\n"
                    + "👉 Hướng dẫn khắc phục:\n"
                    + "1. Nếu dùng Canva: Chọn Chia sẻ > Tải xuống > Chọn loại tệp là 'PDF Tiêu chuẩn' (PDF Standard) thay vì xuất ảnh PNG/JPG.\n"
                    + "2. Nếu dùng Word/Google Docs: Chọn Tệp > Xuất/Lưu dưới dạng PDF (đảm bảo bôi đen copy được chữ trên máy tính).\n"
                    + "3. Vui lòng nạp lại tệp PDF văn bản chuẩn (Text-based PDF) để hệ thống phân tích và chấm điểm chính xác nhất.";

            return ValidationResult.builder()
                    .valid(false)
                    .scannedOrImage(true)
                    .landmarkCount(0)
                    .wordCount(wordCount)
                    .message(warningMsg)
                    .reasons(List.of("Tệp CV dạng hình ảnh / Không có Text Layer"))
                    .structure(structure)
                    .build();
        }

        List<String> reasons = new ArrayList<>();

        if (wordCount < MIN_WORD_COUNT) {
            reasons.add("Số lượng từ chưa đạt chuẩn (" + wordCount + " từ): Một bản CV hợp lệ cần tối thiểu từ " + MIN_WORD_COUNT + " đến " + MAX_WORD_COUNT + " từ.");
        } else if (wordCount > MAX_WORD_COUNT) {
            reasons.add("Số lượng từ vượt quá giới hạn (" + wordCount + " từ): CV chuẩn ATS tối đa không quá " + MAX_WORD_COUNT + " từ (khoảng 1-2 trang tiêu chuẩn).");
        }

        // Đếm và kiểm tra chi tiết từng nhóm phân mục nhận diện cốt lõi (Chuẩn 5 phân mục ATS)
        int landmarkCount = 0;
        boolean hasContact = structure.isHasContactInfo();
        boolean hasSummary = structure.isHasSummary();
        boolean hasSkills = structure.isHasSkills();
        boolean hasExpOrProjects = structure.isHasExperienceOrActivities() || structure.isHasProjects();
        boolean hasEducation = structure.isHasEducation();

        if (hasContact) {
            landmarkCount++;
        } else {
            reasons.add("Thiếu phân mục Thông tin liên hệ (Bắt buộc: Email, Số điện thoại, Địa chỉ liên lạc,...).");
        }

        if (hasSummary) {
            landmarkCount++;
        } else {
            reasons.add("Thiếu phân mục Tóm tắt nghề nghiệp / Mục tiêu (Bắt buộc: Professional Summary, Career Objective, Giới thiệu bản thân,...).");
        }

        if (hasSkills) {
            landmarkCount++;
        } else {
            reasons.add("Thiếu phân mục Kỹ năng chuyên môn (Bắt buộc: Technical Skills, Công nghệ, Ngôn ngữ lập trình,...).");
        }

        if (hasExpOrProjects) {
            landmarkCount++;
        } else {
            reasons.add("Thiếu phân mục Kinh nghiệm làm việc hoặc Dự án (Bắt buộc: Work Experience, Dự án cá nhân/thực tế,...).");
        }

        if (hasEducation) {
            landmarkCount++;
        } else {
            reasons.add("Thiếu phân mục Học vấn / Đào tạo (Bắt buộc: Education, Bằng cấp, Trường Đại học/Cao đẳng,...).");
        }

        // Thẩm định tính hợp lệ nhị phân (Binary Fast-Fail Gatekeeper):
        // 1. BẮT BUỘC ĐỦ CẢ 5/5 PHÂN MỤC CỐT LÕI THEO CHUẨN HR OPEN STANDARDS
        // 2. BẮT BUỘC ĐỘ DÀI TRONG KHOẢNG 200 ĐẾN 1000 TỪ (CHUẨN 1-2 TRANG HỒ SƠ)
        boolean isValid = (landmarkCount == REQUIRED_LANDMARKS) && (wordCount >= MIN_WORD_COUNT && wordCount <= MAX_WORD_COUNT);

        String message;
        if (isValid) {
            message = "Tài liệu hợp lệ tiêu chuẩn CV.";
        } else {
            StringBuilder sb = new StringBuilder();
            sb.append("Tài liệu không đạt chuẩn của một bản CV (Hồ sơ ứng tuyển) và cần được chỉnh sửa lại. Chi tiết lỗi phát hiện:\n");

            // 1. Thông báo chi tiết nếu thiếu danh mục
            if (landmarkCount < REQUIRED_LANDMARKS) {
                List<String> missing = new ArrayList<>();
                if (!hasContact) missing.add("Thông tin liên hệ (Email, SĐT, Địa chỉ)");
                if (!hasSummary) missing.add("Tóm tắt nghề nghiệp / Mục tiêu (Professional Summary / Objective)");
                if (!hasSkills) missing.add("Kỹ năng chuyên môn (Technical Skills)");
                if (!hasExpOrProjects) missing.add("Kinh nghiệm làm việc hoặc Dự án (Experience & Projects)");
                if (!hasEducation) missing.add("Học vấn / Đào tạo (Education)");

                sb.append("• Thiếu danh mục bắt buộc (chỉ tìm thấy ").append(landmarkCount).append("/5 danh mục chuẩn ATS): ")
                        .append("File đang thiếu [").append(String.join(", ", missing))
                        .append("]. Một bản CV hợp lệ chuẩn ATS bắt buộc phải có đầy đủ 5 phần trên.\n");
            }

            // 2. Thông báo chi tiết nếu số từ vi phạm giới hạn [200, 1000]
            if (wordCount < MIN_WORD_COUNT) {
                sb.append("• Số lượng từ không đạt chuẩn: Tệp hiện chỉ có ").append(wordCount)
                        .append(" từ (Quy định bắt buộc từ ").append(MIN_WORD_COUNT).append(" đến ").append(MAX_WORD_COUNT)
                        .append(" từ). Nội dung quá ngắn/sơ sài hoặc file scan ảnh không trích xuất được đủ chữ.\n");
            } else if (wordCount > MAX_WORD_COUNT) {
                sb.append("• Số lượng từ vượt quá giới hạn: Tệp có ").append(wordCount)
                        .append(" từ, vượt quá mức tối đa cho phép là ").append(MAX_WORD_COUNT)
                        .append(" từ (chuẩn 1-2 trang ATS). Vui lòng cô đọng lại hồ sơ.\n");
            }

            sb.append("👉 Vui lòng bổ sung danh mục còn thiếu hoặc điều chỉnh số lượng từ (trong khoảng ")
                    .append(MIN_WORD_COUNT).append(" - ").append(MAX_WORD_COUNT).append(" từ) và nạp lại file.");
            message = sb.toString();
        }

        log.info(">>> [CvValidityValidator] Kết quả thẩm định: isValid={}, Landmarks={}/5, WordCount={}",
                isValid, landmarkCount, wordCount);

        return ValidationResult.builder()
                .valid(isValid)
                .landmarkCount(landmarkCount)
                .wordCount(wordCount)
                .message(message)
                .reasons(reasons)
                .structure(structure)
                .build();
    }
}
