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

    public static final int MIN_WORD_COUNT = 40;
    public static final int MAX_WORD_COUNT = 4000;
    public static final int MIN_VALIDITY_SCORE = 45;

    @Getter
    @Builder
    public static class ValidationResult {
        private final boolean valid;
        private final int validityScore;
        private final String message;
        private final List<String> reasons;
        private final CvStructureAnalyzer.StructureAnalysisResult structure;
    }

    /**
     * Thẩm định văn bản trích xuất xem có thỏa mãn các tiêu chuẩn tối thiểu của một bản CV hay không
     */
    public static ValidationResult validate(String cvText) {
        if (cvText == null || cvText.trim().isEmpty()) {
            return ValidationResult.builder()
                    .valid(false)
                    .validityScore(0)
                    .message("Tệp tải lên không có nội dung văn bản (tệp rỗng hoặc tệp quét scan ảnh không có lớp văn bản OCR). Vui lòng kiểm tra lại.")
                    .reasons(List.of("Văn bản rỗng"))
                    .build();
        }

        CvStructureAnalyzer.StructureAnalysisResult structure = CvStructureAnalyzer.analyze(cvText);
        int wordCount = structure.getWordCount();
        List<String> reasons = new ArrayList<>();

        if (wordCount < MIN_WORD_COUNT) {
            reasons.add("Số lượng từ quá ít (" + wordCount + " từ), một bản CV hợp lệ cần tối thiểu từ " + MIN_WORD_COUNT + " từ trở lên.");
        } else if (wordCount > MAX_WORD_COUNT) {
            reasons.add("Văn bản quá dài (" + wordCount + " từ), vượt quá giới hạn của một bản hồ sơ ứng tuyển.");
        }

        // Đếm các nhóm phân mục nhận diện cốt lõi
        int landmarkCount = 0;
        if (structure.isHasContactInfo()) landmarkCount++;
        if (structure.isHasSkills()) landmarkCount++;
        if (structure.isHasExperienceOrActivities() || structure.isHasProjects()) landmarkCount++;
        if (structure.isHasEducation()) landmarkCount++;

        if (landmarkCount < 2) {
            reasons.add("Thiếu các phân mục đặc trưng của CV (chỉ tìm thấy " + landmarkCount + "/4 nhóm: Thông tin liên hệ, Kỹ năng, Kinh nghiệm/Dự án, Học vấn).");
        }

        // Tính điểm Resume Validity Score (0 - 100)
        // 1. Phân mục cốt lõi (tối đa 50 điểm: 12.5 điểm / phân mục)
        int landmarkScore = landmarkCount * 13;
        // 2. Độ dài văn bản hợp lý (tối đa 25 điểm)
        int lengthScore = (wordCount >= 60 && wordCount <= 2500) ? 25 : (wordCount >= 40 ? 15 : 0);
        // 3. Thông tin liên hệ & Kỹ năng/Dự án (tối đa 25 điểm)
        int essentialScore = 0;
        if (structure.isHasContactInfo()) essentialScore += 10;
        if (structure.isHasSkills() || structure.isHasProjects()) essentialScore += 15;

        int validityScore = Math.min(100, landmarkScore + lengthScore + essentialScore);

        boolean isValid = validityScore >= MIN_VALIDITY_SCORE && landmarkCount >= 2 && wordCount >= MIN_WORD_COUNT;

        String message;
        if (isValid) {
            message = "Tài liệu hợp lệ tiêu chuẩn CV.";
        } else {
            message = "Tài liệu tải lên không đủ tiêu chuẩn của một bản CV (Hồ sơ ứng tuyển). " +
                    "Hệ thống không tìm thấy các phân mục cơ bản bắt buộc (như Kỹ năng, Kinh nghiệm làm việc, Dự án hoặc Học vấn). " +
                    "Vui lòng kiểm tra lại file định dạng PDF/Word chứa hồ sơ xin việc của bạn.";
        }

        log.info(">>> [CvValidityValidator] Kết quả thẩm định: isValid={}, Score={}/100, Landmarks={}/4, WordCount={}",
                isValid, validityScore, landmarkCount, wordCount);

        return ValidationResult.builder()
                .valid(isValid)
                .validityScore(validityScore)
                .message(message)
                .reasons(reasons)
                .structure(structure)
                .build();
    }
}
