package com.devready.interview.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Dữ liệu phân tích tiến trình và sự phát triển qua các lần phỏng vấn của ứng viên")
public class InterviewProgressionResponse {

    @Schema(description = "Vị trí đang lọc (hoặc 'ALL' nếu xem tất cả)")
    private String selectedPosition;

    @Schema(description = "Danh sách tất cả các vị trí ứng viên đã từng thực hiện phỏng vấn")
    private List<String> availablePositions;

    @Schema(description = "Tổng số phiên phỏng vấn đã hoàn thành cho vị trí này")
    private int totalSessions;

    @Schema(description = "Điểm tổng thể trung bình")
    private Double averageScore;

    @Schema(description = "Điểm cao nhất đạt được")
    private Double highestScore;

    @Schema(description = "Điểm của phiên phỏng vấn gần nhất")
    private Double latestScore;

    @Schema(description = "Điểm của phiên phỏng vấn đầu tiên")
    private Double firstScore;

    @Schema(description = "Tỷ lệ tăng trưởng điểm số (%) giữa phiên gần nhất so với phiên đầu tiên")
    private Double growthPercentage;

    @Schema(description = "Tỷ lệ đề xuất tuyển dụng (%) (HIRE / STRONG_HIRE)")
    private Double hireRatePercentage;

    @Schema(description = "Chỉ số Radar năng lực 5 chiều của phiên đầu tiên (Technical, ProblemSolving, Communication, Confidence, Focus)")
    private Map<String, Double> radarFirstSession;

    @Schema(description = "Chỉ số Radar năng lực 5 chiều của phiên gần nhất (Technical, ProblemSolving, Communication, Confidence, Focus)")
    private Map<String, Double> radarLatestSession;

    @Schema(description = "Dòng thời gian các phiên theo thứ tự thời gian tăng dần để vẽ biểu đồ tiến độ")
    private List<SessionTimelinePoint> timeline;

    @Schema(description = "Danh sách các điểm yếu/lỗ hổng đã được khắc phục qua các phiên")
    private List<String> resolvedWeaknesses;

    @Schema(description = "Danh sách các thế mạnh bền vững được duy trì qua các phiên")
    private List<String> persistentStrengths;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @Schema(description = "Điểm dữ liệu của một phiên phỏng vấn trên biểu đồ tiến trình")
    public static class SessionTimelinePoint {
        private UUID sessionId;
        private int sessionIndex;
        private String position;
        private String level;
        private String mode;
        private Instant date;
        private Float overallScore;
        private Float technicalScore;
        private Float problemSolvingScore;
        private Float communicationScore;
        private Float confidenceScore;
        private String recommendation;
    }
}
