package com.devready.interview.service;

import com.devready.common.enums.DifficultyLevel;
import com.devready.common.enums.InterviewModule;
import com.devready.common.enums.TargetLevel;
import com.devready.interview.dto.InterviewBlueprintDto;
import com.devready.interview.entity.InterviewQuestionBank;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

public interface InterviewQuestionBankService {

    /**
     * Tìm các câu hỏi phù hợp với vị trí, cấp bậc và từ khóa kỹ năng
     */
    List<InterviewQuestionBank> findQuestionsForSession(String position, String level, String topic, String cvSkills, int limit);

    /**
     * Xây dựng Bản đồ phỏng vấn thích ứng thông minh (CV-Driven Interview Blueprint)
     *
     * @param cvProjects tên các dự án đã tách từ CV (có thể rỗng)
     */
    InterviewBlueprintDto buildInterviewBlueprint(String position, String level, String topic, String cvSkills, List<String> cvProjects, String cvMissingSkills);

    /**
     * Tìm câu hỏi thay thế từ Ngân hàng câu hỏi theo cấp bậc của phiên (INTERN/FRESHER), đúng category
     * và chuỗi độ khó suy ra từ độ khó mong muốn. Không fallback sang cấp bậc hay category khác.
     */
    InterviewQuestionBank findReplacementQuestion(String position, TargetLevel targetLevel, DifficultyLevel difficultyLevel,
            String category, String keyword, Set<String> excludedQuestions);

    /**
     * Tìm câu hỏi thay thế chỉ trong đúng cấp bậc {@code targetLevel}, đúng {@code category} và đúng tập độ khó
     * {@code allowedDifficulties} (theo thứ tự ưu tiên). Không bao giờ fallback sang cấp bậc, category hay độ khó khác;
     * độ khó vượt trần của cấp bậc (vd. ADVANCED với INTERN) bị loại.
     * Trong cùng category & độ khó: ưu tiên câu cùng {@code preferredModule}, rồi câu khớp nhiều {@code keyword} hơn.
     * Trả về null nếu không có câu phù hợp (kể cả khi category rỗng) để caller giữ nguyên câu hiện tại.
     */
    InterviewQuestionBank findReplacementQuestion(String position, TargetLevel targetLevel,
            List<DifficultyLevel> allowedDifficulties, InterviewModule preferredModule,
            String category, String keyword, Set<String> excludedQuestions);

    /**
     * Phân loại câu hỏi trong Ngân hàng vào một trong 8 Module phỏng vấn
     */
    InterviewModule classifyQuestionModule(InterviewQuestionBank question);

    /**
     * Tìm kiếm và phân nhóm câu hỏi theo từng module phù hợp từ Question Bank.
     * Câu có nội dung nằm trong {@code recentQuestions} xếp cuối, chỉ được dùng khi thiếu câu mới.
     */
    Map<InterviewModule, List<InterviewQuestionBank>> findQuestionsByModules(
            String position,
            String level,
            String topic,
            String cvSkills,
            Set<InterviewModule> enabledModules,
            Set<String> recentQuestions);

    /**
     * Truy xuất Barem đáp án chuẩn gần nghĩa nhất từ Ngân hàng câu hỏi bằng Hybrid RAG (TF-IDF Cosine + Keyword Overlap)
     */
    default Optional<InterviewQuestionBank> retrieveBestGroundTruthByRag(String position, String questionText) {
        return Optional.empty();
    }
}
