package com.devready.ai.cv;

import java.util.*;
import java.util.regex.Pattern;

/**
 * Trích xuất và so khớp công nghệ giữa CV và JD (Tech Stack Matcher)
 */
public class TechStackMatcher {

    private static final Set<String> TECH_DICTIONARY = new HashSet<>(Arrays.asList(
            // Ngôn ngữ lập trình
            "java", "python", "javascript", "typescript", "c", "c++", "c#", "php", "ruby", "go", "golang", 
            "swift", "kotlin", "dart", "rust", "scala", "r", "html", "css", "html5", "css3",
            // Frameworks Backend
            "spring boot", "spring", "hibernate", "jpa", "django", "flask", "fastapi", "express", 
            "laravel", "asp.net", "nest js", "nestjs", "node.js", "nodejs",
            // Frameworks Frontend / Mobile
            "react js", "react", "react native", "vue js", "vue", "angular js", "angular", 
            "next js", "nextjs", "nuxt js", "flutter", "jquery", "bootstrap", "tailwind", "tailwind css",
            // Databases & Caching
            "sql", "mysql", "postgresql", "postgre sql", "oracle", "sql server", "sqlite", 
            "mongodb", "mongo db", "redis", "elasticsearch", "cassandra", "dynamodb", "mariadb",
            // Cloud & DevOps & Tools
            "git", "github", "git hub", "gitlab", "docker", "kubernetes", "k8s", "aws", "azure", "gcp",
            "jenkins", "ci/cd", "cicd", "ansible", "terraform", "maven", "gradle", "linux", "nginx",
            // Testing & QA/QC
            "testing", "manual test", "automation test", "selenium", "postman", "junit", "testng", 
            "cucumber", "jira", "trello", "confluence", "scrum", "agile", "soapui", "jmeter"
    ));

    public static Set<String> extractTechnologies(String text) {
        Set<String> detected = new HashSet<>();
        if (text == null || text.isBlank()) return detected;
        String clean = text.toLowerCase();
        for (String tech : TECH_DICTIONARY) {
            String regex = "(?i)\\b" + Pattern.quote(tech) + "\\b";
            if (Pattern.compile(regex).matcher(clean).find()) {
                detected.add(tech);
            }
        }
        return detected;
    }

    public static class MatchResult {
        private final Set<String> matchedSkills;
        private final Set<String> missingSkills;
        private final double matchPercentage;

        public MatchResult(Set<String> matchedSkills, Set<String> missingSkills, double matchPercentage) {
            this.matchedSkills = matchedSkills;
            this.missingSkills = missingSkills;
            this.matchPercentage = matchPercentage;
        }

        public Set<String> getMatchedSkills() {
            return matchedSkills;
        }

        public Set<String> getMissingSkills() {
            return missingSkills;
        }

        public double getMatchPercentage() {
            return matchPercentage;
        }
    }

    public static MatchResult match(List<String> cvTokens, String jdText, List<String> userTechStack) {
        Set<String> jdRequiredTech = new HashSet<>();

        if (jdText != null && !jdText.trim().isEmpty()) {
            String cleanJd = jdText.toLowerCase();
            for (String tech : TECH_DICTIONARY) {
                String regex = "\\b" + Pattern.quote(tech) + "\\b";
                if (cleanJd.matches(".*" + regex + ".*")) {
                    jdRequiredTech.add(tech);
                }
            }
        }

        if (userTechStack != null) {
            for (String tech : userTechStack) {
                String cleanTech = tech.trim().toLowerCase();
                if (!cleanTech.isEmpty()) {
                    jdRequiredTech.add(cleanTech);
                }
            }
        }

        if (jdRequiredTech.isEmpty()) {
            return new MatchResult(new HashSet<>(), new HashSet<>(), 100.0);
        }

        Set<String> cvTokenSet = new HashSet<>(cvTokens);
        Set<String> matched = new HashSet<>();
        Set<String> missing = new HashSet<>();

        for (String requiredTech : jdRequiredTech) {
            if (cvTokenSet.contains(requiredTech)) {
                matched.add(requiredTech);
            } else {
                boolean found = false;
                for (String cvToken : cvTokenSet) {
                    if (cvToken.equals(requiredTech) || cvToken.contains(requiredTech) || requiredTech.contains(cvToken)) {
                        if (cvToken.length() > 3 || cvToken.equals(requiredTech)) {
                            found = true;
                            break;
                        }
                    }
                }
                if (found) {
                    matched.add(requiredTech);
                } else {
                    missing.add(requiredTech);
                }
            }
        }

        double percentage = 0.0;
        if (!jdRequiredTech.isEmpty()) {
            percentage = ((double) matched.size() / jdRequiredTech.size()) * 100.0;
        }

        return new MatchResult(matched, missing, percentage);
    }
}
