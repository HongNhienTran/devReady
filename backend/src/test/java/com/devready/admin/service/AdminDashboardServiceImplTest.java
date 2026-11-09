package com.devready.admin.service;

import com.devready.admin.dto.response.AdminDashboardStatsResponse;
import com.devready.admin.service.impl.AdminDashboardServiceImpl;
import com.devready.auth.repository.UserRepository;
import com.devready.common.enums.Role;
import com.devready.interview.entity.InterviewSession;
import com.devready.interview.enums.InterviewStatus;
import com.devready.interview.repository.InterviewReportRepository;
import com.devready.interview.repository.InterviewSessionRepository;
import com.devready.learning.flashcard.repository.FlashcardRepository;
import com.devready.learning.flashcard.repository.FlashcardSetRepository;
import com.devready.learning.quiz.repository.QuizQuestionRepository;
import com.devready.resume.repository.CvAnalysisRepository;
import com.devready.resume.repository.CvRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyDouble;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminDashboardServiceImplTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private InterviewSessionRepository interviewSessionRepository;
    @Mock
    private InterviewReportRepository interviewReportRepository;
    @Mock
    private CvAnalysisRepository cvAnalysisRepository;
    @Mock
    private CvRepository cvRepository;
    @Mock
    private QuizQuestionRepository quizQuestionRepository;
    @Mock
    private FlashcardSetRepository flashcardSetRepository;
    @Mock
    private FlashcardRepository flashcardRepository;

    @InjectMocks
    private AdminDashboardServiceImpl adminDashboardService;

    @BeforeEach
    void setUp() {
        // Common default mock behavior for activities
        lenient().when(interviewSessionRepository.findTop5ByOrderByCreatedAtDesc()).thenReturn(Collections.emptyList());
        lenient().when(cvAnalysisRepository.findTop5ByOrderByAnalyzedAtDesc()).thenReturn(Collections.emptyList());
        lenient().when(userRepository.findTop5ByOrderByCreatedAtDesc()).thenReturn(Collections.emptyList());
        lenient().when(interviewSessionRepository.findInitializedZombies()).thenReturn(Collections.emptyList());
        lenient().when(interviewSessionRepository.findOverdueInProgressSessions()).thenReturn(Collections.emptyList());
        lenient().when(cvAnalysisRepository.findPositionsWithLowAverageScore(anyDouble())).thenReturn(Collections.emptyList());
    }

    @Test
    @DisplayName("Dashboard stats calculate KPIs and reconcile invariants accurately")
    void testGetDashboardStats_CalculatesAndReconcilesAccurately() {
        // Arrange
        when(userRepository.count()).thenReturn(12L);
        when(userRepository.countByRole(Role.CANDIDATE)).thenReturn(11L);
        when(interviewSessionRepository.count()).thenReturn(390L);
        when(cvAnalysisRepository.count()).thenReturn(45L);
        when(cvRepository.count()).thenReturn(6L);

        // Status counts: COMPLETED=352, IN_PROGRESS=18, CANCELLED=20 -> total 390
        when(interviewSessionRepository.countSessionsByStatus()).thenReturn(List.of(
                new Object[]{"COMPLETED", 352L},
                new Object[]{"IN_PROGRESS", 18L},
                new Object[]{"CANCELLED", 20L}
        ));

        // 5 Pillars + Overall Average + Count
        // overall=68.7, technical=66.9, problem=63.4, comm=67.2, focus=80.9, attire=82.8, count=352
        List<Object[]> pillarList = Collections.singletonList(
                new Object[]{68.68, 66.94, 63.40, 67.22, 80.88, 82.79, 352L}
        );
        when(interviewReportRepository.getPillarAveragesAndCount()).thenReturn(pillarList);

        // Score Tiers: excellent=55, good=224, passing=6, poor=67 -> total 352
        List<Object[]> tierList = Collections.singletonList(
                new Object[]{55L, 224L, 6L, 67L}
        );
        when(interviewReportRepository.getScoreDistributionCounts()).thenReturn(tierList);

        // Position distribution: Frontend=111, Backend=43 -> total 154
        List<Object[]> positionList = List.of(
                new Object[]{"Frontend Developer", 111L},
                new Object[]{"Backend Developer", 43L}
        );
        when(interviewSessionRepository.countSessionsByPosition()).thenReturn(positionList);

        when(quizQuestionRepository.count()).thenReturn(375L);
        when(flashcardSetRepository.count()).thenReturn(1L);
        when(flashcardRepository.count()).thenReturn(20L);

        // Act
        AdminDashboardStatsResponse response = adminDashboardService.getDashboardStats();

        // Assert - Overview KPIs
        assertEquals(12L, response.getTotalUsers());
        assertEquals(11L, response.getTotalCandidates());
        assertEquals(390L, response.getTotalInterviews());
        assertEquals(352L, response.getCompletedInterviews());
        assertEquals(18L, response.getInProgressInterviews());
        assertEquals(20L, response.getCancelledInterviews());
        assertEquals(90.3, response.getInterviewCompletionRate(), 0.05);
        assertEquals(45L, response.getTotalCvEvaluations());
        assertEquals(6L, response.getTotalUploadedCvs());
        assertEquals(68.7, response.getAverageScore(), 0.05);
        assertEquals(352L, response.getTotalAssessedSessions());

        // Assert - Score distribution reconciles 100% to totalAssessedSessions
        List<AdminDashboardStatsResponse.ScoreTierItem> tiers = response.getScoreDistribution();
        assertEquals(4, tiers.size());
        long totalTierCount = tiers.stream().mapToLong(AdminDashboardStatsResponse.ScoreTierItem::getCount).sum();
        assertEquals(352L, totalTierCount, "Total score tier counts must reconcile with totalAssessedSessions");

        // Assert - 5 Core Competency Pillars
        List<AdminDashboardStatsResponse.CompetencyScoreItem> comps = response.getCompetencyScores();
        assertEquals(5, comps.size());
        assertEquals("Tư duy & Giải quyết Vấn đề", response.getLowestCompetencyName());
        assertEquals(63.4, response.getLowestCompetencyScore(), 0.05);

        // Assert - Position distribution
        assertNotNull(response.getPositionDistribution());
        assertEquals(2, response.getPositionDistribution().size());
        assertEquals("Frontend Developer", response.getPositionDistribution().get(0).getPosition());
        assertEquals(111L, response.getPositionDistribution().get(0).getCount());

        // Assert - Trends
        assertNotNull(response.getTrend7d());
        assertEquals(7, response.getTrend7d().size());
        assertNotNull(response.getTrend30d());
        assertEquals(30, response.getTrend30d().size());
        assertNotNull(response.getTrend90d());
        assertEquals(90, response.getTrend90d().size());

        // Assert - Resource counts
        assertEquals(375L, response.getTotalQuizQuestions());
        assertEquals(1L, response.getTotalFlashcardSets());
        assertEquals(20L, response.getTotalFlashcards());
    }

    @Test
    @DisplayName("Empty database handles division by zero safely without errors")
    void testGetDashboardStats_EmptyDatabase_ZeroSafe() {
        // Arrange
        when(userRepository.count()).thenReturn(0L);
        when(userRepository.countByRole(Role.CANDIDATE)).thenReturn(0L);
        when(interviewSessionRepository.count()).thenReturn(0L);
        when(cvAnalysisRepository.count()).thenReturn(0L);
        when(cvRepository.count()).thenReturn(0L);
        when(interviewSessionRepository.countSessionsByStatus()).thenReturn(Collections.emptyList());
        when(interviewReportRepository.getPillarAveragesAndCount()).thenReturn(Collections.emptyList());
        when(interviewReportRepository.getScoreDistributionCounts()).thenReturn(Collections.emptyList());
        when(interviewSessionRepository.countSessionsByPosition()).thenReturn(Collections.emptyList());
        when(quizQuestionRepository.count()).thenReturn(0L);
        when(flashcardSetRepository.count()).thenReturn(0L);
        when(flashcardRepository.count()).thenReturn(0L);

        // Act
        AdminDashboardStatsResponse response = adminDashboardService.getDashboardStats();

        // Assert
        assertEquals(0L, response.getTotalInterviews());
        assertEquals(0.0, response.getInterviewCompletionRate(), "Completion rate must be 0.0 when total is 0");
        assertEquals(0.0, response.getAverageScore());
        assertEquals(0L, response.getTotalAssessedSessions());
        assertNull(response.getLowestCompetencyName());
        assertEquals(0.0, response.getLowestCompetencyScore());
    }

    @Test
    @DisplayName("cleanupZombieSessions cancels all zombie sessions and returns count")
    void testCleanupZombieSessions() {
        InterviewSession s1 = InterviewSession.builder()
                .status(InterviewStatus.INITIALIZED)
                .build();
        InterviewSession s2 = InterviewSession.builder()
                .status(InterviewStatus.IN_PROGRESS)
                .build();

        when(interviewSessionRepository.findInitializedZombies()).thenReturn(List.of(s1));
        when(interviewSessionRepository.findOverdueInProgressSessions()).thenReturn(List.of(s2));

        int cleaned = adminDashboardService.cleanupZombieSessions();

        assertEquals(2, cleaned);
        assertEquals(InterviewStatus.CANCELLED, s1.getStatus());
        assertEquals(InterviewStatus.CANCELLED, s2.getStatus());
    }

    @Test
    @DisplayName("Quét và tạo cảnh báo ActionTodo khi có vị trí có điểm ATS trung bình dưới ngưỡng")
    void testActionAlerts_LowAtsScorePositions_GeneratesTodoAlert() {
        // Mock 1 vị trí AI_ENGINEER có điểm trung bình 18% từ 14 hồ sơ
        when(cvAnalysisRepository.findPositionsWithLowAverageScore(30.0)).thenReturn(Collections.singletonList(
                new Object[]{"AI_ENGINEER", 18.2, 14L}
        ));

        AdminDashboardStatsResponse response = adminDashboardService.getDashboardStats();

        assertNotNull(response.getActionTodos());
        assertEquals(1, response.getActionTodos().size());

        AdminDashboardStatsResponse.ActionTodoItem todo = response.getActionTodos().get(0);
        assertEquals("low-ats-score-positions", todo.getId());
        assertEquals("WARNING", todo.getSeverity());
        assertEquals("AI_PIPELINE", todo.getCategory());
        assertTrue(todo.getTitle().contains("AI_ENGINEER"));
        assertTrue(todo.getTitle().contains("18%"));
        assertTrue(todo.getDescription().contains("core_skills"));
        assertEquals(1, todo.getCount());
        assertEquals("Cập nhật JD mẫu", todo.getActionLabel());
        assertEquals("/admin/rag-knowledge-hub?tab=sample-jds&position=AI_ENGINEER", todo.getActionUrl());
    }

}
