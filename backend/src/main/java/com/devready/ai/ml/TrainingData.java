package com.devready.ai.ml;

import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * Tập dữ liệu mẫu huấn luyện cho bộ phân loại vị trí nghề nghiệp IT (KNN Classifier).
 * Hỗ trợ nạp động từ CSDL (Database) kết hợp bộ nhớ đệm In-Memory và cơ chế dự phòng tĩnh (Fallback).
 */
public class TrainingData {

    public static class Sample {
        private final String label;
        private final List<String> keywords;

        public Sample(String label, List<String> keywords) {
            this.label = label;
            this.keywords = keywords;
        }

        public String getLabel() {
            return label;
        }

        public List<String> getKeywords() {
            return keywords;
        }
    }

    private static final List<Sample> DEFAULT_SAMPLES = new ArrayList<>();
    private static volatile List<Sample> loadedSamples = null;

    static {
        // 1. Backend Developer (BACKEND_DEVELOPER)
        DEFAULT_SAMPLES.add(new Sample(
            "Backend Developer",
            Arrays.asList(
                "java", "spring boot", "spring mvc", "hibernate", "jpa", "mysql", "postgresql", 
                "oracle", "sql", "rest api", "oop", "git", "github", "maven", "gradle", 
                "database", "backend", "microservices", "docker", "data structure", "algorithm",
                "lập trình java", "cơ sở dữ liệu", "phát triển backend", "node.js", "express", "golang", "c#", ".net"
            )
        ));

        // 2. Frontend Developer (FRONTEND_DEVELOPER)
        DEFAULT_SAMPLES.add(new Sample(
            "Frontend Developer",
            Arrays.asList(
                "javascript", "typescript", "html", "css", "html5", "css3", "react js", "react",
                "vue js", "vue", "angular js", "angular", "next js", "nuxt js", "bootstrap", 
                "tailwind", "tailwind css", "responsive", "ajax", "json", "rest api", "frontend", 
                "ui ux", "sass", "webpack", "npm", "lập trình web", "giao diện", "phát triển frontend"
            )
        ));

        // 3. Fullstack Developer (FULLSTACK_DEVELOPER)
        DEFAULT_SAMPLES.add(new Sample(
            "Fullstack Developer",
            Arrays.asList(
                "fullstack", "full stack", "react", "node.js", "spring boot", "javascript", "typescript",
                "rest api", "postgresql", "mysql", "docker", "git", "html", "css", "mongodb", "frontend", "backend"
            )
        ));

        // 4. Mobile Developer (MOBILE_DEVELOPER)
        DEFAULT_SAMPLES.add(new Sample(
            "Mobile Developer",
            Arrays.asList(
                "dart", "flutter", "kotlin", "java", "swift", "objective c", "react native",
                "android studio", "xcode", "mobile developer", "ios", "android", "app development",
                "sqlite", "rest api", "firebase", "sdk", "git", "lập trình di động", "phát triển app"
            )
        ));

        // 5. DevOps Engineer (DEVOPS_ENGINEER)
        DEFAULT_SAMPLES.add(new Sample(
            "DevOps Engineer",
            Arrays.asList(
                "docker", "kubernetes", "k8s", "ci/cd", "jenkins", "github actions", "gitlab ci",
                "aws", "azure", "gcp", "terraform", "ansible", "linux", "nginx", "prometheus",
                "grafana", "helm", "shell scripting", "bash", "cloud computing"
            )
        ));

        // 6. Data Engineer (DATA_ENGINEER)
        DEFAULT_SAMPLES.add(new Sample(
            "Data Engineer",
            Arrays.asList(
                "data engineer", "etl", "data pipeline", "sql", "spark", "hadoop", "airflow",
                "kafka", "data warehouse", "big data", "postgresql", "python", "hive", "database"
            )
        ));

        // 7. AI Engineer (AI_ENGINEER)
        DEFAULT_SAMPLES.add(new Sample(
            "AI Engineer",
            Arrays.asList(
                "python", "machine learning", "deep learning", "pandas", "numpy", "matplotlib",
                "scikit learn", "tensorflow", "pytorch", "keras", "ai", "nlp", "computer vision", 
                "opencv", "llm", "genai", "trí tuệ nhân tạo", "học máy"
            )
        ));

        // 8. QA Automation (QA_AUTOMATION)
        DEFAULT_SAMPLES.add(new Sample(
            "QA Automation",
            Arrays.asList(
                "testing", "tester", "qa", "qc", "automation test", "selenium", "cypress", "playwright",
                "junit", "testng", "cucumber", "test case", "test plan", "bug", "jira",
                "postman", "api testing", "regression testing", "kiểm thử tự động"
            )
        ));
    }

    /**
     * Nạp dữ liệu mẫu từ CSDL vào bộ nhớ In-Memory (gọi bởi AiKnowledgeBaseService).
     */
    public static void setLoadedSamples(List<Sample> samples) {
        if (samples != null && !samples.isEmpty()) {
            loadedSamples = new CopyOnWriteArrayList<>(samples);
        } else {
            loadedSamples = null;
        }
    }

    /**
     * Lấy danh sách mẫu huấn luyện (Ưu tiên bộ nhớ đệm In-Memory từ CSDL, fallback sang mẫu mặc định).
     */
    public static List<Sample> getSamples() {
        List<Sample> current = loadedSamples;
        return (current != null && !current.isEmpty()) ? current : Collections.unmodifiableList(DEFAULT_SAMPLES);
    }
}
