package com.devready.ai.embedding;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.*;

/**
 * Truy vấn không gian vector PostgreSQL pgvector (HNSW + toán tử cosine <=>)
 * cho Ngân hàng câu hỏi phỏng vấn và JD mẫu.
 */
@Slf4j
@Repository
public class VectorEmbeddingRepository {

    public record QuestionTextRow(UUID id, String question, String category, String tags) {}

    public record SampleJdTextRow(UUID id, String title, String position, String coreSkills, String content) {}

    public record DuplicateMatch(UUID id, String question, String category, String targetPositions, int similarityPercent) {}

    private final JdbcTemplate jdbcTemplate;

    @Autowired
    public VectorEmbeddingRepository(@Autowired(required = false) JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public boolean isPgVectorAvailable() {
        if (jdbcTemplate == null) return false;
        try {
            Integer count = jdbcTemplate.queryForObject(
                    "SELECT COUNT(*) FROM pg_extension WHERE extname = 'vector'",
                    Integer.class);
            return count != null && count > 0;
        } catch (Exception e) {
            return false;
        }
    }

    public void updateQuestionEmbedding(UUID id, String pgVectorLiteral) {
        if (jdbcTemplate == null || id == null || pgVectorLiteral == null) return;
        try {
            jdbcTemplate.update(
                    "UPDATE interview_question_bank SET embedding = CAST(? AS vector) WHERE id = ?",
                    pgVectorLiteral, id);
        } catch (Exception e) {
            log.debug("[pgvector] Bỏ qua cập nhật embedding câu hỏi {}: {}", id, e.getMessage());
        }
    }

    public void updateSampleJdEmbedding(UUID id, String pgVectorLiteral) {
        if (jdbcTemplate == null || id == null || pgVectorLiteral == null) return;
        try {
            jdbcTemplate.update(
                    "UPDATE sample_jds SET embedding = CAST(? AS vector) WHERE id = ?",
                    pgVectorLiteral, id);
        } catch (Exception e) {
            log.debug("[pgvector] Bỏ qua cập nhật embedding JD mẫu {}: {}", id, e.getMessage());
        }
    }

    public List<QuestionTextRow> findQuestionsWithoutEmbedding(int limit) {
        if (jdbcTemplate == null) return Collections.emptyList();
        try {
            return jdbcTemplate.query(
                    "SELECT id, question, category, tags FROM interview_question_bank WHERE embedding IS NULL LIMIT ?",
                    (rs, rowNum) -> new QuestionTextRow(
                            UUID.fromString(rs.getString("id")),
                            rs.getString("question"),
                            rs.getString("category"),
                            rs.getString("tags")),
                    limit);
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }

    public List<SampleJdTextRow> findSampleJdsWithoutEmbedding(int limit) {
        if (jdbcTemplate == null) return Collections.emptyList();
        try {
            return jdbcTemplate.query(
                    "SELECT id, title, position, core_skills, content FROM sample_jds WHERE embedding IS NULL LIMIT ?",
                    (rs, rowNum) -> new SampleJdTextRow(
                            UUID.fromString(rs.getString("id")),
                            rs.getString("title"),
                            rs.getString("position"),
                            rs.getString("core_skills"),
                            rs.getString("content")),
                    limit);
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }

    /**
     * Truy vấn Top-K câu hỏi tương đồng ngữ nghĩa nhất trong pgvector có lọc vị trí, cấp bậc và độ khó.
     */
    public List<UUID> findTopSimilarQuestionIds(
            String queryVec,
            String positionKey,
            String targetLevel,
            List<String> difficultyLevels,
            int limit) {
        if (jdbcTemplate == null || queryVec == null || limit <= 0) {
            return Collections.emptyList();
        }
        try {
            StringBuilder sql = new StringBuilder(
                    "SELECT id FROM interview_question_bank WHERE embedding IS NOT NULL ");
            List<Object> params = new ArrayList<>();

            if (positionKey != null && !positionKey.isBlank()) {
                sql.append("AND UPPER(target_positions) LIKE ? ");
                params.add("%" + positionKey.trim().toUpperCase() + "%");
            }
            if (targetLevel != null && !targetLevel.isBlank()) {
                sql.append("AND target_level = ? ");
                params.add(targetLevel.trim().toUpperCase());
            }
            if (difficultyLevels != null && !difficultyLevels.isEmpty()) {
                String placeholders = String.join(",", Collections.nCopies(difficultyLevels.size(), "?"));
                sql.append("AND difficulty_level IN (").append(placeholders).append(") ");
                params.addAll(difficultyLevels);
            }

            sql.append("ORDER BY embedding <=> CAST(? AS vector) ASC LIMIT ?");
            params.add(queryVec);
            params.add(limit);

            return jdbcTemplate.query(
                    sql.toString(),
                    (rs, rowNum) -> UUID.fromString(rs.getString("id")),
                    params.toArray());
        } catch (Exception e) {
            log.debug("[pgvector] findTopSimilarQuestionIds fallback: {}", e.getMessage());
            return Collections.emptyList();
        }
    }

    /**
     * Truy xuất Top-1 câu hỏi làm Barem đáp án chuẩn (Ground Truth) cho RAG / Function Calling.
     */
    public Optional<UUID> findTopGroundTruthQuestionId(String queryVec, String positionKey, double minSimilarity) {
        if (jdbcTemplate == null || queryVec == null) {
            return Optional.empty();
        }
        try {
            StringBuilder sql = new StringBuilder(
                    "SELECT id, (1 - (embedding <=> CAST(? AS vector))) AS sim " +
                    "FROM interview_question_bank " +
                    "WHERE embedding IS NOT NULL AND answer_detail IS NOT NULL AND LENGTH(TRIM(answer_detail)) > 0 ");
            List<Object> params = new ArrayList<>();
            params.add(queryVec);

            if (positionKey != null && !positionKey.isBlank()) {
                sql.append("AND UPPER(target_positions) LIKE ? ");
                params.add("%" + positionKey.trim().toUpperCase() + "%");
            }

            sql.append("ORDER BY embedding <=> CAST(? AS vector) ASC LIMIT 1");
            params.add(queryVec);

            List<UUID> ids = jdbcTemplate.query(sql.toString(), (rs, rowNum) -> {
                double sim = rs.getDouble("sim");
                return sim >= minSimilarity ? UUID.fromString(rs.getString("id")) : null;
            }, params.toArray());

            return ids.stream().filter(Objects::nonNull).findFirst();
        } catch (Exception e) {
            log.debug("[pgvector] findTopGroundTruthQuestionId error: {}", e.getMessage());
            return Optional.empty();
        }
    }

    /**
     * Kiểm tra câu hỏi trùng ngữ nghĩa Top-K trong Ngân hàng câu hỏi Admin.
     */
    public List<DuplicateMatch> findTopDuplicateQuestions(String queryVec, int limit, double minSimilarity) {
        if (jdbcTemplate == null || queryVec == null) {
            return Collections.emptyList();
        }
        try {
            String sql = "SELECT id, question, category, target_positions, " +
                    "(1 - (embedding <=> CAST(? AS vector))) AS sim " +
                    "FROM interview_question_bank " +
                    "WHERE embedding IS NOT NULL " +
                    "ORDER BY embedding <=> CAST(? AS vector) ASC LIMIT ?";
            List<DuplicateMatch> rows = jdbcTemplate.query(sql, (rs, rowNum) -> {
                double sim = rs.getDouble("sim");
                if (sim < minSimilarity) return null;
                int pct = (int) Math.min(100, Math.max(0, Math.round(sim * 100)));
                return new DuplicateMatch(
                        UUID.fromString(rs.getString("id")),
                        rs.getString("question"),
                        rs.getString("category"),
                        rs.getString("target_positions"),
                        pct);
            }, queryVec, queryVec, limit);

            return rows.stream().filter(Objects::nonNull).toList();
        } catch (Exception e) {
            log.debug("[pgvector] findTopDuplicateQuestions error: {}", e.getMessage());
            return Collections.emptyList();
        }
    }

    /**
     * Gợi ý vị trí phù hợp nhất bằng cách so khớp vector CV với các JD mẫu trong pgvector.
     */
    public Optional<String> findTopMatchingSampleJdPosition(String queryVec) {
        if (jdbcTemplate == null || queryVec == null) {
            return Optional.empty();
        }
        try {
            String sql = "SELECT position FROM sample_jds " +
                    "WHERE is_active = true AND embedding IS NOT NULL " +
                    "ORDER BY embedding <=> CAST(? AS vector) ASC LIMIT 1";
            List<String> rows = jdbcTemplate.query(
                    sql,
                    (rs, rowNum) -> rs.getString("position"),
                    queryVec);
            return rows.stream().filter(Objects::nonNull).findFirst();
        } catch (Exception e) {
            log.debug("[pgvector] findTopMatchingSampleJdPosition error: {}", e.getMessage());
            return Optional.empty();
        }
    }
}
