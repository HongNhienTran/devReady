package com.devready.interview;

import com.devready.ai.embedding.SemanticEmbeddingService;
import com.devready.ai.embedding.VectorEmbeddingRepository;
import com.devready.common.enums.DifficultyLevel;
import com.devready.interview.entity.InterviewQuestionBank;
import com.devready.interview.repository.InterviewQuestionBankRepository;
import com.devready.interview.service.impl.InterviewQuestionBankServiceImpl;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyDouble;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Tra cứu đáp án mẫu (ground truth) cho câu hỏi không có đáp án riêng.
 * Khi pgvector khả dụng, chỉ chấp nhận câu đạt cosine >= 0.62; không rơi về so khớp từ khóa.
 */
@ExtendWith(MockitoExtension.class)
class InterviewQuestionBankRagGroundTruthTest {

    private static final String QUESTION = "Bạn xử lý như thế nào khi API trả về chậm?";

    @Mock
    private InterviewQuestionBankRepository questionBankRepository;
    @Mock
    private SemanticEmbeddingService embeddingService;
    @Mock
    private VectorEmbeddingRepository vectorRepository;

    private InterviewQuestionBank unrelatedKeywordMatch;

    @BeforeEach
    void setUp() {
        // Câu khác chủ đề nhưng trùng nhiều từ phổ thông ("bạn", "như", "thế", "nào", "khi")
        unrelatedKeywordMatch = new InterviewQuestionBank();
        unrelatedKeywordMatch.setId(UUID.randomUUID());
        unrelatedKeywordMatch.setQuestion("Bạn dùng CSS Grid như thế nào khi chia layout?");
        unrelatedKeywordMatch.setAnswerDetail("Đáp án về CSS Grid");
    }

    private InterviewQuestionBankServiceImpl serviceWithPgVector() {
        when(embeddingService.isAvailable()).thenReturn(true);
        when(vectorRepository.isPgVectorAvailable()).thenReturn(true);
        when(embeddingService.embed(anyString())).thenReturn(new float[] {0.1f, 0.2f});
        when(embeddingService.toPgVectorLiteral(any())).thenReturn("[0.1,0.2]");
        return new InterviewQuestionBankServiceImpl(
                questionBankRepository, new ObjectMapper(), embeddingService, vectorRepository);
    }

    @Test
    void pgVectorAvailableButNoMatchAboveThreshold_returnsEmpty() {
        InterviewQuestionBankServiceImpl service = serviceWithPgVector();
        when(vectorRepository.findTopGroundTruthQuestionId(anyString(), anyString(), anyDouble()))
                .thenReturn(Optional.empty());

        Optional<InterviewQuestionBank> result =
                service.retrieveBestGroundTruthByRag("Backend Developer", QUESTION);

        assertThat(result).isEmpty();
        verify(questionBankRepository, never()).findByPositionAndDifficulties(anyString(), anyList());
    }

    @Test
    void pgVectorMatchAboveThreshold_returnsThatQuestion() {
        InterviewQuestionBankServiceImpl service = serviceWithPgVector();
        InterviewQuestionBank matched = new InterviewQuestionBank();
        matched.setId(UUID.randomUUID());
        matched.setAnswerDetail("Đáp án về timeout, cache, retry");
        when(vectorRepository.findTopGroundTruthQuestionId(anyString(), anyString(), anyDouble()))
                .thenReturn(Optional.of(matched.getId()));
        when(questionBankRepository.findById(matched.getId())).thenReturn(Optional.of(matched));

        Optional<InterviewQuestionBank> result =
                service.retrieveBestGroundTruthByRag("Backend Developer", QUESTION);

        assertThat(result).containsSame(matched);
    }

    @Test
    void withoutPgVector_keepsKeywordFallback() {
        InterviewQuestionBankServiceImpl service =
                new InterviewQuestionBankServiceImpl(questionBankRepository, new ObjectMapper());
        when(questionBankRepository.findByPositionAndDifficulties(anyString(),
                org.mockito.ArgumentMatchers.eq(List.of(DifficultyLevel.BASIC, DifficultyLevel.INTERMEDIATE))))
                .thenReturn(List.of(unrelatedKeywordMatch));

        Optional<InterviewQuestionBank> result =
                service.retrieveBestGroundTruthByRag("Backend Developer", QUESTION);

        assertThat(result).containsSame(unrelatedKeywordMatch);
    }
}
