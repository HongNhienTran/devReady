package com.devready.ai.cv;

import java.util.*;

/**
 * Hệ chuyên gia (Rule-based Expert System) phân tích và tổng hợp nhận xét HR
 */
public class ExpertFeedbackEngine {

    public static class FeedbackResult {
        private final double finalScore;
        private final List<String> strengths;
        private final List<String> weaknesses;
        private final List<String> recommendations;

        public FeedbackResult(double finalScore, List<String> strengths, List<String> weaknesses, List<String> recommendations) {
            this.finalScore = finalScore;
            this.strengths = strengths;
            this.weaknesses = weaknesses;
            this.recommendations = recommendations;
        }

        public double getFinalScore() {
            return finalScore;
        }

        public List<String> getStrengths() {
            return strengths;
        }

        public List<String> getWeaknesses() {
            return weaknesses;
        }

        public List<String> getRecommendations() {
            return recommendations;
        }
    }

    public static FeedbackResult generateFeedback(double cosineScore, 
                                                  TechStackMatcher.MatchResult techMatch,
                                                  CvStructureAnalyzer.StructureAnalysisResult structure,
                                                  String suggestedJob,
                                                  String requestedJob,
                                                  String requestedLevel) {
        
        List<String> strengths = new ArrayList<>();
        List<String> weaknesses = new ArrayList<>();
        List<String> recommendations = new ArrayList<>();

        // 1. Tính toán điểm cấu trúc CV (Tối đa 100 điểm)
        double structureScore = 100.0;
        int missingCount = structure.getMissingSections().size();
        structureScore -= (missingCount * 18.0);
        if (structure.getWordCount() < 150) structureScore -= 20.0;
        if (structure.getWordCount() > 1000) structureScore -= 10.0;
        structureScore = Math.max(0.0, structureScore);

        // 2. Điểm số hỗn hợp (Final Hybrid Score)
        // 40% Cosine TF-IDF + 40% Tech Match + 20% Structure
        double finalScore = (cosineScore * 40.0) + (techMatch.getMatchPercentage() * 0.40) + (structureScore * 0.20);
        finalScore = Math.round(finalScore * 10.0) / 10.0;
        finalScore = Math.min(100.0, Math.max(0.0, finalScore));

        // 3. Điểm mạnh (Strengths)
        if (techMatch.getMatchedSkills().size() >= 3) {
            strengths.add("Nắm vững các công nghệ cốt lõi được yêu cầu: " + String.join(", ", techMatch.getMatchedSkills()) + ".");
        } else if (!techMatch.getMatchedSkills().isEmpty()) {
            strengths.add("Đã bước đầu tiếp cận các công nghệ phù hợp: " + String.join(", ", techMatch.getMatchedSkills()) + ".");
        }

        if (structure.getFoundSoftSkills().size() >= 2) {
            strengths.add("Thể hiện được các kỹ năng mềm quan trọng: " + String.join(", ", structure.getFoundSoftSkills()) + ".");
        }

        if (structure.isHasProjects()) {
            strengths.add("CV có phần dự án (Projects) chứng minh kinh nghiệm thực hành thực tế, phù hợp với cấp bậc " + requestedLevel + ".");
        }

        if (structure.getWordCount() >= 250 && structure.getWordCount() <= 750) {
            strengths.add("Độ dài CV tối ưu (" + structure.getWordCount() + " từ), cấu trúc súc tích và dễ đọc quét.");
        }

        if (strengths.isEmpty()) {
            strengths.add("CV có bố cục liên hệ và trình bày rõ ràng.");
        }

        // 4. Điểm yếu (Weaknesses)
        if (!techMatch.getMissingSkills().isEmpty()) {
            weaknesses.add("Thiếu một số kỹ năng công nghệ chính trong mô tả công việc (JD): " + String.join(", ", techMatch.getMissingSkills()) + ".");
        }

        if (!structure.getMissingSections().isEmpty()) {
            weaknesses.add("Thiếu các phần thông tin quan trọng trong CV: " + String.join(", ", structure.getMissingSections()) + ".");
        }

        if (structure.getWordCount() < 150) {
            weaknesses.add("CV quá ngắn (" + structure.getWordCount() + " từ), thiếu thông tin chi tiết về kỹ năng và các dự án đã làm.");
        } else if (structure.getWordCount() > 1000) {
            weaknesses.add("CV quá dài dòng đối với cấp bậc " + requestedLevel + ", nên cô đọng các chi tiết không liên quan đến lập trình.");
        }

        if (structure.getFoundSoftSkills().isEmpty()) {
            weaknesses.add("Chưa đề cập hoặc thiếu các từ khóa thể hiện kỹ năng mềm (Làm việc nhóm, Giao tiếp, Tự học).");
        }

        // 5. Đề xuất cải thiện (Recommendations)
        if (!techMatch.getMissingSkills().isEmpty()) {
            recommendations.add("Nên dành thời gian tự học hoặc làm bài tập nhỏ để bổ sung các công nghệ còn thiếu: " + String.join(", ", techMatch.getMissingSkills()) + ".");
        }

        if (!structure.isHasProjects()) {
            recommendations.add("Bổ sung ngay mục 'Dự án cá nhân' (Personal Projects). Đối với vị trí " + requestedLevel + ", các dự án thực tế là yếu tố quyết định để nhà tuyển dụng đánh giá năng lực.");
        }

        if (structure.getWordCount() < 200) {
            recommendations.add("Hãy mở rộng nội dung CV: Viết chi tiết hơn về các dự án trường học, bài tập lớn, nêu rõ: Vai trò, Công nghệ sử dụng và Kết quả đạt được.");
        }

        if (!structure.isHasContactInfo()) {
            recommendations.add("Bổ sung đầy đủ Email và Số điện thoại lên phần đầu CV để nhà tuyển dụng có thể liên hệ.");
        }

        return new FeedbackResult(finalScore, strengths, weaknesses, recommendations);
    }
}
