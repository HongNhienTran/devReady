package com.devready.candidate.service.impl;

import com.devready.auth.entity.User;
import com.devready.auth.repository.UserRepository;
import com.devready.candidate.dto.request.SetCareerGoalRequest;
import com.devready.candidate.dto.request.UpdateProfileRequest;
import com.devready.candidate.dto.response.CandidateProfileResponse;
import com.devready.candidate.dto.response.CandidateReadinessResponse;
import com.devready.candidate.entity.Candidate;
import com.devready.candidate.entity.CandidateProfile;
import com.devready.candidate.repository.CandidateProfileRepository;
import com.devready.candidate.repository.CandidateRepository;
import com.devready.candidate.service.CandidateService;
import com.devready.common.enums.Position;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.candidate.repository.CandidateReadinessRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class CandidateServiceImpl implements CandidateService {

    private final CandidateRepository candidateRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final CandidateReadinessRepository candidateReadinessRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;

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

    private CandidateProfileResponse mapToResponse(User user, Candidate candidate, CandidateProfile profile) {
        String avatar = (candidate != null && candidate.getAvatar() != null && !candidate.getAvatar().isBlank())
                ? candidate.getAvatar()
                : "/devie.svg";

        Position positionGoal = candidate != null ? candidate.getPositionGoal() : null;

        return CandidateProfileResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(candidate != null ? candidate.getPhone() : null)
                .avatar(avatar)
                .positionGoal(positionGoal)
                .address(profile != null ? profile.getAddress() : null)
                .bio(profile != null ? profile.getBio() : null)
                .education(profile != null ? profile.getEducation() : null)
                .experience(profile != null ? profile.getExperience() : null)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public CandidateReadinessResponse getReadinessOverview(UUID candidateId, Position requestedPosition) {
        Candidate candidate = candidateRepository.findById(candidateId).orElse(null);
        Position defaultGoal = candidate != null ? candidate.getPositionGoal() : null;
        Position effectivePosition = requestedPosition != null ? requestedPosition : defaultGoal;

        Double cvScore = null;
        Double interviewScore = null;
        List<Double> chronologicalScores = new ArrayList<>();
        if (effectivePosition != null) {
            String positionName = effectivePosition.name();
            String positionPattern = "%" + positionName.replace("_", "%") + "%";
            Float rawCv = candidateReadinessRepository.findLatestCvScoreByPosition(candidateId, positionName, positionPattern);
            if (rawCv != null) cvScore = Math.round(rawCv * 10.0) / 10.0;
            chronologicalScores = candidateReadinessRepository.findChronologicalInterviewScoresByPosition(candidateId, positionName, positionPattern);
        } else {
            chronologicalScores = candidateReadinessRepository.findChronologicalInterviewScoresAll(candidateId);
        }

        if (chronologicalScores != null && !chronologicalScores.isEmpty()) {
            double avg = chronologicalScores.stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
            interviewScore = Math.round(avg * 10.0) / 10.0;
        }

        long cvAnalysisCount = candidateReadinessRepository.countCvAnalysesByCandidate(candidateId);
        if (effectivePosition == null && cvAnalysisCount > 0) {
            Float rawCvAll = candidateReadinessRepository.findLatestCvScoreAll(candidateId);
            if (rawCvAll != null) cvScore = Math.round(rawCvAll * 10.0) / 10.0;
        }

        Double quizScore = candidateReadinessRepository.findAverageQuizScore(candidateId);
        if (quizScore != null) quizScore = Math.round(quizScore * 10.0) / 10.0;

        Double flashcardMastery = candidateReadinessRepository.findFlashcardMasteryRate(candidateId);
        if (flashcardMastery != null) flashcardMastery = Math.round(flashcardMastery * 10.0) / 10.0;

        List<String> topMissingSkills = new ArrayList<>();
        String latestMissingSkillsJson = candidateReadinessRepository.findLatestCvMissingSkillsByCandidate(candidateId);
        if (latestMissingSkillsJson != null && !latestMissingSkillsJson.isBlank()) {
            try {
                List<String> parsed = objectMapper.readValue(
                        latestMissingSkillsJson,
                        new TypeReference<List<String>>() {}
                );
                if (parsed != null) {
                    topMissingSkills = parsed.stream().limit(4).toList();
                }
            } catch (Exception ignored) {}
        }

        // Compute Job Readiness using Holt's Linear Trend + Volatility Penalty (Confidence-Adjusted)
        int sessionCount = chronologicalScores != null ? chronologicalScores.size() : 0;
        Double forecastScore = null;
        Double trendSlope = null;
        Double volatility = null;
        String trendLabel;
        String trendConclusion;
        int overallReadiness;

        if (sessionCount == 0) {
            overallReadiness = 0;
            trendLabel = "Chưa có dữ liệu";
            trendConclusion = "Hoàn thành ít nhất 1 buổi phỏng vấn AI ở vị trí này để phân tích xu hướng sẵn sàng.";
        } else if (sessionCount == 1) {
            double y1 = chronologicalScores.get(0);
            forecastScore = Math.round(y1 * 10.0) / 10.0;
            trendSlope = 0.0;
            volatility = 0.0;
            overallReadiness = (int) Math.round(Math.min(100.0, Math.max(0.0, y1)));
            trendLabel = "Cần thêm dữ liệu";
            trendConclusion = String.format("Mới có 1 phiên đạt %.1f/100đ. Luyện thêm để xác định xu hướng tăng trưởng.", forecastScore);
        } else {
            double alpha = 0.45;
            double beta = 0.25;
            double level = chronologicalScores.get(0);
            double trend = 0.5 * (chronologicalScores.get(1) - chronologicalScores.get(0));

            for (int i = 1; i < sessionCount; i++) {
                double y = chronologicalScores.get(i);
                double prevLevel = level;
                level = alpha * y + (1.0 - alpha) * (level + trend);
                trend = beta * (level - prevLevel) + (1.0 - beta) * trend;
            }

            double rawForecast = Math.min(100.0, Math.max(0.0, level + trend));
            forecastScore = Math.round(rawForecast * 10.0) / 10.0;
            trendSlope = Math.round(trend * 10.0) / 10.0;

            double mean = chronologicalScores.stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
            double variance = chronologicalScores.stream()
                    .mapToDouble(s -> Math.pow(s - mean, 2))
                    .sum() / (sessionCount - 1);
            double sigma = Math.sqrt(Math.max(0.0, variance));
            volatility = Math.round(sigma * 10.0) / 10.0;

            double penalty = sessionCount >= 3 ? 0.25 * sigma : 0.0;
            overallReadiness = (int) Math.round(Math.min(100.0, Math.max(0.0, rawForecast - penalty)));

            if (overallReadiness < 40) {
                if (trendSlope >= 2.0) {
                    trendLabel = "Đang khởi sắc";
                    trendConclusion = "Bạn đang bắt đầu tiến bộ qua các buổi gần đây. Hãy tiếp tục ôn tập đều đặn và luyện thêm phỏng vấn để bứt phá nhé!";
                } else {
                    trendLabel = "Cần củng cố nền tảng";
                    trendConclusion = "Nền tảng hiện tại còn mỏng. Hãy ôn lại Flashcard/Quiz các kiến thức cốt lõi và luyện trả lời từng câu ngắn cùng AI.";
                }
            } else if (overallReadiness < 65) {
                if (trendSlope >= 2.0) {
                    trendLabel = "Đang tiến bộ rõ rệt";
                    trendConclusion = "Bạn đang cải thiện rất tốt! Hãy giữ nhịp luyện tập và bổ sung thêm ví dụ thực tế theo cấu trúc STAR.";
                } else if (trendSlope <= -2.0) {
                    trendLabel = "Phong độ đang chững lại";
                    trendConclusion = "Kết quả gần đây hơi chững lại. Hãy xem lại nhận xét ở các câu điểm thấp và luyện lại đúng chủ đề còn yếu.";
                } else {
                    trendLabel = "Cần rèn luyện thêm";
                    trendConclusion = "Bạn đã có nền tảng cơ bản, hãy luyện thêm cách diễn đạt mạch lạc và xử lý tình huống sâu hơn để đạt ngưỡng sẵn sàng.";
                }
            } else {
                if (trendSlope >= 2.0 && sigma <= 15.0) {
                    trendLabel = "Tăng trưởng tích cực";
                    trendConclusion = "Phong độ đang lên rất tốt! Bạn đã sẵn sàng thử sức với các buổi phỏng vấn nâng cao hoặc ứng tuyển thực tế.";
                } else if (trendSlope <= -2.0) {
                    trendLabel = "Cần giữ vững phong độ";
                    trendConclusion = "Nền tảng của bạn khá vững, chỉ cần ôn lại các điểm yếu ở buổi gần nhất để lấy lại đà tăng trưởng.";
                } else if (sigma > 15.0) {
                    trendLabel = "Phong độ chưa đồng đều";
                    trendConclusion = "Năng lực tốt nhưng kết quả giữa các buổi còn chênh lệch. Hãy rà soát lại các mảng hay mất điểm để ổn định hơn.";
                } else {
                    trendLabel = "Sẵn sàng ứng tuyển tốt";
                    trendConclusion = "Phong độ của bạn rất ổn định và đáp ứng tốt yêu cầu vị trí. Hãy duy trì bằng các buổi luyện tập định kỳ!";
                }
            }
        }

        List<CandidateReadinessResponse.DailyTaskItem> tasks = new ArrayList<>();
        if (cvAnalysisCount == 0) {
            tasks.add(CandidateReadinessResponse.DailyTaskItem.builder()
                    .id("upload-cv")
                    .title("Tải lên & chấm điểm ATS cho CV")
                    .description("Phân tích CV giúp AI phát hiện kỹ năng còn thiếu và cá nhân hóa câu hỏi phỏng vấn.")
                    .actionPath("/resumes")
                    .actionLabel("Đánh giá CV")
                    .priority("HIGH")
                    .build());
        } else if (!topMissingSkills.isEmpty()) {
            String firstSkill = topMissingSkills.get(0).replaceAll("\\(.*?\\)", "").trim();
            tasks.add(CandidateReadinessResponse.DailyTaskItem.builder()
                    .id("bridge-missing-skill")
                    .title("Bù đắp kỹ năng thiếu: " + firstSkill)
                    .description("Kỹ năng này đang thiếu trên CV gần nhất. Hãy ôn tập nhanh bằng Flashcard hoặc Quiz.")
                    .actionPath("/flashcards?search=" + java.net.URLEncoder.encode(firstSkill, java.nio.charset.StandardCharsets.UTF_8))
                    .actionLabel("Ôn Flashcard")
                    .priority("HIGH")
                    .build());
        }
        if (interviewScore == null || interviewScore < 70.0) {
            tasks.add(CandidateReadinessResponse.DailyTaskItem.builder()
                    .id("quick-interview")
                    .title("Luyện nhanh phỏng vấn 3 phút")
                    .description("Thực hành trả lời 3 câu hỏi trọng tâm với Devie để cải thiện phản xạ và điểm STAR.")
                    .actionPath("/interview?mode=quick")
                    .actionLabel("Luyện nhanh")
                    .priority("MEDIUM")
                    .build());
        }
        tasks.add(CandidateReadinessResponse.DailyTaskItem.builder()
                .id("wrong-quiz-bank")
                .title("Ôn lại các câu Quiz từng làm sai")
                .description("Củng cố kiến thức nền tảng từ ngân hàng câu hỏi bạn đã từng trả lời nhầm.")
                .actionPath("/quizzes?tab=wrong")
                .actionLabel("Mở Wrong Bank")
                .priority("LOW")
                .build());

        return CandidateReadinessResponse.builder()
                .selectedPosition(effectivePosition != null ? effectivePosition.name() : null)
                .defaultPositionGoal(defaultGoal != null ? defaultGoal.name() : null)
                .overallReadinessScore(overallReadiness)
                .forecastScore(forecastScore)
                .trendSlope(trendSlope)
                .volatility(volatility)
                .sessionCount(sessionCount)
                .trendLabel(trendLabel)
                .trendConclusion(trendConclusion)
                .cvScore(cvScore)
                .interviewScore(interviewScore)
                .quizScore(quizScore)
                .flashcardMastery(flashcardMastery)
                .topMissingSkills(topMissingSkills)
                .dailyTasks(tasks)
                .build();
    }
}
