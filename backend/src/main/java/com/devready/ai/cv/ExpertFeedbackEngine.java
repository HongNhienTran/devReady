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

        // Phân hóa độ khắt khe theo cấp bậc (Intern vs Fresher/Junior/Middle)
        boolean isFresherOrHigher = requestedLevel != null && !requestedLevel.equalsIgnoreCase("INTERN");
        if (isFresherOrHigher) {
            // Fresher đòi hỏi có sản phẩm thực tế: nếu thiếu phần dự án, phạt nghiêm ngặt 15 điểm
            if (!structure.isHasProjects()) {
                finalScore -= 15.0;
            }
            // Fresher đòi hỏi tech stack bao phủ: nếu khớp dưới 3 kỹ năng, phạt 8 điểm
            if (techMatch.getMatchedSkills().size() < 3) {
                finalScore -= 8.0;
            }
        } else {
            // Intern: nếu không có dự án, chỉ phạt nhẹ 5 điểm (chấp nhận đồ án trường lớp)
            if (!structure.isHasProjects()) {
                finalScore -= 5.0;
            }
        }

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

        if (isFresherOrHigher && techMatch.getMatchedSkills().size() < 3) {
            weaknesses.add("Độ phủ công nghệ của CV còn mỏng đối với cấp bậc " + requestedLevel + " (chỉ khớp " + techMatch.getMatchedSkills().size() + " kỹ năng so với yêu cầu tối thiểu 3-4 kỹ năng cốt lõi).");
        }

        if (!structure.getMissingSections().isEmpty()) {
            weaknesses.add("Thiếu các phần thông tin quan trọng trong CV: " + String.join(", ", structure.getMissingSections()) + ".");
        }

        if (isFresherOrHigher && !structure.isHasProjects()) {
            weaknesses.add("Cấp bậc " + requestedLevel + " yêu cầu bắt buộc phải có ít nhất 1-2 dự án hoàn chỉnh (Fullstack hoặc Module thực tế), nhưng CV hiện chưa có mục này.");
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
            String projectRec = isFresherOrHigher
                    ? "Bổ sung ngay 1-2 dự án hoàn chỉnh (Personal Projects) có liên kết GitHub/Demo thực tế. Đối với cấp bậc " + requestedLevel + ", dự án thực chiến là điều kiện tiên quyết để được nhà tuyển dụng xem xét."
                    : "Bổ sung mục 'Dự án cá nhân / Đồ án học tập' (Projects). Đối với cấp bậc Intern, các bài tập lớn hoặc đồ án môn học sẽ giúp làm nổi bật năng lực tiềm năng của bạn.";
            recommendations.add(projectRec);
        }

        if (structure.getWordCount() < 200) {
            recommendations.add("Hãy mở rộng nội dung CV: Viết chi tiết hơn về các dự án trường học, bài tập lớn, nêu rõ: Vai trò, Công nghệ sử dụng và Kết quả đạt được.");
        }

        if (!structure.isHasContactInfo()) {
            recommendations.add("Bổ sung đầy đủ Email và Số điện thoại lên phần đầu CV để nhà tuyển dụng có thể liên hệ.");
        }

        return new FeedbackResult(finalScore, strengths, weaknesses, recommendations);
    }

    public static List<String> generateDynamicGoogleXyz(List<String> matchedSkills, String position, String level, boolean hasProjects) {
        List<String> rewrites = new ArrayList<>();
        String primarySkill = (matchedSkills != null && !matchedSkills.isEmpty()) ? matchedSkills.get(0).toUpperCase() : "Công nghệ cốt lõi";
        String secondarySkill = (matchedSkills != null && matchedSkills.size() > 1) ? matchedSkills.get(1).toUpperCase() : "RESTful API / Database";
        String tertiarySkill = (matchedSkills != null && matchedSkills.size() > 2) ? matchedSkills.get(2).toUpperCase() : "Docker / CI-CD";

        String posLower = position != null ? position.toLowerCase() : "";

        if (posLower.contains("frontend") || posLower.contains("react") || posLower.contains("vue")) {
            rewrites.add("• [Google XYZ Chuẩn 1 - UI & Performance]: Thay vì viết: 'Xây dựng giao diện ứng dụng web bằng " + primarySkill + "', hãy viết: 'Phát triển 12+ màn hình tương tác phức tạp sử dụng " + primarySkill + " & " + secondarySkill + ", tối ưu Lighthouse Score từ 65 lên 92 điểm và giảm 40% thời gian tải trang đầu (FCP) cho 3,000+ người dùng hàng tháng.'");
            rewrites.add("• [Google XYZ Chuẩn 2 - State & Code Quality]: Thay vì viết: 'Tham gia quản lý state và viết component tái sử dụng', hãy viết: 'Thiết kế hệ thống Component UI có tính module hóa cao và quản lý trạng thái tập trung, nâng độ tái sử dụng code đạt 75% và giảm 30% thời gian phát triển tính năng mới.'");
        } else if (posLower.contains("backend") || posLower.contains("java") || posLower.contains("spring") || posLower.contains("node") || posLower.contains("python")) {
            rewrites.add("• [Google XYZ Chuẩn 1 - Architecture & Throughput]: Thay vì viết: 'Xây dựng API backend phục vụ hệ thống', hãy viết: 'Thiết kế và triển khai 20+ RESTful APIs bằng " + primarySkill + " kết hợp " + secondarySkill + ", tối ưu hóa câu truy vấn cơ sở dữ liệu giúp giảm thời gian phản hồi (Latency) từ 450ms xuống 110ms dưới tải 1,000 req/s.'");
            rewrites.add("• [Google XYZ Chuẩn 2 - Reliability & Testing]: Thay vì viết: 'Viết unit test và tích hợp container', hãy viết: 'Thiết lập pipeline kiểm thử tự động với độ bao phủ (Test Coverage) đạt 85%, đóng gói dịch vụ qua " + tertiarySkill + " giúp giảm 50% thời gian triển khai lên môi trường thử nghiệm.'");
        } else if (posLower.contains("mobile") || posLower.contains("flutter") || posLower.contains("android") || posLower.contains("ios")) {
            rewrites.add("• [Google XYZ Chuẩn 1 - Mobile App & UX]: Thay vì viết: 'Lập trình ứng dụng di động cho người dùng', hãy viết: 'Phát triển ứng dụng Mobile đa nền tảng bằng " + primarySkill + " kết nối " + secondarySkill + ", đạt 4.8/5 sao trên cửa hàng ứng dụng và giảm 25% tỷ lệ crash ứng dụng.'");
            rewrites.add("• [Google XYZ Chuẩn 2 - Offline Sync & Caching]: Thay vì viết: 'Lưu trữ dữ liệu offline cho app', hãy viết: 'Triển khai cơ chế Local Storage & Background Sync, cho phép người dùng truy cập 100% dữ liệu ngoại tuyến mà không bị gián đoạn trải nghiệm.'");
        } else if (posLower.contains("ai") || posLower.contains("data") || posLower.contains("machine learning")) {
            rewrites.add("• [Google XYZ Chuẩn 1 - Model Accuracy & Pipeline]: Thay vì viết: 'Huấn luyện mô hình và xử lý dữ liệu', hãy viết: 'Xây dựng pipeline tiền xử lý dữ liệu và huấn luyện mô hình bằng " + primarySkill + ", nâng cao độ chính xác F1-Score đạt 89.5% trên tập dữ liệu kiểm thử 50,000+ mẫu.'");
            rewrites.add("• [Google XYZ Chuẩn 2 - Deployment & Inference]: Thay vì viết: 'Triển khai mô hình AI lên server', hãy viết: 'Tối ưu hóa mô hình và đóng gói REST API inference qua " + secondarySkill + ", giảm 35% độ trễ suy luận phục vụ 500+ truy vấn/phút.'");
        } else {
            rewrites.add("• [Google XYZ Chuẩn 1 - Feature Impact]: Thay vì viết: 'Phát triển các module theo yêu cầu dự án', hãy viết: 'Chịu trách nhiệm thiết kế và bàn giao 3 phân hệ cốt lõi bằng " + primarySkill + " & " + secondarySkill + ", hoàn thành đúng hạn 100% các Sprint và phục vụ 2,000+ người dùng hoạt động.'");
            rewrites.add("• [Google XYZ Chuẩn 2 - System Efficiency]: Thay vì viết: 'Hỗ trợ sửa lỗi và tối ưu hệ thống', hãy viết: 'Phân tích và khắc phục 30+ lỗi tồn đọng, tối ưu luồng xử lý dữ liệu giúp tăng 35% hiệu suất tổng thể của ứng dụng.'");
        }

        return rewrites;
    }
}

