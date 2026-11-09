package com.devready.interview.service;

import com.devready.ai.interview.dto.GeneratedQuestionDto;
import org.springframework.stereotype.Component;

import java.text.Normalizer;
import java.util.*;
import java.util.regex.Pattern;

@Component
public class QuestionDeduplicator {

    private static final Pattern NON_ALPHANUMERIC = Pattern.compile("[^a-zA-Z0-9\\s]");
    private static final Pattern MULTI_WHITESPACE = Pattern.compile("\\s+");

    public boolean isDuplicate(String newQuestion, Collection<String> existingQuestions) {
        if (newQuestion == null || newQuestion.isBlank() || existingQuestions == null || existingQuestions.isEmpty()) {
            return false;
        }

        String normNew = normalize(newQuestion);
        if (normNew.length() < 10) return false;

        Set<String> newTokens = toTokenSet(normNew);

        for (String existing : existingQuestions) {
            if (existing == null || existing.isBlank()) continue;
            String normExisting = normalize(existing);
            if (normExisting.length() < 10) continue;

            // 1. So khớp chính xác sau chuẩn hóa
            if (normNew.equals(normExisting)) {
                return true;
            }

            // 2. Chứa toàn bộ câu của nhau
            if (normNew.contains(normExisting) || normExisting.contains(normNew)) {
                return true;
            }

            // 3. So khớp tương đồng từ khóa (Jaccard Similarity & Containment Ratio)
            Set<String> existTokens = toTokenSet(normExisting);
            double jaccard = computeJaccardSimilarity(newTokens, existTokens);
            double containment = computeContainment(newTokens, existTokens);
            if (jaccard >= 0.55 || containment >= 0.70) {
                return true;
            }
        }

        return false;
    }

    private double computeContainment(Set<String> setA, Set<String> setB) {
        if (setA.isEmpty() || setB.isEmpty()) return 0.0;
        int intersection = 0;
        for (String a : setA) {
            if (setB.contains(a)) {
                intersection++;
            }
        }
        return (double) intersection / Math.min(setA.size(), setB.size());
    }

    public List<GeneratedQuestionDto> filterDuplicates(
            List<GeneratedQuestionDto> candidates,
            Collection<String> existingQuestions
    ) {
        if (candidates == null || candidates.isEmpty()) {
            return Collections.emptyList();
        }

        List<GeneratedQuestionDto> nonDuplicates = new ArrayList<>();
        Set<String> currentPool = new HashSet<>();
        if (existingQuestions != null) {
            currentPool.addAll(existingQuestions);
        }

        for (GeneratedQuestionDto q : candidates) {
            if (q == null || q.getContent() == null || q.getContent().isBlank()) {
                continue;
            }
            if (!isDuplicate(q.getContent(), currentPool)) {
                nonDuplicates.add(q);
                currentPool.add(q.getContent());
            }
        }

        return nonDuplicates;
    }

    private String normalize(String text) {
        if (text == null) return "";
        // Chuyển chữ thường, bỏ dấu tiếng Việt để so sánh ngữ nghĩa cốt lõi
        String lower = text.toLowerCase(Locale.ROOT).trim();
        String nfd = Normalizer.normalize(lower, Normalizer.Form.NFD);
        String withoutAccents = nfd.replaceAll("\\p{M}", "");
        String clean = NON_ALPHANUMERIC.matcher(withoutAccents).replaceAll(" ");
        return MULTI_WHITESPACE.matcher(clean).replaceAll(" ").trim();
    }

    private Set<String> toTokenSet(String normalizedText) {
        if (normalizedText.isBlank()) return Collections.emptySet();
        String[] words = normalizedText.split("\\s+");
        Set<String> set = new HashSet<>();
        for (String w : words) {
            if (w.length() >= 2 && !isStopword(w)) {
                set.add(w);
            }
        }
        return set;
    }

    private double computeJaccardSimilarity(Set<String> setA, Set<String> setB) {
        if (setA.isEmpty() || setB.isEmpty()) return 0.0;
        int intersection = 0;
        for (String a : setA) {
            if (setB.contains(a)) {
                intersection++;
            }
        }
        int union = setA.size() + setB.size() - intersection;
        if (union == 0) return 0.0;
        return (double) intersection / union;
    }

    private boolean isStopword(String word) {
        return word.equals("la") || word.equals("va") || word.equals("trong") || word.equals("cua")
                || word.equals("the") || word.equals("nao") || word.equals("gi") || word.equals("mot")
                || word.equals("cac") || word.equals("hay") || word.equals("ban") || word.equals("khi")
                || word.equals("cho") || word.equals("voi") || word.equals("ve") || word.equals("nhu");
    }
}
