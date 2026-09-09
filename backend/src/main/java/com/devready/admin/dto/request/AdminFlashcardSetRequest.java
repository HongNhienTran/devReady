package com.devready.admin.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminFlashcardSetRequest {

    @NotBlank(message = "Tiêu đề bộ flashcard không được để trống")
    private String title;

    @NotBlank(message = "Chủ đề / Công nghệ không được để trống")
    private String topic;

    @NotBlank(message = "Vị trí mục tiêu không được để trống")
    private String targetPosition;

    @NotNull(message = "Danh sách thẻ không được để trống")
    @Size(min = 5, message = "Mỗi bộ flashcard phải có tối thiểu 5 thẻ")
    @Valid
    private List<FlashcardCardItemRequest> cards;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class FlashcardCardItemRequest {
        private UUID id;

        @NotBlank(message = "Nội dung mặt trước (Thuật ngữ/Câu hỏi) không được để trống")
        private String term;

        @NotBlank(message = "Nội dung mặt sau (Định nghĩa/Giải thích) không được để trống")
        private String definition;

        private Integer sortOrder;
    }
}
