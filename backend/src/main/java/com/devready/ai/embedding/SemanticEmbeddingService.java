package com.devready.ai.embedding;

import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Dịch vụ tạo Vector Embedding chạy trực tiếp trong JVM (Spring AI Transformers ONNX).
 * Không gọi HTTP ngoài và không cần lớp fallback.
 */
@Slf4j
@Service
public class SemanticEmbeddingService {

    private static final int CHUNK_CHAR_LIMIT = 900;
    private static final int CHUNK_OVERLAP = 150;
    private static final int MAX_CHUNKS = 8;

    private final EmbeddingModel embeddingModel;

    @Autowired
    public SemanticEmbeddingService(
            @Autowired(required = false) EmbeddingModel embeddingModel) {
        this.embeddingModel = embeddingModel;
    }

    public boolean isAvailable() {
        return embeddingModel != null;
    }

    /**
     * Sinh vector embedding chuẩn hóa L2 cho văn bản đầu vào.
     * Với văn bản dài (CV / JD), chia đoạn và lấy trung bình vector để giữ ngữ nghĩa toàn văn.
     */
    public float[] embed(String text) {
        if (embeddingModel == null || text == null || text.isBlank()) {
            return new float[0];
        }

        String normalized = text.trim().replaceAll("\\s+", " ");
        if (normalized.length() <= CHUNK_CHAR_LIMIT) {
            return l2Normalize(toFloatArray(embeddingModel.embed(normalized)));
        }

        List<String> chunks = splitChunks(normalized);
        float[] sum = null;
        int count = 0;

        for (String chunk : chunks) {
            float[] vec = toFloatArray(embeddingModel.embed(chunk));
            if (vec == null || vec.length == 0) {
                continue;
            }
            if (sum == null) {
                sum = new float[vec.length];
            }
            for (int i = 0; i < vec.length; i++) {
                sum[i] += vec[i];
            }
            count++;
        }

        if (sum == null || count == 0) {
            return new float[0];
        }
        for (int i = 0; i < sum.length; i++) {
            sum[i] /= count;
        }
        return l2Normalize(sum);
    }

    /**
     * Tính độ tương đồng Cosine trong khoảng [0.0, 1.0] giữa hai văn bản.
     */
    public double cosineSimilarity(String textA, String textB) {
        float[] vecA = embed(textA);
        float[] vecB = embed(textB);
        return cosineSimilarity(vecA, vecB);
    }

    public double cosineSimilarity(float[] vecA, float[] vecB) {
        if (vecA == null || vecB == null || vecA.length == 0 || vecA.length != vecB.length) {
            return 0.0;
        }
        double dot = 0.0;
        double normA = 0.0;
        double normB = 0.0;
        for (int i = 0; i < vecA.length; i++) {
            dot += (double) vecA[i] * vecB[i];
            normA += (double) vecA[i] * vecA[i];
            normB += (double) vecB[i] * vecB[i];
        }
        if (normA == 0.0 || normB == 0.0) {
            return 0.0;
        }
        double cosine = dot / (Math.sqrt(normA) * Math.sqrt(normB));
        return Math.max(0.0, Math.min(1.0, cosine));
    }

    public String toPgVectorLiteral(float[] vec) {
        if (vec == null || vec.length == 0) {
            return null;
        }
        StringBuilder sb = new StringBuilder(vec.length * 10 + 2);
        sb.append('[');
        for (int i = 0; i < vec.length; i++) {
            if (i > 0) sb.append(',');
            sb.append(String.format(Locale.ROOT, "%.6f", vec[i]));
        }
        sb.append(']');
        return sb.toString();
    }

    public String buildQuestionEmbeddingText(String question, String category, String tags) {
        StringBuilder sb = new StringBuilder();
        if (category != null && !category.isBlank()) {
            sb.append(category.trim()).append(". ");
        }
        if (tags != null && !tags.isBlank()) {
            sb.append(tags.trim()).append(". ");
        }
        if (question != null && !question.isBlank()) {
            sb.append(question.trim());
        }
        return sb.toString().trim();
    }

    public String buildSampleJdEmbeddingText(String title, String position, String coreSkills, String content) {
        StringBuilder sb = new StringBuilder();
        if (title != null && !title.isBlank()) {
            sb.append(title.trim()).append(". ");
        }
        if (position != null && !position.isBlank()) {
            sb.append(position.trim()).append(". ");
        }
        if (coreSkills != null && !coreSkills.isBlank()) {
            sb.append(coreSkills.trim()).append(". ");
        }
        if (content != null && !content.isBlank()) {
            sb.append(content.trim());
        }
        return sb.toString().trim();
    }

    private List<String> splitChunks(String text) {
        List<String> chunks = new ArrayList<>();
        int start = 0;
        int len = text.length();
        while (start < len && chunks.size() < MAX_CHUNKS) {
            int end = Math.min(len, start + CHUNK_CHAR_LIMIT);
            chunks.add(text.substring(start, end));
            if (end >= len) break;
            start = Math.max(start + 1, end - CHUNK_OVERLAP);
        }
        return chunks;
    }

    private float[] toFloatArray(List<Double> values) {
        if (values == null || values.isEmpty()) {
            return new float[0];
        }
        float[] arr = new float[values.size()];
        for (int i = 0; i < values.size(); i++) {
            Double v = values.get(i);
            arr[i] = v != null ? v.floatValue() : 0.0f;
        }
        return arr;
    }

    private float[] l2Normalize(float[] vec) {
        if (vec == null || vec.length == 0) {
            return new float[0];
        }
        double norm = 0.0;
        for (float v : vec) {
            norm += (double) v * v;
        }
        if (norm == 0.0) {
            return vec;
        }
        float invNorm = (float) (1.0 / Math.sqrt(norm));
        float[] out = new float[vec.length];
        for (int i = 0; i < vec.length; i++) {
            out[i] = vec[i] * invNorm;
        }
        return out;
    }
}
