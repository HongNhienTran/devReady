package com.devready.candidate;

import com.devready.auth.entity.User;
import com.devready.auth.repository.UserRepository;
import com.devready.candidate.entity.Candidate;
import com.devready.candidate.entity.CandidateProfile;
import com.devready.candidate.repository.CandidateProfileRepository;
import com.devready.candidate.repository.CandidateReadinessRepository;
import com.devready.candidate.repository.CandidateRepository;
import com.devready.candidate.service.impl.CandidateServiceImpl;
import com.devready.common.enums.Position;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CandidateServiceTest {

    @Mock
    private CandidateRepository candidateRepository;

    @Mock
    private CandidateProfileRepository candidateProfileRepository;

    @Mock
    private CandidateReadinessRepository candidateReadinessRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private CandidateServiceImpl candidateService;

    private UUID candidateId;

    @BeforeEach
    void setUp() {
        candidateId = UUID.randomUUID();
    }

    @Test
    @DisplayName("calculateMatchScore returns null when candidateId or positionGoal is null")
    void calculateMatchScore_WhenNullInputs_ReturnsNull() {
        assertThat(candidateService.calculateMatchScore(null, Position.BACKEND_DEVELOPER)).isNull();
        assertThat(candidateService.calculateMatchScore(candidateId, null)).isNull();
    }

    @Test
    @DisplayName("calculateMatchScore returns null when candidate has zero activity/data")
    void calculateMatchScore_WhenNoData_ReturnsNull() {
        when(candidateReadinessRepository.findLatestCvScoreByPosition(eq(candidateId), anyString())).thenReturn(null);
        when(candidateReadinessRepository.findLatestCvScore(candidateId)).thenReturn(null);
        when(candidateReadinessRepository.findAverageInterviewScoreByPosition(eq(candidateId), anyString())).thenReturn(null);
        when(candidateReadinessRepository.findAverageInterviewScore(candidateId)).thenReturn(null);
        when(candidateReadinessRepository.findAverageQuizScore(candidateId)).thenReturn(null);
        when(candidateReadinessRepository.findFlashcardMasteryRate(candidateId)).thenReturn(null);

        Integer score = candidateService.calculateMatchScore(candidateId, Position.BACKEND_DEVELOPER);
        assertThat(score).isNull();
    }

    @Test
    @DisplayName("calculateMatchScore calculates correctly with all 3 sources (35% CV + 45% Interview + 20% Learning)")
    void calculateMatchScore_WithAllThreeSources_CalculatesAccurately() {
        // CV: 80, Interview: 75, Quiz: 90, Flashcard Mastery: 80 -> Learning: 0.6*90 + 0.4*80 = 86
        // Raw: 0.35 * 80 + 0.45 * 75 + 0.20 * 86 = 28.0 + 33.75 + 17.20 = 78.95 -> 79
        // Reality Gap: |80 - 75| = 5 <= 20 -> no penalty
        when(candidateReadinessRepository.findLatestCvScoreByPosition(eq(candidateId), anyString())).thenReturn(80f);
        when(candidateReadinessRepository.findAverageInterviewScoreByPosition(eq(candidateId), anyString())).thenReturn(75.0);
        when(candidateReadinessRepository.findAverageQuizScore(candidateId)).thenReturn(90.0);
        when(candidateReadinessRepository.findFlashcardMasteryRate(candidateId)).thenReturn(80.0);

        Integer score = candidateService.calculateMatchScore(candidateId, Position.BACKEND_DEVELOPER);
        assertThat(score).isEqualTo(79);
    }

    @Test
    @DisplayName("calculateMatchScore applies penalty when Reality Gap exceeds 20 points (e.g. CV 90 vs Interview 40)")
    void calculateMatchScore_WithHighRealityGap_AppliesPenalty() {
        // CV: 90, Interview: 40, Learning: 50
        // Raw: 0.35 * 90 + 0.45 * 40 + 0.20 * 50 = 31.5 + 18.0 + 10.0 = 59.5
        // Reality Gap: |90 - 40| = 50. Penalty = 0.3 * (50 - 20) = 9.0
        // Final: 59.5 - 9.0 = 50.5 -> 51
        when(candidateReadinessRepository.findLatestCvScoreByPosition(eq(candidateId), anyString())).thenReturn(90f);
        when(candidateReadinessRepository.findAverageInterviewScoreByPosition(eq(candidateId), anyString())).thenReturn(40.0);
        when(candidateReadinessRepository.findAverageQuizScore(candidateId)).thenReturn(50.0);
        when(candidateReadinessRepository.findFlashcardMasteryRate(candidateId)).thenReturn(null);

        Integer score = candidateService.calculateMatchScore(candidateId, Position.BACKEND_DEVELOPER);
        assertThat(score).isEqualTo(51);
    }

    @Test
    @DisplayName("calculateMatchScore calculates 70% CV + 30% Learning when no interview data")
    void calculateMatchScore_WithOnlyCvAndLearning_Calculates70_30() {
        // CV: 85, Learning: 70
        // Score: 0.70 * 85 + 0.30 * 70 = 59.5 + 21.0 = 80.5 -> 81
        when(candidateReadinessRepository.findLatestCvScoreByPosition(eq(candidateId), anyString())).thenReturn(85f);
        when(candidateReadinessRepository.findAverageInterviewScoreByPosition(eq(candidateId), anyString())).thenReturn(null);
        when(candidateReadinessRepository.findAverageInterviewScore(candidateId)).thenReturn(null);
        when(candidateReadinessRepository.findAverageQuizScore(candidateId)).thenReturn(70.0);
        when(candidateReadinessRepository.findFlashcardMasteryRate(candidateId)).thenReturn(null);

        Integer score = candidateService.calculateMatchScore(candidateId, Position.BACKEND_DEVELOPER);
        assertThat(score).isEqualTo(81);
    }

    @Test
    @DisplayName("calculateMatchScore returns CV score when only CV exists")
    void calculateMatchScore_WithOnlyCv_ReturnsCvScore() {
        when(candidateReadinessRepository.findLatestCvScoreByPosition(eq(candidateId), anyString())).thenReturn(72f);
        when(candidateReadinessRepository.findAverageInterviewScoreByPosition(eq(candidateId), anyString())).thenReturn(null);
        when(candidateReadinessRepository.findAverageInterviewScore(candidateId)).thenReturn(null);
        when(candidateReadinessRepository.findAverageQuizScore(candidateId)).thenReturn(null);
        when(candidateReadinessRepository.findFlashcardMasteryRate(candidateId)).thenReturn(null);

        Integer score = candidateService.calculateMatchScore(candidateId, Position.BACKEND_DEVELOPER);
        assertThat(score).isEqualTo(72);
    }

    @Test
    @DisplayName("getProfile successfully returns response when candidate entity does not exist yet")
    void getProfile_WhenCandidateDoesNotExist_ReturnsProfile() {
        User user = User.builder()
                .email("test@example.com")
                .fullName("Test User")
                .build();
        user.setId(candidateId);

        when(userRepository.findById(candidateId)).thenReturn(Optional.of(user));
        when(candidateRepository.findById(candidateId)).thenReturn(Optional.empty());
        when(candidateProfileRepository.findById(candidateId)).thenReturn(Optional.empty());

        var response = candidateService.getProfile(candidateId);

        assertThat(response).isNotNull();
        assertThat(response.getId()).isEqualTo(candidateId);
        assertThat(response.getEmail()).isEqualTo("test@example.com");
        assertThat(response.getPositionGoal()).isNull();
        assertThat(response.getAvatar()).isEqualTo("/devie.svg");
    }

    @Test
    @DisplayName("setCareerGoals updates and persists positionGoal for candidate")
    void setCareerGoals_UpdatesAndPersistsPositionGoal() {
        User user = User.builder()
                .email("test@example.com")
                .fullName("Test User")
                .build();
        user.setId(candidateId);

        Candidate candidate = Candidate.builder().id(candidateId).build();

        when(userRepository.findById(candidateId)).thenReturn(Optional.of(user));
        when(candidateRepository.findById(candidateId)).thenReturn(Optional.of(candidate));
        when(candidateRepository.save(any(Candidate.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(candidateProfileRepository.findById(candidateId)).thenReturn(Optional.empty());

        var request = com.devready.candidate.dto.request.SetCareerGoalRequest.builder()
                .positionGoal(Position.FRONTEND_DEVELOPER)
                .build();

        var response = candidateService.setCareerGoals(candidateId, request);

        assertThat(response).isNotNull();
        assertThat(response.getPositionGoal()).isEqualTo(Position.FRONTEND_DEVELOPER);
    }
}
