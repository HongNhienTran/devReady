package com.devready.interview;

import com.devready.common.enums.DifficultyLevel;
import com.devready.common.enums.InterviewModule;
import com.devready.common.enums.TargetLevel;
import com.devready.interview.entity.InterviewQuestionBank;
import com.devready.interview.repository.InterviewQuestionBankRepository;
import com.devready.interview.service.impl.InterviewQuestionBankServiceImpl;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.*;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.Mockito.lenient;

/** Chia đều câu hỏi giữa các kỹ năng / category khi chọn câu ban đầu (L4). */
@ExtendWith(MockitoExtension.class)
class QuestionSelectionDiversityTest {

    @Mock
    private InterviewQuestionBankRepository repository;

    private InterviewQuestionBankServiceImpl service;
    private final List<InterviewQuestionBank> bank = new ArrayList<>();

    @BeforeEach
    void setUp() {
        service = new InterviewQuestionBankServiceImpl(repository, new ObjectMapper());
        lenient().when(repository.findByPositionLevelDifficultyAndKeyword(any(), any(), anyCollection(), any()))
                .thenAnswer(inv -> {
                    TargetLevel level = inv.getArgument(1);
                    Collection<DifficultyLevel> difficulties = inv.getArgument(2);
                    String keyword = inv.getArgument(3);
                    return bank.stream()
                            .filter(q -> q.getTargetLevel() == level && difficulties.contains(q.getDifficultyLevel()))
                            .filter(q -> keyword == null || (q.getCategory() + " " + q.getTags() + " " + q.getQuestion())
                                    .toLowerCase().contains(keyword.toLowerCase()))
                            .toList();
                });
    }

    private void add(String category, int count, DifficultyLevel difficulty) {
        IntStream.range(0, count).forEach(i -> bank.add(InterviewQuestionBank.builder()
                .id(UUID.randomUUID())
                .question(category + " câu " + difficulty + " " + i + "?")
                .category(category).tags(category.toLowerCase())
                .targetLevel(TargetLevel.FRESHER).difficultyLevel(difficulty)
                .questionType("TECHNICAL").build()));
    }

    private List<InterviewQuestionBank> select(String skills, int limit) {
        return service.findQuestionsForSession("Backend Developer", "FRESHER", null, skills, limit);
    }

    private static Map<String, Long> countByCategory(List<InterviewQuestionBank> questions) {
        return questions.stream().collect(Collectors.groupingBy(InterviewQuestionBank::getCategory, Collectors.counting()));
    }

    @Test
    @DisplayName("Mỗi kỹ năng được chia suất luân phiên, kỹ năng đầu không chiếm hết")
    void quotaIsSharedBetweenSkills() {
        add("Java", 60, DifficultyLevel.BASIC);
        add("Golang", 60, DifficultyLevel.BASIC);
        add("Python", 60, DifficultyLevel.BASIC);

        Map<String, Long> counts = countByCategory(select("Java, Golang, Python", 30));

        assertEquals(Map.of("Java", 10L, "Golang", 10L, "Python", 10L), counts);
    }

    @Test
    @DisplayName("Kỹ năng ít câu thì lấy hết, phần dư chia cho kỹ năng còn lại")
    void shortSkillIsExhaustedThenOthersContinue() {
        add("Java", 50, DifficultyLevel.BASIC);
        add("GraphQL", 3, DifficultyLevel.BASIC);

        Map<String, Long> counts = countByCategory(select("Java, GraphQL", 20));

        assertEquals(Map.of("Java", 17L, "GraphQL", 3L), counts);
    }

    @Test
    @DisplayName("Đầu danh sách xen kẽ category (sau re-rank), không dồn một category lên đầu")
    void headOfListInterleavesCategories() {
        add("Java", 30, DifficultyLevel.BASIC);
        add("Golang", 30, DifficultyLevel.BASIC);
        add("Python", 30, DifficultyLevel.BASIC);

        for (int attempt = 0; attempt < 10; attempt++) {
            List<InterviewQuestionBank> result = select("Java, Golang, Python", 30);
            for (int start = 0; start + 3 <= result.size(); start += 3) {
                assertEquals(3, countByCategory(result.subList(start, start + 3)).size(),
                        "Nhóm 3 câu từ vị trí " + start + " bị trùng category");
            }
        }
    }

    @Test
    @DisplayName("Câu khớp kỹ năng CV đứng trước câu bù; câu bù xen kẽ category trung lập, không lấy ngôn ngữ khác")
    void matchedSkillsComeBeforeFiller() {
        add("Java", 4, DifficultyLevel.BASIC);
        add("GraphQL", 30, DifficultyLevel.BASIC);
        add("System Design", 30, DifficultyLevel.BASIC);
        add("Django", 30, DifficultyLevel.BASIC);
        add("NestJS", 30, DifficultyLevel.BASIC);

        List<InterviewQuestionBank> result = select("Java", 12);

        assertEquals(12, result.size());
        assertTrue(result.subList(0, 4).stream().allMatch(q -> "Java".equals(q.getCategory())));
        List<InterviewQuestionBank> filler = result.subList(4, 12);
        assertEquals(Map.of("GraphQL", 4L, "System Design", 4L), countByCategory(filler));
        assertNotEquals(filler.get(0).getCategory(), filler.get(1).getCategory());
    }

    @Test
    @DisplayName("Chia suất không phá thứ tự tầng độ khó và không lặp câu")
    void tierOrderAndUniquenessKept() {
        add("Java", 3, DifficultyLevel.BASIC);
        add("Golang", 3, DifficultyLevel.INTERMEDIATE);
        add("Java", 5, DifficultyLevel.ADVANCED);
        add("Golang", 5, DifficultyLevel.ADVANCED);

        List<InterviewQuestionBank> result = select("Java, Golang, java", 40);

        assertEquals(16, result.size());
        assertEquals(16, result.stream().map(InterviewQuestionBank::getId).distinct().count());
        assertTrue(result.subList(0, 6).stream().noneMatch(q -> q.getDifficultyLevel() == DifficultyLevel.ADVANCED));
        assertTrue(result.subList(6, 16).stream().allMatch(q -> q.getDifficultyLevel() == DifficultyLevel.ADVANCED));
    }

    private List<InterviewQuestionBank> selectByModules(String skills, Set<String> recent) {
        return service.findQuestionsByModules("Backend Developer", "FRESHER", null, skills,
                        EnumSet.allOf(InterviewModule.class), recent)
                .values().stream().flatMap(List::stream).toList();
    }

    private Set<String> texts(String category) {
        return bank.stream().filter(q -> category.equals(q.getCategory()))
                .map(InterviewQuestionBank::getQuestion).collect(Collectors.toSet());
    }

    @Test
    @DisplayName("L10: đủ câu mới thì không lấy câu đã hỏi, kể cả khi câu mới thuộc tầng khó hơn hay ngoài kỹ năng CV")
    void recentQuestionsAreSkippedWhileFreshOnesRemain() {
        add("Java", 10, DifficultyLevel.BASIC);
        add("System Design", 30, DifficultyLevel.BASIC);
        add("Java", 15, DifficultyLevel.ADVANCED);
        Set<String> recent = bank.stream().filter(q -> q.getCategory().equals("Java")
                && q.getDifficultyLevel() == DifficultyLevel.BASIC)
                .map(InterviewQuestionBank::getQuestion).collect(Collectors.toSet());

        List<InterviewQuestionBank> result = selectByModules("Java", recent);

        assertEquals(40, result.size());
        assertTrue(result.stream().noneMatch(q -> recent.contains(q.getQuestion())));
    }

    @Test
    @DisplayName("L10: thiếu câu mới thì dùng lại câu đã hỏi, xếp sau toàn bộ câu mới và không lặp")
    void recentQuestionsAreReusedLast() {
        add("Java", 6, DifficultyLevel.BASIC);
        add("GraphQL", 4, DifficultyLevel.BASIC);
        Set<String> recent = texts("Java");

        List<InterviewQuestionBank> result = selectByModules("Java", recent);

        assertEquals(10, result.size());
        assertEquals(10, result.stream().map(InterviewQuestionBank::getId).distinct().count());
        assertTrue(result.subList(0, 4).stream().noneMatch(q -> recent.contains(q.getQuestion())));
        assertEquals(10, selectByModules("Java", texts("Java")).size() , "Dùng lại được toàn bộ khi cần");
    }
}
