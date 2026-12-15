package com.devready.ai.service;

/**
 * Khâu nghiệp vụ gọi LLM. Mỗi khâu có thể cấu hình chuỗi model riêng (ai.routes.*).
 */
public enum AiTask {
    /** Mọi lời gọi không thuộc các khâu dưới: dùng thứ tự provider và model mặc định. */
    DEFAULT,
    /** Chấm điểm từng câu trả lời phỏng vấn. */
    ANSWER_EVALUATION,
    /** Sinh câu hỏi phỏng vấn. */
    QUESTION_GENERATION,
    /** Viết nhận xét cho báo cáo cuối buổi phỏng vấn. */
    FINAL_REPORT
}
