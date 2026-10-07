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
    @DisplayName("calculateMatchScore returns null when candidate has zero activity/data for target position")
    void calculateMatchScore_WhenNoData_ReturnsNull() {
        when(candidateReadinessRepository.findLatestCvScoreByPosition(eq(candidateId), anyString(), anyString())).thenReturn(null);
        when(candidateReadinessRepository.findAverageInterviewScoreByPosition(eq(candidateId), anyString(), anyString())).thenReturn(null);
        when(candidateReadinessRepository.findAverageQuizScore(candidateId)).thenReturn(null);
        when(candidateReadinessRepository.findFlashcardMasteryRate(candidateId)).thenReturn(null);

        Integer score = candidateService.calculateMatchScore(candidateId, Position.BACKEND_DEVELOPER);
        assertThat(score).isNull();
    }

    @Test
    @DisplayName("calculateMatchScore calculates correctly with both CV and Interview (50% CV + 50% Interview)")
    void calculateMatchScore_WithBothCvAndInterview_CalculatesAccurately() {
        // CV: 80, Interview: 75
        // Raw: 0.50 * 80 + 0.50 * 75 = 40.0 + 37.5 = 77.5 -> 78
        // Reality Gap: |80 - 75| = 5 <= 20 -> no penalty
        when(candidateReadinessRepository.findLatestCvScoreByPosition(eq(candidateId), anyString(), anyString())).thenReturn(80f);
        when(candidateReadinessRepository.findAverageInterviewScoreByPosition(eq(candidateId), anyString(), anyString())).thenReturn(75.0);
        when(candidateReadinessRepository.findAverageQuizScore(candidateId)).thenReturn(90.0);
        when(candidateReadinessRepository.findFlashcardMasteryRate(candidateId)).thenReturn(80.0);

        Integer score = candidateService.calculateMatchScore(candidateId, Position.BACKEND_DEVELOPER);
        assertThat(score).isEqualTo(78);
    }

    @Test
    @DisplayName("calculateMatchScore calculates correctly with divergent scores (50% CV + 50% Interview)")
    void calculateMatchScore_WithDivergentScores_Calculates50_50() {
        // CV: 90, Interview: 40 -> 0.50 * 90 + 0.50 * 40 = 45.0 + 20.0 = 65.0 -> 65
        when(candidateReadinessRepository.findLatestCvScoreByPosition(eq(candidateId), anyString(), anyString())).thenReturn(90f);
        when(candidateReadinessRepository.findAverageInterviewScoreByPosition(eq(candidateId), anyString(), anyString())).thenReturn(40.0);
        when(candidateReadinessRepository.findAverageQuizScore(candidateId)).thenReturn(50.0);
        when(candidateReadinessRepository.findFlashcardMasteryRate(candidateId)).thenReturn(null);

        Integer score = candidateService.calculateMatchScore(candidateId, Position.BACKEND_DEVELOPER);
        assertThat(score).isEqualTo(65);
    }

    @Test
    @DisplayName("calculateMatchScore returns CV score when only CV exists for target position")
    void calculateMatchScore_WithOnlyCv_ReturnsCvScore() {
        when(candidateReadinessRepository.findLatestCvScoreByPosition(eq(candidateId), anyString(), anyString())).thenReturn(72f);
        when(candidateReadinessRepository.findAverageInterviewScoreByPosition(eq(candidateId), anyString(), anyString())).thenReturn(null);
        when(candidateReadinessRepository.findAverageQuizScore(candidateId)).thenReturn(null);
        when(candidateReadinessRepository.findFlashcardMasteryRate(candidateId)).thenReturn(null);

        Integer score = candidateService.calculateMatchScore(candidateId, Position.BACKEND_DEVELOPER);
        assertThat(score).isEqualTo(72);
    }

    @Test
    @DisplayName("calculateMatchScore returns Interview score when only Interview exists for target position")
    void calculateMatchScore_WithOnlyInterview_ReturnsInterviewScore() {
        when(candidateReadinessRepository.findLatestCvScoreByPosition(eq(candidateId), anyString(), anyString())).thenReturn(null);
        when(candidateReadinessRepository.findAverageInterviewScoreByPosition(eq(candidateId), anyString(), anyString())).thenReturn(84.0);
        when(candidateReadinessRepository.findAverageQuizScore(candidateId)).thenReturn(null);
        when(candidateReadinessRepository.findFlashcardMasteryRate(candidateId)).thenReturn(null);

        Integer score = candidateService.calculateMatchScore(candidateId, Position.BACKEND_DEVELOPER);
        assertThat(score).isEqualTo(84);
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
