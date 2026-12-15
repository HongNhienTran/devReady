package com.devready.ai.embedding;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.concurrent.CompletableFuture;

/**
 * Tự động tạo embedding nền cho các câu hỏi phỏng vấn và JD mẫu chưa có vector trong pgvector.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class EmbeddingBackfillRunner implements ApplicationRunner {

    private static final int BATCH_SIZE = 50;

    private final SemanticEmbeddingService embeddingService;
    private final VectorEmbeddingRepository vectorRepository;

    @Override
    public void run(ApplicationArguments args) {
        boolean embReady = embeddingService.isAvailable();
        boolean pgReady = vectorRepository.isPgVectorAvailable();
        log.info(">>> [pgvector Backfill] Khởi tạo: embeddingAvailable={}, pgVectorAvailable={}", embReady, pgReady);
        if (!embReady || !pgReady) {
            return;
        }
        CompletableFuture.runAsync(this::backfillMissingEmbeddings)
                .exceptionally(ex -> {
                    log.error(">>> [pgvector Backfill] Lỗi nền: {}", ex.getMessage(), ex);
                    return null;
                });
    }

    private void backfillMissingEmbeddings() {
        try {
            int qUpdated = 0;
            while (true) {
                List<VectorEmbeddingRepository.QuestionTextRow> batch =
                        vectorRepository.findQuestionsWithoutEmbedding(BATCH_SIZE);
                if (batch.isEmpty()) break;

                int batchCount = 0;
                for (var row : batch) {
                    String text = embeddingService.buildQuestionEmbeddingText(
                            row.question(), row.category(), row.tags());
                    String literal = embeddingService.toPgVectorLiteral(embeddingService.embed(text));
                    if (literal != null) {
                        vectorRepository.updateQuestionEmbedding(row.id(), literal);
                        qUpdated++;
                        batchCount++;
                    }
                }
                if (batchCount == 0) break;
                if (qUpdated % 250 == 0) {
                    log.info(">>> [pgvector Backfill] Đã sinh embedding cho {} câu hỏi...", qUpdated);
                }
            }

            int jdUpdated = 0;
            while (true) {
                List<VectorEmbeddingRepository.SampleJdTextRow> batch =
                        vectorRepository.findSampleJdsWithoutEmbedding(BATCH_SIZE);
                if (batch.isEmpty()) break;

                int batchCount = 0;
                for (var row : batch) {
                    String text = embeddingService.buildSampleJdEmbeddingText(
                            row.title(), row.position(), row.coreSkills(), row.content());
                    String literal = embeddingService.toPgVectorLiteral(embeddingService.embed(text));
                    if (literal != null) {
                        vectorRepository.updateSampleJdEmbedding(row.id(), literal);
                        jdUpdated++;
                        batchCount++;
                    }
                }
                if (batchCount == 0) break;
            }

            if (qUpdated > 0 || jdUpdated > 0) {
                log.info(">>> [pgvector Backfill] Hoàn tất: {} câu hỏi phỏng vấn và {} JD mẫu.",
                        qUpdated, jdUpdated);
            }
        } catch (Throwable e) {
            log.error(">>> [pgvector Backfill] Lỗi khi đồng bộ embedding nền: {}", e.getMessage(), e);
        }
    }
}
