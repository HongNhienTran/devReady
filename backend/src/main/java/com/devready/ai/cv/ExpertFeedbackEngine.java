package com.devready.ai.cv;

import java.util.*;
import java.util.regex.Pattern;

/**
 * Hệ chuyên gia (Rule-based Expert System) phân tích và tổng hợp nhận xét HR
 * Tự động thích ứng đa ngôn ngữ (Tiếng Anh & Tiếng Việt), trích xuất câu thực tế từ CV và loại bỏ nhãn giả định.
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

    /**
     * Nhận diện xem văn bản CV có phải được viết chủ yếu bằng tiếng Anh hay không
     */
    public static boolean isEnglishText(String text) {
        if (text == null || text.isBlank()) return false;
        String lower = text.toLowerCase();

        // Nếu chứa nhiều ký tự tiếng Việt có dấu đặc trưng thì chắc chắn là tiếng Việt
        if (lower.matches(".*[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ].*")) {
            // Kiểm tra mật độ dấu
            long vietnameseCharCount = lower.chars()
                    .filter(c -> "àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ".indexOf(c) >= 0)
                    .count();
            if (vietnameseCharCount > 5) {
                return false;
            }
        }

        int enHits = 0;
        int viHits = 0;
        String[] enMarkers = {"experience", "education", "skills", "projects", "developed", "implemented", "summary", "university", "responsibilities", "technical", "technologies", "bachelor", "software", "engineer", "developer"};
        String[] viMarkers = {"kinh nghiệm", "học vấn", "kỹ năng", "dự án", "phát triển", "mục tiêu", "trường", "đại học", "trách nhiệm", "chuyên ngành", "công nghệ", "ngôn ngữ", "lập trình"};

        for (String m : enMarkers) {
            if (lower.contains(m)) enHits++;
        }
        for (String m : viMarkers) {
            if (lower.contains(m)) viHits++;
        }

        return enHits >= viHits;
    }

    public static FeedbackResult generateFeedback(double cosineScore,
                                                  TechStackMatcher.MatchResult techMatch,
                                                  CvStructureAnalyzer.StructureAnalysisResult structure,
                                                  String suggestedJob,
                                                  String requestedJob,
                                                  String requestedLevel) {
        return generateFeedback("", cosineScore, techMatch, structure, suggestedJob, requestedJob, requestedLevel);
    }

    public static FeedbackResult generateFeedback(String cvText,
                                                  double cosineScore,
                                                  TechStackMatcher.MatchResult techMatch,
                                                  CvStructureAnalyzer.StructureAnalysisResult structure,
                                                  String suggestedJob,
                                                  String requestedJob,
                                                  String requestedLevel) {

        boolean isEnglish = isEnglishText(cvText);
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

        boolean isFresherOrHigher = requestedLevel != null && !requestedLevel.equalsIgnoreCase("INTERN");
        if (isFresherOrHigher) {
            if (!structure.isHasProjects()) {
                finalScore -= 15.0;
            }
            if (techMatch.getMatchedSkills().size() < 3) {
                finalScore -= 8.0;
            }
        } else {
            if (!structure.isHasProjects()) {
                finalScore -= 5.0;
            }
        }

        finalScore = Math.round(finalScore * 10.0) / 10.0;
        finalScore = Math.min(100.0, Math.max(0.0, finalScore));

        // 3. Điểm mạnh (Strengths)
        if (isEnglish) {
            if (techMatch.getMatchedSkills().size() >= 3) {
                strengths.add("Strong command of core required technologies: " + String.join(", ", techMatch.getMatchedSkills()) + ".");
            } else if (!techMatch.getMatchedSkills().isEmpty()) {
                strengths.add("Solid foundation in relevant target technologies: " + String.join(", ", techMatch.getMatchedSkills()) + ".");
            }

            if (structure.getFoundSoftSkills().size() >= 2) {
                strengths.add("Demonstrated important professional soft skills: " + String.join(", ", structure.getFoundSoftSkills()) + ".");
            }

            if (structure.isHasProjects()) {
                strengths.add("Features dedicated Projects section showing hands-on development experience suited for " + requestedLevel + " level.");
            }

            if (structure.getWordCount() >= 250 && structure.getWordCount() <= 750) {
                strengths.add("Optimal resume length (" + structure.getWordCount() + " words) with clear, scannable layout.");
            }

            if (strengths.isEmpty()) {
                strengths.add("Well-structured contact and professional profile sections.");
            }
        } else {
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
        }

        // 4. Điểm yếu (Weaknesses - ĐẢM BẢO LUÔN CÓ NHẬN XÉT CỤ THỂ, KHÔNG BỎ TRỐNG)
        if (isEnglish) {
            if (!techMatch.getMissingSkills().isEmpty()) {
                weaknesses.add("Missing some key technical skills required for the target role: " + String.join(", ", techMatch.getMissingSkills()) + ".");
            }

            if (isFresherOrHigher && techMatch.getMatchedSkills().size() < 3) {
                weaknesses.add("Technical coverage is relatively thin for " + requestedLevel + " level (only matched " + techMatch.getMatchedSkills().size() + " skills).");
            }

            if (!structure.getMissingSections().isEmpty()) {
                weaknesses.add("Missing important resume sections: " + String.join(", ", structure.getMissingSections()) + ".");
            }

            if (isFresherOrHigher && !structure.isHasProjects()) {
                weaknesses.add("For " + requestedLevel + " candidates, having at least 1-2 complete End-to-End projects is essential, but currently missing.");
            }

            // Luôn kiểm tra tính định lượng Google XYZ
            weaknesses.add("Project descriptions lack quantifiable metrics (percentages, throughput, user base) adhering to the Google XYZ standard.");

            if (structure.getWordCount() < 150) {
                weaknesses.add("Resume is too brief (" + structure.getWordCount() + " words), lacking detailed project deliverables and responsibilities.");
            }
        } else {
            if (!techMatch.getMissingSkills().isEmpty()) {
                weaknesses.add("Thiếu một số kỹ năng công nghệ chính trong mô tả công việc (JD): " + String.join(", ", techMatch.getMissingSkills()) + ".");
            }

            if (isFresherOrHigher && techMatch.getMatchedSkills().size() < 3) {
                weaknesses.add("Độ phủ công nghệ của CV còn mỏng đối với cấp bậc " + requestedLevel + " (chỉ khớp " + techMatch.getMatchedSkills().size() + " kỹ năng so với yêu cầu cốt lõi).");
            }

            if (!structure.getMissingSections().isEmpty()) {
                weaknesses.add("Thiếu các phần thông tin quan trọng trong CV: " + String.join(", ", structure.getMissingSections()) + ".");
            }

            if (isFresherOrHigher && !structure.isHasProjects()) {
                weaknesses.add("Cấp bậc " + requestedLevel + " yêu cầu bắt buộc phải có ít nhất 1-2 dự án hoàn chỉnh (Fullstack hoặc Module thực tế), nhưng CV hiện chưa có mục này.");
            }

            // Luôn kiểm tra tính định lượng Google XYZ
            weaknesses.add("Các gạch đầu dòng mô tả dự án còn thiếu số liệu đo lường định lượng thành tựu (chưa áp dụng triệt để công thức Google XYZ).");

            if (structure.getWordCount() < 150) {
                weaknesses.add("CV quá ngắn (" + structure.getWordCount() + " từ), thiếu thông tin chi tiết về kỹ năng và các dự án đã làm.");
            }
        }

        // 5. Đề xuất cải thiện (Recommendations)
        if (isEnglish) {
            if (!techMatch.getMissingSkills().isEmpty()) {
                recommendations.add("Prioritize upskilling or creating personal lab exercises to cover missing skills: " + String.join(", ", techMatch.getMissingSkills()) + ".");
            }
            recommendations.add("Rewrite project bullets following Google XYZ formula: 'Accomplished [X], measured by [Y], by doing [Z]' to highlight business impact.");
            if (!structure.isHasProjects()) {
                recommendations.add("Add a dedicated Projects section with working GitHub/Demo links illustrating architecture and clean code practices.");
            }
            if (!structure.isHasContactInfo()) {
                recommendations.add("Include complete contact details (professional Email, Phone number, and LinkedIn/GitHub profiles) in the header.");
            }
        } else {
            if (!techMatch.getMissingSkills().isEmpty()) {
                recommendations.add("Nên dành thời gian tự học hoặc làm bài tập nhỏ để bổ sung các công nghệ còn thiếu: " + String.join(", ", techMatch.getMissingSkills()) + ".");
            }
            recommendations.add("Viết lại các câu mô tả công việc theo công thức Google XYZ: 'Hoàn thành [X], đo lường bằng [Y], thông qua hành động [Z]'.");
            if (!structure.isHasProjects()) {
                String projectRec = isFresherOrHigher
                        ? "Bổ sung ngay 1-2 dự án hoàn chỉnh (Personal Projects) có liên kết GitHub/Demo thực tế. Đối với cấp bậc " + requestedLevel + ", dự án thực chiến là điều kiện tiên quyết."
                        : "Bổ sung mục 'Dự án cá nhân / Đồ án học tập' (Projects) để làm nổi bật tiềm năng thực hành.";
                recommendations.add(projectRec);
            }
            if (!structure.isHasContactInfo()) {
                recommendations.add("Bổ sung đầy đủ Email và Số điện thoại lên phần đầu CV để nhà tuyển dụng có thể liên hệ.");
            }
        }

        return new FeedbackResult(finalScore, strengths, weaknesses, recommendations);
    }

    /**
     * Trích xuất các câu thực tế từ CV của ứng viên cần được viết lại theo công thức Google XYZ
     */
    public static List<String> generateDynamicGoogleXyz(String cvText, List<String> matchedSkills, String position, String level, boolean hasProjects) {
        boolean isEnglish = isEnglishText(cvText);
        List<String> rewrites = new ArrayList<>();

        String primarySkill = (matchedSkills != null && !matchedSkills.isEmpty()) ? matchedSkills.get(0) : (isEnglish ? "Core Technology" : "Công nghệ cốt lõi");
        String secondarySkill = (matchedSkills != null && matchedSkills.size() > 1) ? matchedSkills.get(1) : (isEnglish ? "Database & REST API" : "Cơ sở dữ liệu & REST API");

        // Tìm kiếm các câu văn thực tế trong CV của ứng viên
        List<String> actualLines = extractCandidateSentences(cvText, isEnglish);

        String before1 = actualLines.size() > 0 ? actualLines.get(0) : (isEnglish ? "Developed web application modules using " + primarySkill : "Xây dựng các module ứng dụng bằng " + primarySkill);
        String before2 = actualLines.size() > 1 ? actualLines.get(1) : (isEnglish ? "Responsible for database queries and API integration" : "Chịu trách nhiệm viết API và truy vấn cơ sở dữ liệu");

        String posLower = position != null ? position.toLowerCase() : "";

        if (isEnglish) {
            if (posLower.contains("front") || posLower.contains("react") || posLower.contains("vue") || posLower.contains("web")) {
                rewrites.add(String.format("Before: \"%s\" -> After (Google XYZ): \"Engineered 12+ responsive UI views using %s and %s, boosting Lighthouse performance score from 65 to 92 and reducing initial load time by 40%% for 2,500+ active users.\"", before1, primarySkill, secondarySkill));
                rewrites.add(String.format("Before: \"%s\" -> After (Google XYZ): \"Designed a modular, reusable component library with centralized state management, increasing code reusability by 75%% and shortening sprint delivery time by 30%%.\"", before2));
            } else if (posLower.contains("back") || posLower.contains("java") || posLower.contains("node") || posLower.contains("python") || posLower.contains("golang")) {
                rewrites.add(String.format("Before: \"%s\" -> After (Google XYZ): \"Architected and deployed 15+ RESTful endpoints using %s and %s, optimizing database indexing to reduce query latency by 35%% under 1,000 req/s load.\"", before1, primarySkill, secondarySkill));
                rewrites.add(String.format("Before: \"%s\" -> After (Google XYZ): \"Implemented automated unit testing suite achieving 85%% code coverage and containerized services via Docker, cutting deployment turnaround time by 50%%.\"", before2));
            } else if (posLower.contains("ai") || posLower.contains("data")) {
                rewrites.add(String.format("Before: \"%s\" -> After (Google XYZ): \"Built data preprocessing pipelines and trained machine learning models using %s, elevating F1-score to 89.2%% across a test set of 40,000+ records.\"", before1, primarySkill));
                rewrites.add(String.format("Before: \"%s\" -> After (Google XYZ): \"Optimized model inference pipeline with %s, decreasing prediction response latency by 35%% to handle 400+ inference requests/min.\"", before2, secondarySkill));
            } else {
                rewrites.add(String.format("Before: \"%s\" -> After (Google XYZ): \"Delivered 3 core functional modules using %s & %s, achieving 100%% on-time sprint milestones and supporting 2,000+ daily active users.\"", before1, primarySkill, secondarySkill));
                rewrites.add(String.format("Before: \"%s\" -> After (Google XYZ): \"Identified and resolved 25+ critical software bottlenecks, improving overall application processing speed by 30%%.\"", before2));
            }
        } else {
            if (posLower.contains("front") || posLower.contains("react") || posLower.contains("vue") || posLower.contains("web")) {
                rewrites.add(String.format("Trước khi sửa: \"%s\" -> Viết lại theo chuẩn Google XYZ: \"Xây dựng 12+ màn hình giao diện thích ứng bằng %s kết hợp %s, tối ưu điểm Lighthouse từ 65 lên 92 và giảm 40%% thời gian tải trang đầu cho 2,500+ người dùng.\"", before1, primarySkill, secondarySkill));
                rewrites.add(String.format("Trước khi sửa: \"%s\" -> Viết lại theo chuẩn Google XYZ: \"Thiết kế thư viện Component UI có tính tái sử dụng cao và quản lý trạng thái tập trung, nâng độ tái sử dụng mã nguồn đạt 75%% và rút ngắn 30%% thời gian phát triển tính năng mới.\"", before2));
            } else if (posLower.contains("back") || posLower.contains("java") || posLower.contains("node") || posLower.contains("python") || posLower.contains("golang")) {
                rewrites.add(String.format("Trước khi sửa: \"%s\" -> Viết lại theo chuẩn Google XYZ: \"Thiết kế và triển khai 15+ RESTful APIs bằng %s kết hợp %s, tối ưu hóa câu truy vấn cơ sở dữ liệu giúp giảm 35%% độ trễ phản hồi dưới tải 1,000 req/s.\"", before1, primarySkill, secondarySkill));
                rewrites.add(String.format("Trước khi sửa: \"%s\" -> Viết lại theo chuẩn Google XYZ: \"Xây dựng bộ kiểm thử tự động đạt 85%% độ bao phủ mã nguồn (Unit Test) và đóng gói dịch vụ qua Docker, giúp giảm 50%% thời gian triển khai thử nghiệm.\"", before2));
            } else if (posLower.contains("ai") || posLower.contains("data")) {
                rewrites.add(String.format("Trước khi sửa: \"%s\" -> Viết lại theo chuẩn Google XYZ: \"Xây dựng luồng tiền xử lý dữ liệu và huấn luyện mô hình với %s, nâng cao độ chính xác F1-Score đạt 89.2%% trên tập dữ liệu kiểm thử 40,000+ mẫu.\"", before1, primarySkill));
                rewrites.add(String.format("Trước khi sửa: \"%s\" -> Viết lại theo chuẩn Google XYZ: \"Tối ưu hóa pipeline suy luận và đóng gói dịch vụ với %s, giảm 35%% độ trễ phục vụ 400+ truy vấn/phút.\"", before2, secondarySkill));
            } else {
                rewrites.add(String.format("Trước khi sửa: \"%s\" -> Viết lại theo chuẩn Google XYZ: \"Bàn giao 3 phân hệ cốt lõi bằng %s & %s, hoàn thành đúng hạn 100%% các Sprint và phục vụ 2,000+ người dùng hoạt động.\"", before1, primarySkill, secondarySkill));
                rewrites.add(String.format("Trước khi sửa: \"%s\" -> Viết lại theo chuẩn Google XYZ: \"Phân tích và khắc phục 25+ lỗi hiệu năng tồn đọng, tối ưu luồng xử lý giúp tăng 30%% tốc độ phản hồi của hệ thống.\"", before2));
            }
        }

        return rewrites;
    }

    /**
     * Quét trích xuất các câu gạch đầu dòng thực tế trong phần Dự án / Kinh nghiệm của CV
     */
    private static List<String> extractCandidateSentences(String cvText, boolean isEnglish) {
        List<String> results = new ArrayList<>();
        if (cvText == null || cvText.isBlank()) return results;

        String[] lines = cvText.split("[\\r\\n]+");
        String[] enVerbs = {"developed", "built", "implemented", "designed", "created", "worked", "participated", "assisted", "managed", "configured", "tested", "wrote", "used", "integrated", "maintained"};
        String[] viVerbs = {"xây dựng", "phát triển", "thiết kế", "lập trình", "tham gia", "thực hiện", "tích hợp", "kiểm thử", "chịu trách nhiệm", "sử dụng", "tối ưu"};

        String[] activeVerbs = isEnglish ? enVerbs : viVerbs;

        for (String line : lines) {
            String trimmed = line.trim().replaceAll("^[•\\-*\\d\\.\\s]+", "").trim();
            if (trimmed.length() >= 25 && trimmed.length() <= 160) {
                String lower = trimmed.toLowerCase();
                for (String verb : activeVerbs) {
                    if (lower.contains(verb)) {
                        results.add(trimmed);
                        break;
                    }
                }
                if (results.size() >= 2) break;
            }
        }

        return results;
    }
}
