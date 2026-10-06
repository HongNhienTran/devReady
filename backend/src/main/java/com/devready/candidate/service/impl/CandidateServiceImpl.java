package com.devready.candidate.service.impl;

import com.devready.auth.entity.User;
import com.devready.auth.repository.UserRepository;
import com.devready.candidate.dto.request.SetCareerGoalRequest;
import com.devready.candidate.dto.request.UpdateProfileRequest;
import com.devready.candidate.dto.response.CandidateProfileResponse;
import com.devready.candidate.entity.Candidate;
import com.devready.candidate.entity.CandidateProfile;
import com.devready.candidate.repository.CandidateProfileRepository;
import com.devready.candidate.repository.CandidateRepository;
import com.devready.candidate.service.CandidateService;
import com.devready.common.enums.Position;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.candidate.repository.CandidateReadinessRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class CandidateServiceImpl implements CandidateService {

    private final CandidateRepository candidateRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final CandidateReadinessRepository candidateReadinessRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public CandidateProfileResponse getProfile(UUID candidateId) {
        User user = userRepository.findById(candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        Candidate candidate = candidateRepository.findById(candidateId)
                .orElseGet(() -> Candidate.builder().id(candidateId).build());

        CandidateProfile profile = candidateProfileRepository.findById(candidateId)
                .orElseGet(() -> CandidateProfile.builder().candidateId(candidateId).build());

        return mapToResponse(user, candidate, profile);
    }

    @Override
    @Transactional
    public CandidateProfileResponse updateProfile(UUID candidateId, UpdateProfileRequest request) {
        User user = userRepository.findById(candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (request.getFullName() != null && !request.getFullName().isBlank()) {
            user.setFullName(request.getFullName().trim());
            userRepository.save(user);
        }

        Candidate candidate = candidateRepository.findById(candidateId)
                .orElseGet(() -> Candidate.builder().id(candidateId).build());

        if (request.getPhone() != null) candidate.setPhone(request.getPhone());
        if (request.getAvatar() != null) candidate.setAvatar(request.getAvatar());
        Candidate savedCandidate = candidateRepository.save(candidate);

        CandidateProfile profile = candidateProfileRepository.findById(candidateId)
                .orElseGet(() -> CandidateProfile.builder().candidateId(candidateId).build());

        if (request.getAddress() != null) profile.setAddress(request.getAddress());
        if (request.getBio() != null) profile.setBio(request.getBio());
        if (request.getEducation() != null) profile.setEducation(request.getEducation());
        if (request.getExperience() != null) profile.setExperience(request.getExperience());
        CandidateProfile savedProfile = candidateProfileRepository.save(profile);

        log.info("Updated candidate profile for ID: {}", candidateId);
        return mapToResponse(user, savedCandidate, savedProfile);
    }

    @Override
    @Transactional
    public CandidateProfileResponse setCareerGoals(UUID candidateId, SetCareerGoalRequest request) {
        User user = userRepository.findById(candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        Candidate candidate = candidateRepository.findById(candidateId)
                .orElseGet(() -> Candidate.builder().id(candidateId).build());

        candidate.setPositionGoal(request.getPositionGoal());
        Candidate savedCandidate = candidateRepository.save(candidate);

        CandidateProfile profile = candidateProfileRepository.findById(candidateId)
                .orElseGet(() -> CandidateProfile.builder().candidateId(candidateId).build());

        log.info("Set position goal for candidate ID: {}, Position: {}", candidateId, request.getPositionGoal());
        return mapToResponse(user, savedCandidate, profile);
    }

    @Override
    @Transactional(readOnly = true)
    public Integer calculateMatchScore(UUID candidateId, Position positionGoal) {
        com.devready.candidate.dto.response.MatchScoreBreakdownResponse breakdown = calculateMatchScoreBreakdown(candidateId, positionGoal);
        return breakdown != null ? breakdown.getOverallScore() : null;
    }

    @Override
    @Transactional(readOnly = true)
    public com.devready.candidate.dto.response.MatchScoreBreakdownResponse calculateMatchScoreBreakdown(UUID candidateId, Position positionGoal) {
        if (candidateId == null || positionGoal == null) {
            return null;
        }

        String positionName = positionGoal.name();
        String positionPattern = "%" + positionName.replace("_", "%") + "%";

        // 1. Điểm CV gần nhất của đúng vị trí mục tiêu (không lấy vị trí khác)
        Float cvScore = candidateReadinessRepository.findLatestCvScoreByPosition(candidateId, positionName, positionPattern);

        // 2. Điểm phỏng vấn trung bình của đúng vị trí mục tiêu (không lấy vị trí khác)
        Double interviewScore = candidateReadinessRepository.findAverageInterviewScoreByPosition(candidateId, positionName, positionPattern);

        // 3. Điểm học tập rèn luyện (Quiz + Flashcards) giữ lại để tham khảo thống kê nếu cần, nhưng không tham gia tính điểm mục tiêu
        Double quizScore = candidateReadinessRepository.findAverageQuizScore(candidateId);
        Double flashcardMastery = candidateReadinessRepository.findFlashcardMasteryRate(candidateId);

        boolean hasCv = cvScore != null;
        boolean hasInterview = interviewScore != null;

        // Chỉ tính toán dựa trên CV và Phỏng vấn theo đúng vị trí mục tiêu
        if (!hasCv && !hasInterview) {
            return null;
        }

        double finalScore;
        Double realityGap = null;
        Double penalty = null;
        String formulaDescription;

        if (hasCv && hasInterview) {
            finalScore = 0.50 * cvScore + 0.50 * interviewScore;
            realityGap = (double) Math.abs(cvScore - interviewScore);
            formulaDescription = "50% CV + 50% Phỏng vấn";
        } else if (hasCv) {
            finalScore = cvScore;
            formulaDescription = "100% Điểm CV (Cần thực hiện phỏng vấn thử đúng vị trí này để tăng độ tin cậy)";
        } else {
            finalScore = interviewScore;
            formulaDescription = "100% Điểm Phỏng vấn (Cần nộp CV đánh giá đúng vị trí này để hoàn thiện)";
        }

        int scoreRounded = (int) Math.round(Math.min(100.0, Math.max(0.0, finalScore)));

        String ratingLabel;
        String evaluationSummary;
        if (scoreRounded >= 80) {
            ratingLabel = "Rất phù hợp";
            evaluationSummary = "Năng lực của bạn đang đáp ứng xuất sắc yêu cầu của vị trí này. Hãy tiếp tục duy trì phong độ!";
        } else if (scoreRounded >= 65) {
            ratingLabel = "Khá phù hợp";
            evaluationSummary = "Bạn đã có nền tảng tốt. Luyện tập thêm phỏng vấn thực tế và tối ưu CV để bứt phá lên mức xuất sắc.";
        } else if (scoreRounded >= 50) {
            ratingLabel = "Cần rèn luyện thêm";
            evaluationSummary = "Bạn có tiềm năng nhưng điểm số kỹ năng CV hoặc phỏng vấn còn cần cải thiện. Hãy thử thách thêm các buổi mock interview.";
        } else {
            ratingLabel = "Cần bổ sung kiến thức";
            evaluationSummary = "Khoảng cách giữa kỹ năng hiện tại và chuẩn vị trí còn khá lớn. Hãy tối ưu lại CV theo chuẩn ATS và luyện tập phỏng vấn thường xuyên.";
        }

        return com.devready.candidate.dto.response.MatchScoreBreakdownResponse.builder()
                .overallScore(scoreRounded)
                .cvScore(cvScore != null ? Math.round(cvScore * 10.0f) / 10.0f : null)
                .interviewScore(interviewScore != null ? Math.round(interviewScore * 10.0) / 10.0 : null)
                .quizScore(quizScore != null ? Math.round(quizScore * 10.0) / 10.0 : null)
                .flashcardMastery(flashcardMastery != null ? Math.round(flashcardMastery * 10.0) / 10.0 : null)
                .learningScore(null)
                .realityGap(realityGap != null ? Math.round(realityGap * 10.0) / 10.0 : null)
                .penalty(penalty != null ? Math.round(penalty * 10.0) / 10.0 : null)
                .formulaDescription(formulaDescription)
                .hasCv(hasCv)
                .hasInterview(hasInterview)
                .hasLearning(false)
                .ratingLabel(ratingLabel)
                .evaluationSummary(evaluationSummary)
                .build();
    }

    private CandidateProfileResponse mapToResponse(User user, Candidate candidate, CandidateProfile profile) {
        String avatar = (candidate != null && candidate.getAvatar() != null && !candidate.getAvatar().isBlank())
                ? candidate.getAvatar()
                : "/devie.svg";

        Position positionGoal = candidate != null ? candidate.getPositionGoal() : null;
        com.devready.candidate.dto.response.MatchScoreBreakdownResponse breakdown = calculateMatchScoreBreakdown(user.getId(), positionGoal);
        Integer matchScore = breakdown != null ? breakdown.getOverallScore() : null;

        return CandidateProfileResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(candidate != null ? candidate.getPhone() : null)
                .avatar(avatar)
                .positionGoal(positionGoal)
                .matchScore(matchScore)
                .matchScoreBreakdown(breakdown)
                .address(profile != null ? profile.getAddress() : null)
                .bio(profile != null ? profile.getBio() : null)
                .education(profile != null ? profile.getEducation() : null)
                .experience(profile != null ? profile.getExperience() : null)
                .build();
    }
}
