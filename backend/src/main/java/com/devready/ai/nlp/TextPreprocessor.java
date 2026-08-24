package com.devready.ai.nlp;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * Tiền xử lý văn bản tiếng Việt & tiếng Anh cho bài toán phân tích CV và nội dung kỹ thuật
 */
public class TextPreprocessor {

    private static final Set<String> STOPWORDS = new HashSet<>(Arrays.asList(
            // Tiếng Việt
            "và", "của", "là", "cho", "được", "trong", "có", "với", "như", "các", 
            "những", "một", "này", "khi", "tại", "để", "ra", "đã", "đang", "sẽ",
            "về", "đến", "theo", "từ", "lên", "vào", "lại", "qua", "nhiều", "ít",
            "hơn", "chỉ", "này", "kia", "đó", "tự", "bởi", "tính", "sự", "việc", 
            "cách", "làm", "đi", "nói", "biết", "muốn", "cần", "phải", "tôi", "chúng",
            // Tiếng Anh
            "a", "about", "above", "after", "again", "against", "all", "am", "an", "and",
            "any", "are", "arent", "as", "at", "be", "because", "been", "before", "being",
            "below", "between", "both", "but", "by", "cant", "cannot", "could", "couldnt",
            "did", "didnt", "do", "does", "doesnt", "doing", "dont", "down", "during",
            "each", "few", "for", "from", "further", "had", "hadnt", "has", "hasnt", "have",
            "havent", "having", "he", "hed", "hell", "hes", "her", "here", "heres", "hers",
            "herself", "him", "himself", "his", "how", "hows", "i", "id", "ill", "im", "ive",
            "if", "in", "into", "is", "isnt", "it", "its", "itself", "lets", "me", "more",
            "most", "mustnt", "my", "myself", "no", "nor", "not", "of", "off", "on", "once",
            "only", "or", "other", "ought", "our", "ours", "ourselves", "out", "over", "own",
            "same", "shant", "she", "shed", "shell", "shes", "should", "shouldnt", "so", "some",
            "such", "than", "that", "thats", "the", "their", "theirs", "them", "themselves",
            "then", "there", "theres", "these", "they", "theyd", "theyll", "theyre", "theyve",
            "this", "those", "through", "to", "too", "under", "until", "up", "very", "was",
            "wasnt", "we", "wed", "well", "were", "weve", "werent", "what", "whats", "when",
            "whens", "where", "wheres", "which", "while", "who", "whos", "whom", "why", "whys",
            "with", "wont", "would", "wouldnt", "you", "youd", "youll", "youre", "youve",
            "your", "yours", "yourself", "yourselves"
    ));

    public static List<String> preprocess(String text) {
        if (text == null || text.trim().isEmpty()) {
            return new ArrayList<>();
        }

        String processed = text.toLowerCase().replaceAll("[\\r\\n\\t]+", " ");

        List<String> rawTokens = new ArrayList<>();
        Pattern pattern = Pattern.compile("(?i)[\\p{L}\\p{N}\\+\\#\\-\\.]*(?:c\\+\\+|c\\#|\\.net|node\\.js|[\\p{L}\\p{N}]+)[\\p{L}\\p{N}\\+\\#\\-\\.]*");
        Matcher matcher = pattern.matcher(processed);
        while (matcher.find()) {
            String token = matcher.group().trim().replaceAll("^[^\\p{L}\\p{N}\\+\\#\\.]+|[^\\p{L}\\p{N}\\+\\#]+$", "");
            if (!token.isEmpty()) {
                rawTokens.add(token);
            }
        }

        List<String> singleTokens = rawTokens.stream()
                .filter(token -> !STOPWORDS.contains(token))
                .filter(token -> token.length() > 1 || token.equals("c"))
                .collect(Collectors.toList());

        List<String> allTokens = new ArrayList<>(singleTokens);
        for (int i = 0; i < rawTokens.size() - 1; i++) {
            String word1 = rawTokens.get(i);
            String word2 = rawTokens.get(i + 1);
            String bigram = word1 + " " + word2;
            if (isMeaningfulBigram(word1, word2)) {
                allTokens.add(bigram);
            }
        }

        return allTokens;
    }

    private static boolean isMeaningfulBigram(String w1, String w2) {
        String bigram = w1 + " " + w2;
        Set<String> targetBigrams = new HashSet<>(Arrays.asList(
            "spring boot", "react js", "node js", "vue js", "react native", "next js", 
            "express js", "angular js", "rest api", "web api", "sql server", "mongo db",
            "postgre sql", "cloud computing", "machine learning", "deep learning", 
            "data science", "data structure", "big data", "artificial intelligence",
            "git hub", "gitlab", "docker compose", "unit test", "front end", "back end",
            "full stack", "software engineer", "web developer", "web development",
            "mobile developer", "information technology", "computer science",
            "lập trình", "phát triển", "cơ sở", "dữ liệu", "hệ thống", "làm việc", "nhóm"
        ));
        return targetBigrams.contains(bigram);
    }
}
