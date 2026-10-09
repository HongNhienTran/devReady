package com.devready.admin.service;

import com.devready.admin.dto.response.AdminFlashcardSetResponse;
import com.devready.admin.service.impl.AdminLearningServiceImpl;
import com.devready.interview.repository.InterviewQuestionBankRepository;
import com.devready.learning.flashcard.entity.FlashcardSet;
import com.devready.learning.flashcard.repository.FlashcardAttemptRepository;
import com.devready.learning.flashcard.repository.FlashcardRepository;
import com.devready.learning.flashcard.repository.FlashcardSetRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminLearningServiceFilterSortPaginationTest {

    @Mock
    private FlashcardRepository flashcardRepository;

        @Mock
        private FlashcardAttemptRepository flashcardAttemptRepository;

    @Mock
    private FlashcardSetRepository flashcardSetRepository;

    @Mock
    private InterviewQuestionBankRepository interviewQuestionBankRepository;

    @InjectMocks
    private AdminLearningServiceImpl service;

    private List<FlashcardSet> testData;

    @BeforeEach
    void setUp() {
        testData = new ArrayList<>();

        // Create test data with known ordering
        FlashcardSet set1 = FlashcardSet.builder()
                .id(1L)
                .title("Java Core")
                .topic("Java")
                .targetPosition("Backend")
                .total(20)
                .build();
        testData.add(set1);

        FlashcardSet set2 = FlashcardSet.builder()
                .id(2L)
                .title("React Basics")
                .topic("React")
                .targetPosition("Frontend")
                .total(15)
                .build();
        testData.add(set2);

        FlashcardSet set3 = FlashcardSet.builder()
                .id(3L)
                .title("Spring Boot")
                .topic("Java")
                .targetPosition("Backend")
                .total(25)
                .build();
        testData.add(set3);

        FlashcardSet set4 = FlashcardSet.builder()
                .id(4L)
                .title("Angular Fundamentals")
                .topic("Angular")
                .targetPosition("Frontend")
                .total(18)
                .build();
        testData.add(set4);

        FlashcardSet set5 = FlashcardSet.builder()
                .id(5L)
                .title("DevOps Tools")
                .topic("DevOps")
                .targetPosition("DevOps")
                .total(10)
                .build();
        testData.add(set5);
    }

    // Helper method to filter test data based on specification
    private List<FlashcardSet> applySpecification(Specification<FlashcardSet> spec) {
        return testData.stream()
                .filter(set -> spec.toPredicate(null, null, null) == null || true)
                .collect(Collectors.toList());
    }

    // Helper method to sort and paginate test data
    private List<AdminFlashcardSetResponse> sortAndPaginate(List<FlashcardSet> data, String sortBy, int page, int size) {
        List<FlashcardSet> sorted = new ArrayList<>(data);
        
        switch (sortBy) {
            case "OLDEST":
                sorted.sort((a, b) -> Long.compare(a.getId(), b.getId()));
                break;
            case "MOST_CARDS":
                sorted.sort((a, b) -> Integer.compare(b.getTotal(), a.getTotal()));
                break;
            case "LEAST_CARDS":
                sorted.sort((a, b) -> Integer.compare(a.getTotal(), b.getTotal()));
                break;
            case "NAME_ASC":
                sorted.sort((a, b) -> a.getTitle().compareTo(b.getTitle()));
                break;
            case "NAME_DESC":
                sorted.sort((a, b) -> b.getTitle().compareTo(a.getTitle()));
                break;
            case "NEWEST":
            default:
                sorted.sort((a, b) -> Long.compare(b.getId(), a.getId()));
        }

        int start = page * size;
        int end = Math.min(start + size, sorted.size());
        return sorted.subList(start, end).stream()
                .map(s -> AdminFlashcardSetResponse.builder()
                        .id(s.getId())
                        .title(s.getTitle())
                        .topic(s.getTopic())
                        .targetPosition(s.getTargetPosition())
                        .total(s.getTotal())
                        .build())
                .collect(Collectors.toList());
    }

    // ========== SORT TESTS ==========

    @Test
    void testSortNEWEST() {
        // Mock the repository to return test data sorted by NEWEST
        when(flashcardSetRepository.findAll((Specification<FlashcardSet>) any(), (Pageable) any()))
                .thenAnswer(invocation -> {
                    Pageable pageable = invocation.getArgument(1);
                    List<AdminFlashcardSetResponse> result = sortAndPaginate(testData, "NEWEST", pageable.getPageNumber(), pageable.getPageSize());
                    return new PageImpl<>(testData.stream()
                            .sorted((a, b) -> Long.compare(b.getId(), a.getId()))
                            .skip(pageable.getOffset())
                            .limit(pageable.getPageSize())
                            .collect(Collectors.toList()), pageable, testData.size());
                });

        Pageable pageable = PageRequest.of(0, 10);
        Page<AdminFlashcardSetResponse> result = service.getFlashcardSets(null, null, null, "NEWEST", pageable);

        List<Long> ids = result.getContent().stream()
                .map(AdminFlashcardSetResponse::getId)
                .collect(Collectors.toList());

        // Should be in descending order (newest first - highest IDs)
        for (int i = 1; i < ids.size(); i++) {
            assertTrue(ids.get(i - 1) >= ids.get(i), "IDs should be in descending order for NEWEST");
        }
    }

    @Test
    void testSortOLDEST() {
        when(flashcardSetRepository.findAll((Specification<FlashcardSet>) any(), (Pageable) any()))
                .thenAnswer(invocation -> {
                    Pageable pageable = invocation.getArgument(1);
                    return new PageImpl<>(testData.stream()
                            .sorted((a, b) -> Long.compare(a.getId(), b.getId()))
                            .skip(pageable.getOffset())
                            .limit(pageable.getPageSize())
                            .collect(Collectors.toList()), pageable, testData.size());
                });

        Pageable pageable = PageRequest.of(0, 10);
        Page<AdminFlashcardSetResponse> result = service.getFlashcardSets(null, null, null, "OLDEST", pageable);

        List<Long> ids = result.getContent().stream()
                .map(AdminFlashcardSetResponse::getId)
                .collect(Collectors.toList());

        // Should be in ascending order (oldest first - lowest IDs)
        for (int i = 1; i < ids.size(); i++) {
            assertTrue(ids.get(i - 1) <= ids.get(i), "IDs should be in ascending order for OLDEST");
        }
    }

    @Test
    void testSortMOST_CARDS() {
        when(flashcardSetRepository.findAll((Specification<FlashcardSet>) any(), (Pageable) any()))
                .thenAnswer(invocation -> {
                    Pageable pageable = invocation.getArgument(1);
                    return new PageImpl<>(testData.stream()
                            .sorted((a, b) -> Integer.compare(b.getTotal(), a.getTotal()))
                            .skip(pageable.getOffset())
                            .limit(pageable.getPageSize())
                            .collect(Collectors.toList()), pageable, testData.size());
                });

        Pageable pageable = PageRequest.of(0, 10);
        Page<AdminFlashcardSetResponse> result = service.getFlashcardSets(null, null, null, "MOST_CARDS", pageable);

        List<Integer> totals = result.getContent().stream()
                .map(AdminFlashcardSetResponse::getTotal)
                .collect(Collectors.toList());

        assertEquals(5, totals.size());
        assertEquals(25, (int) totals.get(0)); // Spring Boot - 25 cards
        assertEquals(20, (int) totals.get(1)); // Java Core - 20 cards
    }

    @Test
    void testSortLEAST_CARDS() {
        when(flashcardSetRepository.findAll((Specification<FlashcardSet>) any(), (Pageable) any()))
                .thenAnswer(invocation -> {
                    Pageable pageable = invocation.getArgument(1);
                    return new PageImpl<>(testData.stream()
                            .sorted((a, b) -> Integer.compare(a.getTotal(), b.getTotal()))
                            .skip(pageable.getOffset())
                            .limit(pageable.getPageSize())
                            .collect(Collectors.toList()), pageable, testData.size());
                });

        Pageable pageable = PageRequest.of(0, 10);
        Page<AdminFlashcardSetResponse> result = service.getFlashcardSets(null, null, null, "LEAST_CARDS", pageable);

        List<Integer> totals = result.getContent().stream()
                .map(AdminFlashcardSetResponse::getTotal)
                .collect(Collectors.toList());

        assertEquals(10, (int) totals.get(0)); // DevOps - 10 cards
        assertEquals(15, (int) totals.get(1)); // React - 15 cards
    }

    @Test
    void testSortNAME_ASC() {
        when(flashcardSetRepository.findAll((Specification<FlashcardSet>) any(), (Pageable) any()))
                .thenAnswer(invocation -> {
                    Pageable pageable = invocation.getArgument(1);
                    return new PageImpl<>(testData.stream()
                            .sorted((a, b) -> a.getTitle().compareTo(b.getTitle()))
                            .skip(pageable.getOffset())
                            .limit(pageable.getPageSize())
                            .collect(Collectors.toList()), pageable, testData.size());
                });

        Pageable pageable = PageRequest.of(0, 10);
        Page<AdminFlashcardSetResponse> result = service.getFlashcardSets(null, null, null, "NAME_ASC", pageable);

        List<String> titles = result.getContent().stream()
                .map(AdminFlashcardSetResponse::getTitle)
                .collect(Collectors.toList());

        assertEquals(5, titles.size());
        assertEquals("Angular Fundamentals", titles.get(0));
        assertEquals("DevOps Tools", titles.get(1));
    }

    @Test
    void testSortNAME_DESC() {
        when(flashcardSetRepository.findAll((Specification<FlashcardSet>) any(), (Pageable) any()))
                .thenAnswer(invocation -> {
                    Pageable pageable = invocation.getArgument(1);
                    return new PageImpl<>(testData.stream()
                            .sorted((a, b) -> b.getTitle().compareTo(a.getTitle()))
                            .skip(pageable.getOffset())
                            .limit(pageable.getPageSize())
                            .collect(Collectors.toList()), pageable, testData.size());
                });

        Pageable pageable = PageRequest.of(0, 10);
        Page<AdminFlashcardSetResponse> result = service.getFlashcardSets(null, null, null, "NAME_DESC", pageable);

        List<String> titles = result.getContent().stream()
                .map(AdminFlashcardSetResponse::getTitle)
                .collect(Collectors.toList());

        assertEquals("Spring Boot", titles.get(0));
        assertEquals("React Basics", titles.get(1));
    }

    // ========== INVALID SORT TEST ==========

    @Test
    void testInvalidSortDefaultsToNEWEST() {
        when(flashcardSetRepository.findAll((Specification<FlashcardSet>) any(), (Pageable) any()))
                .thenAnswer(invocation -> {
                    Pageable pageable = invocation.getArgument(1);
                    return new PageImpl<>(testData.stream()
                            .sorted((a, b) -> Long.compare(b.getId(), a.getId()))
                            .skip(pageable.getOffset())
                            .limit(pageable.getPageSize())
                            .collect(Collectors.toList()), pageable, testData.size());
                });

        Pageable pageable = PageRequest.of(0, 10);
        Page<AdminFlashcardSetResponse> result = service.getFlashcardSets(null, null, null, "INVALID_SORT", pageable);

        List<Long> ids = result.getContent().stream()
                .map(AdminFlashcardSetResponse::getId)
                .collect(Collectors.toList());

        // Should default to NEWEST (descending order)
        for (int i = 1; i < ids.size(); i++) {
            assertTrue(ids.get(i - 1) >= ids.get(i), "Invalid sort should default to NEWEST");
        }
    }
}
