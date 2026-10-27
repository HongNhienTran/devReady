package com.devready.interview.dto.response;

import com.devready.interview.enums.HireRecommendation;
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
@Schema(description = "Báo cáo tổng kết toàn diện chuẩn STAR, Proctoring & Khuyến nghị tuyển dụng")
public class InterviewReportResponse {

    @Schema(description = "ID báo cáo")
    private UUID id;

    @Schema(description = "ID phiên phỏng vấn")
    private UUID sessionId;

    @Schema(description = "Điểm tổng thể toàn diện (0 - 100)")
    private Float overallScore;

    @Schema(description = "Điểm kỹ thuật chuyên môn (0 - 100)")
    private Float technicalScore;

    @Schema(description = "Điểm tư duy giải quyết vấn đề (0 - 100)")
    private Float problemSolvingScore;

    @Schema(description = "Điểm kỹ năng giao tiếp (0 - 100)")
    private Float communicationScore;

    @Schema(description = "Điểm độ tự tin & tác phong (0 - 100)")
    private Float confidenceScore;

    @Schema(description = "Điểm độ tập trung ánh mắt từ MediaPipe (0 - 100)")
    private Float focusScore;

    @Schema(description = "Điểm trang phục từ MobileNet (0 - 100)")
    private Float attireScore;

    @Schema(description = "Điểm đánh giá & độ tương thích CV ATS (0 - 100)")
    private Float cvScore;

    @Schema(description = "Chi tiết mức độ khớp CV")
    private String cvMatchDetails;

    @Schema(description = "ID tệp CV được đính kèm vào phiên phỏng vấn")
    private UUID cvId;

    @Schema(description = "ID bản ghi phân tích CV ATS tương ứng trong module CV")
    private UUID cvAnalysisId;

    @Schema(description = "Mức khuyến nghị tuyển dụng (STRONG_HIRE, HIRE, TRAIN_MORE, NO_HIRE)")
    private HireRecommendation recommendation;

    @Schema(description = "Danh sách điểm mạnh của ứng viên")
    private List<String> strengths;

    @Schema(description = "Danh sách lỗ hổng kiến thức hoặc điểm cần khắc phục")
    private List<String> weaknesses;

    @Schema(description = "Đoạn văn nhận xét tổng quan chuyên nghiệp của CTO")
    private String overallSummary;

    @Schema(description = "Chi tiết phân tích năng lực 4 thành phần theo mô hình STAR (Situation, Task, Action, Result)")
    private List<String> starBreakdown;

    @Schema(description = "Lộ trình khắc phục kỹ năng 3 bước (Personalized Action Plan)")
    private List<String> actionPlan;

    @Schema(description = "Danh sách tài nguyên học tập đề xuất (Quiz, Flashcard) giúp bù đắp lỗ hổng kiến thức")
    private List<RecommendedResourceDto> recommendedResources;

    @Schema(description = "Thời điểm hoàn tất đánh giá")
    private Instant evaluatedAt;

    @Schema(description = "Danh sách năng lực chưa được đánh giá trong buổi phỏng vấn (NOT_ASSESSED)")
    private List<String> unassessedCompetencies;

    @Schema(description = "Nhận định chi tiết chuyên môn (tối đa 2 gạch đầu dòng)")
    private List<String> technicalDetails;

    @Schema(description = "Gợi ý cải thiện chuyên môn (1 câu ngắn gọn)")
    private String technicalTip;

    @Schema(description = "Nhận định chi tiết giải quyết vấn đề (tối đa 2 gạch đầu dòng)")
    private List<String> problemSolvingDetails;

    @Schema(description = "Gợi ý cải thiện giải quyết vấn đề (1 câu ngắn gọn)")
    private String problemSolvingTip;

    @Schema(description = "Nhận định chi tiết kỹ năng giao tiếp (tối đa 2 gạch đầu dòng)")
    private List<String> communicationDetails;

    @Schema(description = "Gợi ý cải thiện giao tiếp (1 câu ngắn gọn)")
    private String communicationTip;

    @Schema(description = "Nhận định chi tiết độ tập trung (tối đa 2 gạch đầu dòng)")
    private List<String> focusDetails;

    @Schema(description = "Gợi ý cải thiện độ tập trung (1 câu ngắn gọn)")
    private String focusTip;

    @Schema(description = "Nhận định chi tiết tác phong (tối đa 2 gạch đầu dòng)")
    private List<String> attireDetails;

    @Schema(description = "Gợi ý cải thiện tác phong (1 câu ngắn gọn)")
    private String attireTip;
}
