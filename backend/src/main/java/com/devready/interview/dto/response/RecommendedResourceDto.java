package com.devready.interview.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Tài nguyên học tập gợi ý khắc phục điểm yếu sau phỏng vấn")
public class RecommendedResourceDto {

    @Schema(description = "Loại tài nguyên: QUIZ | FLASHCARD | QUESTION_BANK", example = "QUIZ")
    private String resourceType;

    @Schema(description = "ID của tài nguyên", example = "1")
    private Long resourceId;

    @Schema(description = "Tiêu đề tài nguyên", example = "Trắc nghiệm Spring Boot & REST API")
    private String title;

    @Schema(description = "Chủ đề / Kỹ năng", example = "Spring Boot")
    private String topic;

    @Schema(description = "Đường dẫn trực tiếp trên hệ thống", example = "/learning/quizzes/1")
    private String targetUrl;

    @Schema(description = "Lỗ hổng kiến thức hoặc chủ đề được gợi ý khắc phục", example = "Spring Bean Lifecycle & Transactional")
    private String matchedWeakness;
}
