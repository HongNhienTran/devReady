package com.devready.interview.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewStarRewriteResponse {
    private String improvedAnswer;
    private String situation;
    private String task;
    private String action;
    private String result;
    private List<String> keyImprovements;
    private boolean fallback;
    /** Câu hỏi thuộc nhóm hành vi / kinh nghiệm thực tế nên dùng cấu trúc STAR. */
    private boolean starApplicable;
    /** Câu trả lời trống, bị bỏ qua hoặc quá ngắn để viết lại. */
    private boolean insufficientAnswer;
    /** Đã loại câu chứa số liệu mà ứng viên không cung cấp. */
    private boolean removedUnverifiedNumbers;
    /** Thông tin ứng viên nên bổ sung nếu có thật. */
    private List<String> missingDetails;
}
