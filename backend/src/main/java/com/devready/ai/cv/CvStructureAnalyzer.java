package com.devready.ai.cv;

import java.util.*;

/**
 * Đánh giá cấu trúc phân mục, độ dài và kỹ năng mềm của CV
 */
public class CvStructureAnalyzer {

    public static class StructureAnalysisResult {
        private final int wordCount;
        private final boolean hasContactInfo;
        private final boolean hasEducation;
        private final boolean hasProjects;
        private final boolean hasExperienceOrActivities;
        private final boolean hasSkills;
        private final List<String> foundSoftSkills;
        private final List<String> missingSections;

        public StructureAnalysisResult(int wordCount, boolean hasContactInfo, boolean hasEducation, 
                                       boolean hasProjects, boolean hasExperienceOrActivities, boolean hasSkills,
                                       List<String> foundSoftSkills, List<String> missingSections) {
            this.wordCount = wordCount;
            this.hasContactInfo = hasContactInfo;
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
            return new StructureAnalysisResult(0, false, false, false, false, false, new ArrayList<>(), new ArrayList<>());
        }

        String lowerText = cvText.toLowerCase();
        String[] words = cvText.trim().split("\\s+");
        int wordCount = words.length;

        boolean hasContactInfo = checkKeywords(lowerText, Arrays.asList("email", "phone", "sđt", "điện thoại", "contact", "liên hệ", "address", "địa chỉ", "gmail", "github.com"));
        boolean hasEducation = checkKeywords(lowerText, Arrays.asList("education", "học vấn", "đại học", "trường", "university", "gpa", "bằng cấp", "đào tạo"));
        boolean hasProjects = checkKeywords(lowerText, Arrays.asList("project", "dự án", "bài tập lớn", "github", "demo", "sản phẩm", "đề tài"));
        boolean hasExperienceOrActivities = checkKeywords(lowerText, Arrays.asList("experience", "kinh nghiệm", "thực tập", "internship", "hoạt động", "câu lạc bộ", "club", "activities", "công ty"));
        boolean hasSkills = checkKeywords(lowerText, Arrays.asList("skills", "kỹ năng", "công nghệ", "tech stack", "languages", "ngôn ngữ"));

        List<String> missingSections = new ArrayList<>();
        if (!hasContactInfo) missingSections.add("Thông tin liên hệ (Email/Số điện thoại)");
        if (!hasEducation) missingSections.add("Học vấn (Trường học/Đại học)");
        if (!hasProjects) missingSections.add("Dự án cá nhân / Dự án thực tế");
        if (!hasExperienceOrActivities) missingSections.add("Kinh nghiệm làm việc hoặc Hoạt động");
        if (!hasSkills) missingSections.add("Kỹ năng chuyên môn");

        Map<String, List<String>> softSkillKeywords = new LinkedHashMap<>();
        softSkillKeywords.put("Làm việc nhóm (Teamwork)", Arrays.asList("teamwork", "làm việc nhóm", "phối hợp", "collaboration", "cooperation"));
        softSkillKeywords.put("Giao tiếp (Communication)", Arrays.asList("communication", "giao tiếp", "thuyết trình", "presentation", "lắng nghe"));
        softSkillKeywords.put("Giải quyết vấn đề (Problem Solving)", Arrays.asList("problem solving", "giải quyết vấn đề", "tư duy logic", "analytical"));
        softSkillKeywords.put("Khả năng tự học (Self-learning)", Arrays.asList("tự học", "self-study", "học hỏi", "learn", "chủ động"));
        softSkillKeywords.put("Đọc tài liệu tiếng Anh (English)", Arrays.asList("tiếng anh", "english", "toeic", "ielts", "đọc tài liệu", "tiếng anh chuyên ngành"));

        List<String> foundSoftSkills = new ArrayList<>();
        for (Map.Entry<String, List<String>> entry : softSkillKeywords.entrySet()) {
            if (checkKeywords(lowerText, entry.getValue())) {
                foundSoftSkills.add(entry.getKey());
            }
        }

        return new StructureAnalysisResult(
                wordCount, hasContactInfo, hasEducation, hasProjects, hasExperienceOrActivities, hasSkills,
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
