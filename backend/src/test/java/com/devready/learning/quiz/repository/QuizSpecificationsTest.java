package com.devready.learning.quiz.repository;

import com.devready.common.enums.Position;
import com.devready.learning.enums.AttemptStatus;
import com.devready.learning.quiz.dto.request.QuizFilterRequest;
import com.devready.learning.quiz.entity.Quiz;
import com.devready.learning.quiz.entity.QuizAttempt;
import com.devready.learning.quiz.enums.QuizAttemptFilter;
import com.devready.learning.quiz.enums.QuizMode;
import com.devready.learning.quiz.enums.QuizSortOption;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.context.TestPropertySource;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Kiểm thử bộ lọc Quiz phía server trên H2: topic, vị trí, level, search, trạng thái làm bài và sắp xếp.
 */
@DataJpaTest
@TestPropertySource(properties = "spring.flyway.enabled=false")
class QuizSpecificationsTest {

    @Autowired private QuizRepository quizRepository;
    @Autowired private QuizAttemptRepository attemptRepository;

    private final UUID user = UUID.randomUUID();
    private Quiz javaBasic;
    private Quiz reactMid;
    private Quiz dockerAdv;

    @BeforeEach
    void seed() {
        javaBasic = save("Java Core cơ bản", "Java", "BEGINNER", Position.BACKEND_DEVELOPER, 15, 10, true);
        reactMid = save("React Hooks", "React", "INTERMEDIATE", Position.FRONTEND_DEVELOPER, 45, 30, true);
        dockerAdv = save("Docker 100% thực chiến", "Docker", "FRESHER", Position.DEVOPS_ENGINEER, 30, 20, true);
        save("Đề ẩn Java", "Java", "BEGINNER", Position.BACKEND_DEVELOPER, 10, 5, false);

        attempt(javaBasic, AttemptStatus.COMPLETED, 90f);   // PASSED
        attempt(reactMid, AttemptStatus.COMPLETED, 40f);    // FAILED
        attempt(dockerAdv, AttemptStatus.IN_PROGRESS, null); // chưa nộp => NOT_ATTEMPTED
        // lượt của người khác không được ảnh hưởng
        QuizAttempt other = newAttempt(dockerAdv, AttemptStatus.COMPLETED, 100f);
        other.setCandidateId(UUID.randomUUID());
        attemptRepository.saveAndFlush(other);
    }

    private Quiz save(String title, String topic, String level, Position pos, int duration, int questions, boolean active) {
        return quizRepository.saveAndFlush(Quiz.builder().title(title).topic(topic).level(level).targetPosition(pos)
                .durationMinutes(duration).totalQuestions(questions).passingScore(70).isActive(active).build());
    }

    private QuizAttempt newAttempt(Quiz quiz, AttemptStatus status, Float score) {
        return new QuizAttempt(null, user, quiz.getId(), QuizMode.EXAM, score, 0, 0, 0,
                Instant.now(), status == AttemptStatus.COMPLETED ? Instant.now() : null, status, 0, Instant.now());
    }

    private void attempt(Quiz quiz, AttemptStatus status, Float score) {
        attemptRepository.saveAndFlush(newAttempt(quiz, status, score));
    }

    private List<String> titles(QuizFilterRequest filter, QuizSortOption sort) {
        return quizRepository.findAll(QuizSpecifications.fromFilter(filter), PageRequest.of(0, 50, sort.toSort()))
                .map(Quiz::getTitle).getContent();
    }

    private List<String> titles(QuizFilterRequest filter) {
        return titles(filter, QuizSortOption.TITLE_ASC);
    }

    @Test
    void noFilter_returnsOnlyActiveQuizzes() {
        assertThat(titles(QuizFilterRequest.builder().build()))
                .containsExactly("Docker 100% thực chiến", "Java Core cơ bản", "React Hooks");
    }

    @Test
    void topic_supportsMultipleValuesCaseInsensitive() {
        assertThat(titles(QuizFilterRequest.builder().topics(List.of("java", " REACT ")).build()))
                .containsExactly("Java Core cơ bản", "React Hooks");
    }

    @Test
    void targetPosition_supportsMultipleValues() {
        assertThat(titles(QuizFilterRequest.builder()
                .targetPositions(List.of(Position.FRONTEND_DEVELOPER, Position.DEVOPS_ENGINEER)).build()))
                .containsExactly("Docker 100% thực chiến", "React Hooks");
    }

    @Test
    void level_matchesExactDbValueCaseInsensitive() {
        assertThat(titles(QuizFilterRequest.builder().level("intermediate").build())).containsExactly("React Hooks");
        assertThat(titles(QuizFilterRequest.builder().level("FRESHER").build())).containsExactly("Docker 100% thực chiến");
        assertThat(titles(QuizFilterRequest.builder().level("ALL").build())).hasSize(3);
    }

    @Test
    void search_matchesTitleOrTopic_andEscapesWildcards() {
        assertThat(titles(QuizFilterRequest.builder().search("HOOKS").build())).containsExactly("React Hooks");
        assertThat(titles(QuizFilterRequest.builder().search("docker").build())).containsExactly("Docker 100% thực chiến");
        assertThat(titles(QuizFilterRequest.builder().search("100%").build())).containsExactly("Docker 100% thực chiến");
        assertThat(titles(QuizFilterRequest.builder().search("%").build())).containsExactly("Docker 100% thực chiến");
    }

    @Test
    void attemptStatus_filtersByCurrentUserCompletedAttempts() {
        QuizFilterRequest.QuizFilterRequestBuilder base = QuizFilterRequest.builder().candidateId(user);
        assertThat(titles(base.attemptStatus(QuizAttemptFilter.PASSED).build())).containsExactly("Java Core cơ bản");
        assertThat(titles(base.attemptStatus(QuizAttemptFilter.FAILED).build())).containsExactly("React Hooks");
        assertThat(titles(base.attemptStatus(QuizAttemptFilter.NOT_ATTEMPTED).build()))
                .containsExactly("Docker 100% thực chiến");
    }

    @Test
    void attemptStatus_isIgnoredWithoutCandidate() {
        assertThat(titles(QuizFilterRequest.builder().attemptStatus(QuizAttemptFilter.PASSED).build())).hasSize(3);
    }

    @Test
    void combinedFilters_applyTogether() {
        assertThat(titles(QuizFilterRequest.builder().topics(List.of("Java", "React")).level("BEGINNER")
                .candidateId(user).attemptStatus(QuizAttemptFilter.PASSED).build()))
                .containsExactly("Java Core cơ bản");
    }

    @Test
    void sortOptions_orderResultsOnServer() {
        QuizFilterRequest all = QuizFilterRequest.builder().build();
        assertThat(titles(all, QuizSortOption.DURATION_ASC))
                .containsExactly("Java Core cơ bản", "Docker 100% thực chiến", "React Hooks");
        assertThat(titles(all, QuizSortOption.QUESTIONS_DESC))
                .containsExactly("React Hooks", "Docker 100% thực chiến", "Java Core cơ bản");
    }

    @Test
    void distinctTopicsAndLevels_onlyIncludeActiveQuizzes() {
        save("Đề ẩn Go", "Go", "ADVANCED", Position.BACKEND_DEVELOPER, 10, 5, false);
        assertThat(quizRepository.findDistinctTopics()).containsExactly("Docker", "Java", "React");
        assertThat(quizRepository.findDistinctActiveLevels()).containsExactly("BEGINNER", "FRESHER", "INTERMEDIATE");
    }
}
