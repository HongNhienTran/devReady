package com.devready.ai.cv;

import java.util.*;
import java.util.regex.Pattern;

/**
 * Trích xuất và so khớp công nghệ giữa CV và JD (Tech Stack Matcher)
 */
public class TechStackMatcher {

    public static final String CAT_LANGUAGES = "Ngôn ngữ lập trình";
    public static final String CAT_FRAMEWORKS = "Frameworks & Thư viện";
    public static final String CAT_DATABASES = "Cơ sở dữ liệu & Caching";
    public static final String CAT_DEVOPS = "DevOps & Công cụ";
    public static final String CAT_METHODOLOGIES = "Quy trình & Khác";
    public static final String CAT_OTHERS = "Công nghệ khác";

    private static final Map<String, String> CANONICAL_MAP = new LinkedHashMap<>();
    private static final Map<String, String> CATEGORY_MAP = new HashMap<>();

    static {
        // 1. Ngôn ngữ lập trình (Programming Languages)
        registerSkill("java", "Java", CAT_LANGUAGES);
        registerSkill("python", "Python", CAT_LANGUAGES);
        registerSkill("javascript", "JavaScript", CAT_LANGUAGES);
        registerSkill("typescript", "TypeScript", CAT_LANGUAGES);
        registerSkill("c", "C", CAT_LANGUAGES);
        registerSkill("c++", "C++", CAT_LANGUAGES);
        registerSkill("c#", "C#", CAT_LANGUAGES);
        registerSkill("php", "PHP", CAT_LANGUAGES);
        registerSkill("ruby", "Ruby", CAT_LANGUAGES);
        registerSkill("go", "Go", CAT_LANGUAGES);
        registerSkill("golang", "Go", CAT_LANGUAGES);
        registerSkill("swift", "Swift", CAT_LANGUAGES);
        registerSkill("kotlin", "Kotlin", CAT_LANGUAGES);
        registerSkill("dart", "Dart", CAT_LANGUAGES);
        registerSkill("rust", "Rust", CAT_LANGUAGES);
        registerSkill("scala", "Scala", CAT_LANGUAGES);
        registerSkill("r", "R", CAT_LANGUAGES);
        registerSkill("html", "HTML", CAT_LANGUAGES);
        registerSkill("html5", "HTML5", CAT_LANGUAGES);
        registerSkill("css", "CSS", CAT_LANGUAGES);
        registerSkill("css3", "CSS3", CAT_LANGUAGES);
        registerSkill("sql", "SQL", CAT_LANGUAGES);
        registerSkill("solidity", "Solidity", CAT_LANGUAGES);

        // 2. Frameworks Backend & Frontend & Mobile
        registerSkill("spring boot", "Spring Boot", CAT_FRAMEWORKS);
        registerSkill("spring", "Spring Framework", CAT_FRAMEWORKS);
        registerSkill("spring framework", "Spring Framework", CAT_FRAMEWORKS);
        registerSkill("spring security", "Spring Security", CAT_FRAMEWORKS);
        registerSkill("spring cloud", "Spring Cloud", CAT_FRAMEWORKS);
        registerSkill("hibernate", "Hibernate", CAT_FRAMEWORKS);
        registerSkill("jpa", "JPA", CAT_FRAMEWORKS);
        registerSkill("django", "Django", CAT_FRAMEWORKS);
        registerSkill("flask", "Flask", CAT_FRAMEWORKS);
        registerSkill("fastapi", "FastAPI", CAT_FRAMEWORKS);
        registerSkill("express", "Express.js", CAT_FRAMEWORKS);
        registerSkill("expressjs", "Express.js", CAT_FRAMEWORKS);
        registerSkill("laravel", "Laravel", CAT_FRAMEWORKS);
        registerSkill("asp.net", "ASP.NET", CAT_FRAMEWORKS);
        registerSkill("asp.net core", "ASP.NET Core", CAT_FRAMEWORKS);
        registerSkill(".net core", ".NET Core", CAT_FRAMEWORKS);
        registerSkill("nest js", "NestJS", CAT_FRAMEWORKS);
        registerSkill("nestjs", "NestJS", CAT_FRAMEWORKS);
        registerSkill("node.js", "Node.js", CAT_FRAMEWORKS);
        registerSkill("nodejs", "Node.js", CAT_FRAMEWORKS);
        registerSkill("graphql", "GraphQL", CAT_FRAMEWORKS);
        registerSkill("restful api", "RESTful API", CAT_FRAMEWORKS);
        registerSkill("rest api", "REST API", CAT_FRAMEWORKS);
        registerSkill("grpc", "gRPC", CAT_FRAMEWORKS);
        registerSkill("websocket", "WebSocket", CAT_FRAMEWORKS);

        registerSkill("react js", "React", CAT_FRAMEWORKS);
        registerSkill("react", "React", CAT_FRAMEWORKS);
        registerSkill("react native", "React Native", CAT_FRAMEWORKS);
        registerSkill("vue js", "Vue.js", CAT_FRAMEWORKS);
        registerSkill("vue", "Vue.js", CAT_FRAMEWORKS);
        registerSkill("vuejs", "Vue.js", CAT_FRAMEWORKS);
        registerSkill("angular js", "Angular", CAT_FRAMEWORKS);
        registerSkill("angular", "Angular", CAT_FRAMEWORKS);
        registerSkill("next js", "Next.js", CAT_FRAMEWORKS);
        registerSkill("nextjs", "Next.js", CAT_FRAMEWORKS);
        registerSkill("nuxt js", "Nuxt.js", CAT_FRAMEWORKS);
        registerSkill("nuxtjs", "Nuxt.js", CAT_FRAMEWORKS);
        registerSkill("flutter", "Flutter", CAT_FRAMEWORKS);
        registerSkill("jquery", "jQuery", CAT_FRAMEWORKS);
        registerSkill("bootstrap", "Bootstrap", CAT_FRAMEWORKS);
        registerSkill("tailwind", "Tailwind CSS", CAT_FRAMEWORKS);
        registerSkill("tailwind css", "Tailwind CSS", CAT_FRAMEWORKS);
        registerSkill("redux", "Redux", CAT_FRAMEWORKS);
        registerSkill("zustand", "Zustand", CAT_FRAMEWORKS);
        registerSkill("mobx", "MobX", CAT_FRAMEWORKS);
        registerSkill("pinia", "Pinia", CAT_FRAMEWORKS);
        registerSkill("vite", "Vite", CAT_FRAMEWORKS);
        registerSkill("webpack", "Webpack", CAT_FRAMEWORKS);
        registerSkill("sass", "Sass", CAT_FRAMEWORKS);
        registerSkill("scss", "SCSS", CAT_FRAMEWORKS);

        // 3. Databases & Caching & Storage
        registerSkill("mysql", "MySQL", CAT_DATABASES);
        registerSkill("postgresql", "PostgreSQL", CAT_DATABASES);
        registerSkill("postgres", "PostgreSQL", CAT_DATABASES);
        registerSkill("postgre sql", "PostgreSQL", CAT_DATABASES);
        registerSkill("oracle", "Oracle", CAT_DATABASES);
        registerSkill("sql server", "SQL Server", CAT_DATABASES);
        registerSkill("sqlite", "SQLite", CAT_DATABASES);
        registerSkill("mongodb", "MongoDB", CAT_DATABASES);
        registerSkill("mongo db", "MongoDB", CAT_DATABASES);
        registerSkill("redis", "Redis", CAT_DATABASES);
        registerSkill("elasticsearch", "Elasticsearch", CAT_DATABASES);
        registerSkill("cassandra", "Cassandra", CAT_DATABASES);
        registerSkill("dynamodb", "DynamoDB", CAT_DATABASES);
        registerSkill("mariadb", "MariaDB", CAT_DATABASES);
        registerSkill("neo4j", "Neo4j", CAT_DATABASES);
        registerSkill("firebase", "Firebase", CAT_DATABASES);
        registerSkill("supabase", "Supabase", CAT_DATABASES);
        registerSkill("prisma", "Prisma", CAT_DATABASES);

        // 4. DevOps, CI/CD, Cloud & Tools
        registerSkill("kafka", "Kafka", CAT_DEVOPS);
        registerSkill("apache kafka", "Kafka", CAT_DEVOPS);
        registerSkill("rabbitmq", "RabbitMQ", CAT_DEVOPS);
        registerSkill("activemq", "ActiveMQ", CAT_DEVOPS);
        registerSkill("sqs", "AWS SQS", CAT_DEVOPS);
        registerSkill("git", "Git", CAT_DEVOPS);
        registerSkill("github", "GitHub", CAT_DEVOPS);
        registerSkill("git hub", "GitHub", CAT_DEVOPS);
        registerSkill("gitlab", "GitLab", CAT_DEVOPS);
        registerSkill("docker", "Docker", CAT_DEVOPS);
        registerSkill("docker compose", "Docker Compose", CAT_DEVOPS);
        registerSkill("kubernetes", "Kubernetes", CAT_DEVOPS);
        registerSkill("k8s", "Kubernetes", CAT_DEVOPS);
        registerSkill("aws", "AWS", CAT_DEVOPS);
        registerSkill("amazon web services", "AWS", CAT_DEVOPS);
        registerSkill("azure", "Azure", CAT_DEVOPS);
        registerSkill("gcp", "GCP", CAT_DEVOPS);
        registerSkill("google cloud", "GCP", CAT_DEVOPS);
        registerSkill("jenkins", "Jenkins", CAT_DEVOPS);
        registerSkill("github actions", "GitHub Actions", CAT_DEVOPS);
        registerSkill("ci/cd", "CI/CD", CAT_DEVOPS);
        registerSkill("cicd", "CI/CD", CAT_DEVOPS);
        registerSkill("ansible", "Ansible", CAT_DEVOPS);
        registerSkill("terraform", "Terraform", CAT_DEVOPS);
        registerSkill("maven", "Maven", CAT_DEVOPS);
        registerSkill("gradle", "Gradle", CAT_DEVOPS);
        registerSkill("linux", "Linux", CAT_DEVOPS);
        registerSkill("nginx", "Nginx", CAT_DEVOPS);
        registerSkill("apache", "Apache", CAT_DEVOPS);
        registerSkill("postman", "Postman", CAT_DEVOPS);
        registerSkill("soapui", "SoapUI", CAT_DEVOPS);
        registerSkill("jmeter", "JMeter", CAT_DEVOPS);
        registerSkill("selenium", "Selenium", CAT_DEVOPS);
        registerSkill("cypress", "Cypress", CAT_DEVOPS);
        registerSkill("playwright", "Playwright", CAT_DEVOPS);
        registerSkill("junit", "JUnit", CAT_DEVOPS);
        registerSkill("mockito", "Mockito", CAT_DEVOPS);
        registerSkill("testng", "TestNG", CAT_DEVOPS);
        registerSkill("cucumber", "Cucumber", CAT_DEVOPS);

        // AI / ML (Nhóm vào DevOps / Kỹ thuật hệ thống hoặc Frameworks)
        registerSkill("machine learning", "Machine Learning", CAT_DEVOPS);
        registerSkill("deep learning", "Deep Learning", CAT_DEVOPS);
        registerSkill("ai", "AI", CAT_DEVOPS);
        registerSkill("artificial intelligence", "Artificial Intelligence", CAT_DEVOPS);
        registerSkill("nlp", "NLP", CAT_DEVOPS);
        registerSkill("llm", "LLM", CAT_DEVOPS);
        registerSkill("rag", "RAG", CAT_DEVOPS);
        registerSkill("langchain", "LangChain", CAT_FRAMEWORKS);
        registerSkill("llamaindex", "LlamaIndex", CAT_FRAMEWORKS);
        registerSkill("vector database", "Vector DB", CAT_DATABASES);
        registerSkill("pgvector", "pgvector", CAT_DATABASES);
        registerSkill("pinecone", "Pinecone", CAT_DATABASES);
        registerSkill("chromadb", "ChromaDB", CAT_DATABASES);
        registerSkill("ollama", "Ollama", CAT_DEVOPS);
        registerSkill("gemini", "Gemini API", CAT_FRAMEWORKS);
        registerSkill("openai", "OpenAI API", CAT_FRAMEWORKS);
        registerSkill("pytorch", "PyTorch", CAT_FRAMEWORKS);
        registerSkill("tensorflow", "TensorFlow", CAT_FRAMEWORKS);
        registerSkill("scikit-learn", "Scikit-Learn", CAT_FRAMEWORKS);
        registerSkill("pandas", "Pandas", CAT_FRAMEWORKS);
        registerSkill("numpy", "NumPy", CAT_FRAMEWORKS);

        // 5. Quy trình, Phương pháp & Khác
        registerSkill("agile", "Agile", CAT_METHODOLOGIES);
        registerSkill("scrum", "Scrum", CAT_METHODOLOGIES);
        registerSkill("jira", "Jira", CAT_METHODOLOGIES);
        registerSkill("trello", "Trello", CAT_METHODOLOGIES);
        registerSkill("confluence", "Confluence", CAT_METHODOLOGIES);
        registerSkill("oop", "OOP", CAT_METHODOLOGIES);
        registerSkill("microservices", "Microservices", CAT_METHODOLOGIES);
        registerSkill("clean architecture", "Clean Architecture", CAT_METHODOLOGIES);
        registerSkill("event-driven", "Event-Driven Architecture", CAT_METHODOLOGIES);
        registerSkill("testing", "Testing", CAT_METHODOLOGIES);
        registerSkill("manual test", "Manual Testing", CAT_METHODOLOGIES);
        registerSkill("automation test", "Automation Testing", CAT_METHODOLOGIES);
    }

    private static void registerSkill(String lookupKey, String canonicalName, String category) {
        CANONICAL_MAP.put(lookupKey.toLowerCase(), canonicalName);
        CATEGORY_MAP.put(lookupKey.toLowerCase(), category);
    }

    public static String canonicalize(String skill) {
        if (skill == null || skill.isBlank()) return "";
        String trimmed = skill.trim();
        String lower = trimmed.toLowerCase();
        if (CANONICAL_MAP.containsKey(lower)) {
            return CANONICAL_MAP.get(lower);
        }
        // Capitalize first letter if unknown
        if (trimmed.length() <= 1) return trimmed.toUpperCase();
        return Character.toUpperCase(trimmed.charAt(0)) + trimmed.substring(1);
    }

    public static String getCategory(String skill) {
        if (skill == null || skill.isBlank()) return CAT_OTHERS;
        String lower = skill.trim().toLowerCase();
        return CATEGORY_MAP.getOrDefault(lower, CAT_OTHERS);
    }

    public static Map<String, List<String>> categorizeSkills(Collection<String> skills) {
        Map<String, List<String>> result = new LinkedHashMap<>();
        result.put(CAT_LANGUAGES, new ArrayList<>());
        result.put(CAT_FRAMEWORKS, new ArrayList<>());
        result.put(CAT_DATABASES, new ArrayList<>());
        result.put(CAT_DEVOPS, new ArrayList<>());
        result.put(CAT_METHODOLOGIES, new ArrayList<>());

        List<String> others = new ArrayList<>();
        Set<String> seen = new HashSet<>();

        if (skills != null) {
            for (String raw : skills) {
                if (raw == null || raw.isBlank()) continue;
                String canonical = canonicalize(raw);
                if (seen.add(canonical.toLowerCase())) {
                    String cat = getCategory(raw);
                    if (result.containsKey(cat)) {
                        result.get(cat).add(canonical);
                    } else {
                        others.add(canonical);
                    }
                }
            }
        }

        if (!others.isEmpty()) {
            result.put(CAT_OTHERS, others);
        }

        // Loại bỏ các nhóm rỗng để gọn gàng
        result.entrySet().removeIf(entry -> entry.getValue().isEmpty());
        return result;
    }

    public static Set<String> extractTechnologies(String text) {
        Set<String> detected = new LinkedHashSet<>();
        if (text == null || text.isBlank()) return detected;
        String clean = text.toLowerCase();

        // Sắp xếp các từ khóa theo độ dài giảm dần để ưu tiên match từ khóa dài (vd: 'spring boot' trước 'spring')
        List<String> sortedKeys = new ArrayList<>(CANONICAL_MAP.keySet());
        sortedKeys.sort((a, b) -> Integer.compare(b.length(), a.length()));

        Set<String> matchedCanonical = new LinkedHashSet<>();

        for (String tech : sortedKeys) {
            // Đối với từ khóa ngắn (<= 2 ký tự như 'c', 'r', 'go'), yêu cầu kiểm tra ngữ cảnh kỹ càng để tránh match nhầm từ vựng thông thường
            if (tech.length() <= 2) {
                if ("c".equals(tech)) {
                    if (!Pattern.compile("(?i)(?:\\bc\\s*/\\s*c\\+\\+|\\bngôn ngữ c\\b|\\bc programming\\b|\\bc\\s*,\\s*c\\+\\+)").matcher(clean).find()) {
                        continue;
                    }
                } else if ("r".equals(tech)) {
                    if (!Pattern.compile("(?i)(?:\\bngôn ngữ r\\b|\\br programming\\b|\\br language\\b)").matcher(clean).find()) {
                        continue;
                    }
                } else if ("go".equals(tech)) {
                    if (!Pattern.compile("(?i)(?:\\bgolang\\b|\\bngôn ngữ go\\b|\\bgo language\\b|\\bgo\\s*(?:developer|backend|engineer)\\b)").matcher(clean).find()) {
                        continue;
                    }
                }
            }

            String regex = "(?i)\\b" + Pattern.quote(tech) + "\\b";
            if (Pattern.compile(regex).matcher(clean).find()) {
                String canonical = CANONICAL_MAP.get(tech);
                // Tránh trùng lặp biến thể (vd nếu đã có 'Tailwind CSS' thì bỏ qua 'Tailwind')
                boolean subsumed = false;
                for (String existing : matchedCanonical) {
                    if (existing.equalsIgnoreCase(canonical) || 
                       (existing.toLowerCase().contains(tech) && existing.length() > canonical.length())) {
                        subsumed = true;
                        break;
                    }
                }
                if (!subsumed) {
                    matchedCanonical.add(canonical);
                }
            }
        }
        return matchedCanonical;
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
            for (String tech : CANONICAL_MAP.keySet()) {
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

        Set<String> cvTokenSet = new HashSet<>();
        if (cvTokens != null) {
            for (String t : cvTokens) {
                if (t != null) cvTokenSet.add(t.trim().toLowerCase());
            }
        }
        Set<String> matched = new HashSet<>();
        Set<String> missing = new HashSet<>();

        for (String requiredTech : jdRequiredTech) {
            String canonicalReq = CANONICAL_MAP.getOrDefault(requiredTech, requiredTech);
            if (cvTokenSet.contains(requiredTech) || cvTokenSet.contains(canonicalReq.toLowerCase())) {
                matched.add(canonicalReq);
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
                    matched.add(canonicalReq);
                } else {
                    missing.add(canonicalReq);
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
