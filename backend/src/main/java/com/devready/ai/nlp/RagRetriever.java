package com.devready.ai.nlp;

import java.util.*;

/**
 * Bộ truy xuất tri thức lai (Hybrid RAG Retriever):
 * Kết hợp độ tương đồng Vector TF-IDF Cosine (65%) và độ phủ từ khóa chuyên môn (35%)
 * phục vụ truy xuất câu hỏi phỏng vấn và Barem đáp án chuẩn (Ground Truth).
 */
public final class RagRetriever {

    private static final double COSINE_WEIGHT = 0.65;
    private static final double KEYWORD_OVERLAP_WEIGHT = 0.35;

    private RagRetriever() {}

    public record RagDocument<T>(
            String id,
            String text,
            T payload
    ) {}

    public record ScoredDocument<T>(
            T payload,
            double score
    ) {}

    /**
     * Xếp hạng và lấy Top-K tài liệu có điểm tương đồng Hybrid RAG cao nhất so với truy vấn.
     */
    public static <T> List<ScoredDocument<T>> retrieveTopK(
            String queryText,
            List<RagDocument<T>> documents,
            int topK,
            double minScoreThreshold
    ) {
        if (queryText == null || queryText.isBlank() || documents == null || documents.isEmpty() || topK <= 0) {
            return Collections.emptyList();
        }

        List<String> queryTokens = TextPreprocessor.preprocess(queryText);
        if (queryTokens.isEmpty()) {
            return Collections.emptyList();
        }

        Set<String> uniqueQueryTokens = new HashSet<>(queryTokens);
        List<ScoredDocument<T>> scoredList = new ArrayList<>(documents.size());

        for (RagDocument<T> doc : documents) {
            if (doc == null || doc.text() == null || doc.text().isBlank()) {
                continue;
            }

            List<String> docTokens = TextPreprocessor.preprocess(doc.text());
            if (docTokens.isEmpty()) {
                continue;
            }

            Map<String, double[]> vectors = TfidfVectorizer.vectorize(queryTokens, docTokens);
            double cosine = CosineSimilarity.calculate(vectors.get("CV"), vectors.get("JD"));

            Set<String> uniqueDocTokens = new HashSet<>(docTokens);
            int matched = 0;
            for (String qt : uniqueQueryTokens) {
                if (uniqueDocTokens.contains(qt)) {
                    matched++;
                }
            }
            double keywordOverlap = (double) matched / uniqueQueryTokens.size();

            double hybridScore = COSINE_WEIGHT * cosine + KEYWORD_OVERLAP_WEIGHT * keywordOverlap;
            if (hybridScore >= minScoreThreshold) {
                scoredList.add(new ScoredDocument<>(doc.payload(), hybridScore));
            }
        }

        scoredList.sort((a, b) -> Double.compare(b.score(), a.score()));
        if (scoredList.size() > topK) {
            return new ArrayList<>(scoredList.subList(0, topK));
        }
        return scoredList;
    }
}
