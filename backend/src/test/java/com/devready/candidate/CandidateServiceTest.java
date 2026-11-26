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
