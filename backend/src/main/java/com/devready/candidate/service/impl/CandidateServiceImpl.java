package com.devready.candidate.service.impl;

import com.devready.ai.nlp.PiiSanitizer;
import com.devready.ai.service.AiService;
import com.devready.ai.service.AiTask;
import com.devready.auth.entity.User;
import com.devready.auth.repository.UserRepository;
import com.devready.candidate.dto.request.GenerateRoadmapRequest;
import com.devready.candidate.dto.request.SetCareerGoalRequest;
import com.devready.candidate.dto.request.UpdateProfileRequest;
import com.devready.candidate.dto.response.CandidateProfileResponse;
import com.devready.candidate.dto.response.CandidateReadinessResponse;
import com.devready.candidate.dto.response.CandidateRoadmapResponse;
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
    private final AiService aiService;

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

    @Override
    @Transactional(readOnly = true)
    public CandidateRoadmapResponse generateRoadmap(UUID candidateId, GenerateRoadmapRequest request) {
        if (!aiService.isAvailable()) {
            throw new BusinessException(ErrorCode.AI_SERVICE_UNAVAILABLE);
        }

        List<Object[]> cvRows = candidateReadinessRepository.findCvFileNameAndRawText(request.getCvId(), candidateId);
        if (cvRows == null || cvRows.isEmpty()) {
            throw new BusinessException(ErrorCode.CV_NOT_FOUND);
        }

        Object[] cvRow = cvRows.get(0);
        String cvFileName = cvRow[0] != null ? String.valueOf(cvRow[0]) : "CV.pdf";
        String rawCvText = cvRow[1] != null ? String.valueOf(cvRow[1]) : "";
        String sanitizedCv = PiiSanitizer.sanitize(rawCvText);
        if (sanitizedCv.length() > 4500) {
            sanitizedCv = sanitizedCv.substring(0, 4500);
        }

        String jdText = request.getJobDescription() != null ? request.getJobDescription().trim() : "";
        if (jdText.length() > 3500) {
            jdText = jdText.substring(0, 3500);
        }

        List<Object[]> flashcardRows = candidateReadinessRepository.findAvailableFlashcardSets();
        List<Object[]> quizRows = candidateReadinessRepository.findAvailableQuizzes();

        StringBuilder resourceCatalog = new StringBuilder();
        resourceCatalog.append("DANH SÁCH FLASHCARD CÓ SẴN TRONG HỆ THỐNG:\n");
        for (Object[] row : flashcardRows) {
            resourceCatalog.append("- id=").append(row[0])
                    .append(" | title=").append(row[1])
                    .append(" | topic=").append(row[2])
                    .append(" | position=").append(row[3])
                    .append(" | actionPath=/flashcards/").append(row[0]).append("\n");
        }
        resourceCatalog.append("\nDANH SÁCH QUIZ CÓ SẴN TRONG HỆ THỐNG:\n");
        for (Object[] row : quizRows) {
            resourceCatalog.append("- id=").append(row[0])
                    .append(" | title=").append(row[1])
                    .append(" | topic=").append(row[2])
                    .append(" | position=").append(row[3])
                    .append(" | actionPath=/quizzes/").append(row[0]).append("\n");
        }
        resourceCatalog.append("\nCÔNG CỤ KHÁC TRONG HỆ THỐNG:\n");
        resourceCatalog.append("- Luyện nhanh phỏng vấn 3 phút: type=QUICK_DRILL | actionPath=/interview?mode=quick\n");
        resourceCatalog.append("- Chỉnh sửa CV bằng AI Studio: type=CV_EDITOR | actionPath=/resume/editor/").append(request.getCvId()).append("\n");

        String systemPrompt = """
                Bạn là Devie — cố vấn nghề nghiệp & kỹ thuật cấp cao cho ứng viên IT (Intern/Fresher).
                Nhiệm vụ: Đối chiếu CV (đã ẩn danh PII) với Bản mô tả công việc (JD) bắt buộc để xây dựng LỘ TRÌNH HỌC TẬP & CHUẨN BỊ PHỎNG VẤN CÁ NHÂN HÓA.

                QUY ĐỊNH BẮT BUỘC VỀ ĐẦU RA JSON:
                Chỉ trả về 1 object JSON thuần (không markdown, không giải thích ngoài JSON) với ĐÚNG tên các field sau:
                {
                  "estimatedWeeks": 4,
                  "currentAlignmentScore": 65,
                  "summary": "Nhận xét tổng quan 2-3 câu về mức độ phù hợp hiện tại giữa CV và JD, điểm mạnh và lỗ hổng chính.",
                  "matchedSkills": ["React", "TypeScript"],
                  "missingSkills": ["Electron", "Testing", "CI/CD"],
                  "phases": [
                    {
                      "stepOrder": 1,
                      "phaseTitle": "Tên giai đoạn",
                      "durationLabel": "Tuần 1 - 2",
                      "priority": "HIGH",
                      "goal": "Mục tiêu cụ thể của giai đoạn này",
                      "focusSkills": ["Kỹ năng trọng tâm 1", "Kỹ năng trọng tâm 2"],
                      "actionItems": [
                        "Hành động thực tế 1 (nêu rõ bài tập / dự án nhỏ / nội dung cần bổ sung vào CV)",
                        "Hành động thực tế 2"
                      ],
                      "resources": [
                        {
                          "type": "FLASHCARD",
                          "title": "Tên bộ thẻ hoặc bài luyện",
                          "actionPath": "/flashcards/1"
                        }
                      ]
                    }
                  ]
                }

                Nguyên tắc nội dung:
                1. Ngôn ngữ: Tiếng Việt tự nhiên, súc tích, thực tế (giữ nguyên tên công nghệ tiếng Anh).
                2. "matchedSkills" và "missingSkills" phải liệt kê các kỹ năng cụ thể rút ra từ đối chiếu CV và JD.
                3. "phases" phải có từ 3 đến 4 giai đoạn theo thứ tự ưu tiên HIGH -> MEDIUM -> LOW.
                4. Mỗi phase phải có ít nhất 2 "actionItems" cụ thể và 1-3 "resources" lấy đúng "actionPath" từ danh sách tài nguyên hệ thống được cung cấp; "type" chỉ thuộc [FLASHCARD, QUIZ, QUICK_DRILL, CV_EDITOR].
                5. "currentAlignmentScore" (0-100) và "estimatedWeeks" (số nguyên >= 1) phải phản ánh trung thực độ khớp CV - JD.
                """;

        String userPrompt = String.format("""
                THÔNG TIN MỤC TIÊU:
                - Vị trí mục tiêu: %s
                - Cấp bậc mong muốn: %s
                - Tên file CV: %s

                BẢN MÔ TẢ CÔNG VIỆC (JD):
                %s

                NỘI DUNG CV (ĐÃ ẨN DANH PII):
                %s

                %s
                """,
                request.getTargetPosition(),
                request.getTargetLevel(),
                cvFileName,
                jdText,
                sanitizedCv.isBlank() ? "(CV chưa có text bóc tách chi tiết)" : sanitizedCv,
                resourceCatalog);

        CandidateRoadmapResponse response;
        try {
            response = aiService.generateStructured(AiTask.DEFAULT, systemPrompt, userPrompt, CandidateRoadmapResponse.class);
        } catch (Exception e) {
            log.error("Lỗi sinh lộ trình AI cho candidate {} và CV {}", candidateId, request.getCvId(), e);
            throw new BusinessException(ErrorCode.AI_SERVICE_UNAVAILABLE);
        }

        if (response == null
                || response.getSummary() == null || response.getSummary().isBlank()
                || response.getPhases() == null || response.getPhases().isEmpty()
                || response.getCurrentAlignmentScore() == null
                || response.getEstimatedWeeks() == null || response.getEstimatedWeeks() < 1) {
            log.warn("AI trả về dữ liệu lộ trình không đầy đủ cho candidate {} và CV {}: {}", candidateId, request.getCvId(), response);
            throw new BusinessException(ErrorCode.AI_SERVICE_UNAVAILABLE);
        }

        response.setCvId(request.getCvId());
        response.setCvFileName(cvFileName);
        response.setTargetPosition(request.getTargetPosition());
        response.setTargetLevel(request.getTargetLevel());
        response.setCurrentAlignmentScore(Math.max(0, Math.min(100, response.getCurrentAlignmentScore())));
        if (response.getMatchedSkills() == null) {
            response.setMatchedSkills(new ArrayList<>());
        }
        if (response.getMissingSkills() == null) {
            response.setMissingSkills(new ArrayList<>());
        }
        int order = 1;
        for (CandidateRoadmapResponse.RoadmapPhase phase : response.getPhases()) {
            if (phase.getStepOrder() == null) {
                phase.setStepOrder(order);
            }
            order++;
            if (phase.getFocusSkills() == null) {
                phase.setFocusSkills(new ArrayList<>());
            }
            if (phase.getActionItems() == null) {
                phase.setActionItems(new ArrayList<>());
            }
            if (phase.getResources() == null) {
                phase.setResources(new ArrayList<>());
            } else {
                for (CandidateRoadmapResponse.RecommendedResource res : phase.getResources()) {
                    if (res.getActionPath() == null || !res.getActionPath().startsWith("/")) {
                        String type = res.getType() != null ? res.getType().toUpperCase() : "";
                        switch (type) {
                            case "FLASHCARD" -> res.setActionPath("/flashcards");
                            case "QUIZ" -> res.setActionPath("/quizzes");
                            case "CV_EDITOR" -> res.setActionPath("/resume/editor/" + request.getCvId());
                            default -> res.setActionPath("/interview?mode=quick");
                        }
                    }
                }
            }
        }

        return response;
    }
}
