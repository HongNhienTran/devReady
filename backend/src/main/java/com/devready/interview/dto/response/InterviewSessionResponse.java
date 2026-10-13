package com.devready.interview.dto.response;

import com.devready.interview.enums.InterviewMode;
import com.devready.interview.enums.InterviewStage;
import com.devready.interview.enums.InterviewStatus;
import com.devready.interview.enums.InterviewType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Thông tin chi tiết phiên phỏng vấn giả lập")
public class InterviewSessionResponse {

    @Schema(description = "ID phiên phỏng vấn")
    private UUID id;

    @Schema(description = "ID ứng viên")
    private UUID candidateId;

    @Schema(description = "ID CV liên kết (nếu có)")
    private UUID cvId;

    @Schema(description = "Chế độ phỏng vấn (VIDEO_CALL / TEXT_CHAT)")
    private InterviewMode mode;

    @Schema(description = "Loại phỏng vấn (FULL / TECHNICAL / BEHAVIORAL)")
    private InterviewType type;

    @Schema(description = "Trạng thái phiên (INITIALIZED, IN_PROGRESS, COMPLETED, CANCELLED)")
    private InterviewStatus status;

    @Schema(description = "Vị trí ứng tuyển")
    private String position;

    @Schema(description = "Cấp bậc")
    private String level;

    @Schema(description = "Chủ đề trọng tâm")
    private String topic;

    @Schema(description = "Giai đoạn FSM hiện tại")
    private InterviewStage currentStage;

    @Schema(description = "Tiêu đề hiển thị thân thiện của giai đoạn hiện tại")
    private String currentStageTitle;

    @Schema(description = "Chỉ số câu hỏi hiện tại")
    private Integer currentQuestionIndex;

    @Schema(description = "Tổng số câu hỏi trong phiên")
    private Integer totalQuestions;

    @Schema(description = "Phần trăm tiến độ phỏng vấn (0 - 100%)")
    private Integer progressPercentage;

    @Schema(description = "Điểm tổng kết buổi phỏng vấn (nếu đã hoàn thành)")
    private Float overallScore;

    @Schema(description = "Thời điểm bắt đầu")
    private Instant startedAt;

    @Schema(description = "Thời điểm kết thúc")
    private Instant endedAt;

    @Schema(description = "Thời điểm khởi tạo")
    private Instant createdAt;

    @Schema(description = "Danh sách tất cả các câu hỏi trong phiên")
    private List<InterviewQuestionResponse> questions;

    @Schema(description = "Thời lượng phỏng vấn (phút)")
    private Integer durationMinutes;

    @Schema(description = "Danh sách các module đã thực hiện trong phiên")
    private List<String> activeModules;

    @Schema(description = "Danh sách năng lực chưa được đánh giá (NOT_ASSESSED)")
    private List<String> unassessedCompetencies;
}
