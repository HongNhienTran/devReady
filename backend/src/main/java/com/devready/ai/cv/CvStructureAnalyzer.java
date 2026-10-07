package com.devready.ai.cv;

import java.util.*;

/**
 * Đánh giá cấu trúc phân mục, độ dài và kỹ năng mềm của CV
 */
public class CvStructureAnalyzer {

    public static class StructureAnalysisResult {
        private final int wordCount;
        private final boolean hasContactInfo;
        private final boolean hasSummary;
        private final boolean hasEducation;
        private final boolean hasProjects;
        private final boolean hasExperienceOrActivities;
        private final boolean hasSkills;
        private final List<String> foundSoftSkills;
        private final List<String> missingSections;

        public StructureAnalysisResult(int wordCount, boolean hasContactInfo, boolean hasSummary,
                                       boolean hasEducation, boolean hasProjects, 
                                       boolean hasExperienceOrActivities, boolean hasSkills,
                                       List<String> foundSoftSkills, List<String> missingSections) {
            this.wordCount = wordCount;
            this.hasContactInfo = hasContactInfo;
            this.hasSummary = hasSummary;
            this.hasEducation = hasEducation;
            this.hasProjects = hasProjects;
            this.hasExperienceOrActivities = hasExperienceOrActivities;
            this.hasSkills = hasSkills;
            this.foundSoftSkills = foundSoftSkills;
            this.missingSections = missingSections;
        }

        public int getWordCount() {
            return wordCount;
        }

        public boolean isHasContactInfo() {
            return hasContactInfo;
        }

        public boolean isHasSummary() {
            return hasSummary;
        }

        public boolean isHasEducation() {
            return hasEducation;
        }

        public boolean isHasProjects() {
            return hasProjects;
        }

        public boolean isHasExperienceOrActivities() {
            return hasExperienceOrActivities;
        }

        public boolean isHasSkills() {
            return hasSkills;
        }

        public List<String> getFoundSoftSkills() {
            return foundSoftSkills;
        }

        public List<String> getMissingSections() {
            return missingSections;
        }
    }

    public static StructureAnalysisResult analyze(String cvText) {
        if (cvText == null || cvText.trim().isEmpty()) {
            return new StructureAnalysisResult(0, false, false, false, false, false, false, new ArrayList<>(), new ArrayList<>());
        }

        String lowerText = cvText.toLowerCase();
        String[] words = cvText.trim().split("\\s+");
        int wordCount = words.length;

        // Quét 5 phân mục cốt lõi chuẩn ATS quốc tế (HR Open Standards)
        boolean hasContactInfo = checkKeywords(lowerText, Arrays.asList("email", "phone", "sđt", "điện thoại", "contact", "liên hệ", "address", "địa chỉ", "gmail", "github.com"));
        boolean hasSummary = checkKeywords(lowerText, Arrays.asList("summary", "tóm tắt", "mục tiêu", "objective", "profile", "giới thiệu", "about me", "overview", "career objective", "career goal"));
        boolean hasEducation = checkKeywords(lowerText, Arrays.asList("education", "học vấn", "đại học", "trường", "university", "gpa", "bằng cấp", "đào tạo"));
        boolean hasProjects = checkKeywords(lowerText, Arrays.asList("project", "dự án", "bài tập lớn", "github", "demo", "sản phẩm", "đề tài"));
        boolean hasExperienceOrActivities = checkKeywords(lowerText, Arrays.asList("experience", "kinh nghiệm", "thực tập", "internship", "hoạt động", "câu lạc bộ", "club", "activities", "công ty", "employment"));
        boolean hasSkills = checkKeywords(lowerText, Arrays.asList("skills", "kỹ năng", "công nghệ", "tech stack", "languages", "ngôn ngữ", "chuyên môn", "competencies"));

        List<String> missingSections = new ArrayList<>();
        if (!hasContactInfo) missingSections.add("Thông tin liên hệ (Contact Information)");
        if (!hasSummary) missingSections.add("Tóm tắt nghề nghiệp / Mục tiêu (Professional Summary / Objective)");
        if (!hasSkills) missingSections.add("Kỹ năng chuyên môn (Skills & Competencies)");
        if (!hasProjects && !hasExperienceOrActivities) missingSections.add("Kinh nghiệm làm việc hoặc Dự án (Experience & Projects)");
        if (!hasEducation) missingSections.add("Học vấn & Bằng cấp (Education)");

        Map<String, List<String>> softSkillKeywords = new LinkedHashMap<>();
        softSkillKeywords.put("Làm việc nhóm (Teamwork)", Arrays.asList("teamwork", "làm việc nhóm", "phối hợp", "collaboration", "cooperation"));
        softSkillKeywords.put("Giao tiếp (Communication)", Arrays.asList("communication", "giao tiếp", "thuyết trình", "presentation", "lắng nghe"));
        softSkillKeywords.put("Giải quyết vấn đề (Problem Solving)", Arrays.asList("problem solving", "giải quyết vấn đề", "tư duy logic", "analytical"));
        softSkillKeywords.put("Khả năng tự học (Self-learning)", Arrays.asList("tự học", "self-study", "học hỏi", "learn", "chủ động"));
        softSkillKeywords.put("Đọc tài liệu tiếng Anh (English)", Arrays.asList("tiếng anh", "english", "toeic", "ielts", "đọc tài liệu", "tiếng anh chuyên ngành"));
        softSkillKeywords.put("Quản lý thời gian (Time Management)", Arrays.asList("time management", "quản lý thời gian", "tiến độ", "deadline", "đúng hạn"));
        softSkillKeywords.put("Tư duy phản biện (Critical Thinking)", Arrays.asList("critical thinking", "tư duy phản biện", "tư duy phân tích", "analytical thinking"));
        softSkillKeywords.put("Thích ứng linh hoạt (Adaptability)", Arrays.asList("adaptability", "thích ứng", "linh hoạt", "flexible", "fast learner"));
        softSkillKeywords.put("Tinh thần chủ động (Proactivity)", Arrays.asList("chủ động", "proactive", "ownership", "trách nhiệm", "initiative"));

        List<String> foundSoftSkills = new ArrayList<>();
        for (Map.Entry<String, List<String>> entry : softSkillKeywords.entrySet()) {
            if (checkKeywords(lowerText, entry.getValue())) {
                foundSoftSkills.add(entry.getKey());
            }
        }

        return new StructureAnalysisResult(
                wordCount, hasContactInfo, hasSummary, hasEducation, hasProjects, hasExperienceOrActivities, hasSkills,
                foundSoftSkills, missingSections
        );
    }

    private static boolean checkKeywords(String text, List<String> keywords) {
        for (String keyword : keywords) {
            if (text.contains(keyword)) {
                return true;
            }
        }
        return false;
    }
}
