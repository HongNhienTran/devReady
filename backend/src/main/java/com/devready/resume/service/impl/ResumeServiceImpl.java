package com.devready.resume.service.impl;

import com.devready.ai.cv.CvValidityValidator;
import com.devready.candidate.entity.Candidate;
import com.devready.candidate.repository.CandidateRepository;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.ai.service.AiService;
import com.devready.resume.dto.request.EvaluateCvRequest;
import com.devready.resume.dto.request.OptimizeBulletRequest;
import com.devready.resume.dto.request.ReEvaluateCvRequest;
import com.devready.resume.dto.response.*;
import com.devready.resume.entity.Cv;
import com.devready.resume.entity.CvAnalysis;
import com.devready.resume.entity.CvData;
import com.devready.resume.repository.CvAnalysisRepository;
import com.devready.resume.repository.CvDataRepository;
import com.devready.resume.repository.CvRepository;
import com.devready.ai.cv.AtsEvaluationService;
import com.devready.ai.cv.CvStructuredParser;
import com.devready.ai.cv.dto.AtsEvaluationResultDto;
import com.devready.ai.cv.dto.CvStructuredContentDto;
import com.devready.resume.service.CvExtractionService;
import com.devready.resume.service.FileStorageService;
import com.devready.resume.service.ResumeService;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class ResumeServiceImpl implements ResumeService {

    private final CandidateRepository candidateRepository;
    private final CvRepository cvRepository;
    private final CvDataRepository cvDataRepository;
    private final CvAnalysisRepository cvAnalysisRepository;
    private final CvExtractionService cvExtractionService;
    private final FileStorageService fileStorageService;
    private final AtsEvaluationService atsEvaluationService;
    private final CvStructuredParser cvStructuredParser;
    private final AiService aiService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    @Transactional
    public CvResponse uploadResume(UUID candidateId, MultipartFile file) {
        log.info(">>> [ResumeService] Bắt đầu xử lý tải lên CV cho ứng viên: {}", candidateId);

        // 0. Đảm bảo bản ghi Candidate tồn tại trong database
        if (!candidateRepository.existsById(candidateId)) {
            candidateRepository.save(Candidate.builder().id(candidateId).build());
        }

        // 1. Bóc tách text bằng Apache Tika
        String extractedText = cvExtractionService.extractText(file);

        // 1.5. Cổng kiểm định tính hợp lệ của CV (CV Validity Gatekeeper)
        CvValidityValidator.ValidationResult validity = CvValidityValidator.validate(extractedText);
        if (!validity.isValid()) {
            log.warn(">>> [ResumeService] Tệp tải lên không đạt tiêu chuẩn CV (isScannedOrImage={}): {}",
                    validity.isScannedOrImage(), validity.getMessage());
            ErrorCode errorCode = validity.isScannedOrImage()
                    ? ErrorCode.RESUME_SCANNED_OR_IMAGE_ONLY
                    : ErrorCode.INVALID_RESUME_CONTENT;
            throw new BusinessException(errorCode, validity.getMessage());
        }

        // 2. Lưu file lên MinIO Object Storage
        String objectKey = fileStorageService.uploadResumeFile(candidateId, file);
        String presignedUrl = fileStorageService.getPresignedUrl(objectKey);

        // 3. Kiểm tra xem có CV nào trước đó chưa, nếu chưa có thì đặt làm mặc định
        boolean isFirstCv = cvRepository.findByCandidateIdOrderByUploadedAtDesc(candidateId).isEmpty();

        String rawContentType = file.getContentType() != null ? file.getContentType() : "application/pdf";
        String safeFileType = rawContentType.length() > 150 ? rawContentType.substring(0, 150) : rawContentType;

        // 4. Lưu bản ghi CV
        Cv cv = Cv.builder()
                .candidateId(candidateId)
                .fileName(file.getOriginalFilename() != null ? file.getOriginalFilename() : "CV.pdf")
                .fileUrl(presignedUrl)
                .fileType(safeFileType)
                .fileSize(file.getSize())
                .isDefault(isFirstCv)
                .build();

        Cv savedCv = cvRepository.save(cv);

        // 5. Lưu bản ghi CV Data
        CvData cvData = CvData.builder()
                .cv(savedCv)
                .extractedText(extractedText)
                .skills(extractedText.length() > 500 ? extractedText.substring(0, 500) : extractedText)
                .experience("")
                .build();

        cvDataRepository.save(cvData);
        log.info(">>> [ResumeService] Đã lưu thành công CV với ID: {}", savedCv.getId());

        return mapToCvResponse(savedCv, null);
    }

    @Override
    @Transactional
    public CvAnalysisResponse evaluateResume(UUID candidateId, UUID cvId, EvaluateCvRequest request) {
        log.info(">>> [ResumeService] Yêu cầu đánh giá ATS cho CV ID: {}, Vị trí: {}", cvId, request.getTargetPosition());

        Cv cv = cvRepository.findByIdAndCandidateId(cvId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.CV_NOT_FOUND, "Không tìm thấy CV với ID: " + cvId));

        CvData cvData = cvDataRepository.findByCvId(cvId)
                .orElseThrow(() -> new BusinessException(ErrorCode.CV_NOT_FOUND, "Chưa có dữ liệu bóc tách cho CV: " + cvId));

        // Gọi Spring AI ATS Service
        AtsEvaluationResultDto result = atsEvaluationService.evaluateResume(
                cvData.getExtractedText(),
                request.getTargetPosition(),
                request.getTargetLevel(),
                request.getTargetTechStack(),
                request.getJobDescriptionText()
        );

        // Chuyển danh sách thành JSON String để lưu DB
        String strengthsJson = toJson(result.getStrengths());
        String weaknessesJson = toJson(result.getWeaknesses());
        String suggestionsJson = toJson(result.getSuggestions());
        String matchedSkillsJson = toJson(result.getMatchedSkills());
        String missingSkillsJson = toJson(result.getMissingSkills());
        String matchedSoftSkillsJson = toJson(result.getMatchedSoftSkills());
        String missingSoftSkillsJson = toJson(result.getMissingSoftSkills());
        String bulletPointRewritesJson = toJson(result.getBulletPointRewrites());
        String suggestedQuestionsJson = toJson(result.getSuggestedQuestions());

        CvAnalysis analysis = CvAnalysis.builder()
                .cv(cv)
                .score(result.getOverallScore())
                .formatScore(result.getFormatScore())
                .skillsScore(result.getSkillsScore())
                .experienceScore(result.getExperienceScore())
                .impactScore(result.getImpactScore())
                .targetPosition(request.getTargetPosition())
                .targetLevel(request.getTargetLevel())
                .targetTechStack(request.getTargetTechStack())
                .jobDescription(request.getJobDescriptionText())
                .matchedSkills(matchedSkillsJson)
                .missingSkills(missingSkillsJson)
                .matchedSoftSkills(matchedSoftSkillsJson)
                .missingSoftSkills(missingSoftSkillsJson)
                .suggestedJob(result.getSuggestedJob())
                .cosineScore(result.getCosineScore())
                .techMatchPercentage(result.getTechMatchPercentage())
                .matchLevel(result.getMatchLevel())
                .strengths(strengthsJson)
                .weaknesses(weaknessesJson)
                .suggestions(suggestionsJson)
                .bulletPointRewrites(bulletPointRewritesJson)
                .suggestedQuestions(suggestedQuestionsJson)
                .build();

        CvAnalysis savedAnalysis = cvAnalysisRepository.save(analysis);

        return CvAnalysisResponse.builder()
                .id(savedAnalysis.getId())
                .cvId(cvId)
                .overallScore(result.getOverallScore())
                .formatScore(result.getFormatScore())
                .skillsScore(result.getSkillsScore())
                .experienceScore(result.getExperienceScore())
                .impactScore(result.getImpactScore())
                .matchLevel(result.getMatchLevel())
                .suggestedJob(result.getSuggestedJob())
                .cosineScore(result.getCosineScore())
                .techMatchPercentage(result.getTechMatchPercentage())
                .hasJd(result.getHasJd())
                .targetPosition(request.getTargetPosition())
                .targetLevel(request.getTargetLevel())
                .targetTechStack(request.getTargetTechStack())
                .jobDescription(request.getJobDescriptionText())
                .matchedSkills(result.getMatchedSkills())
                .missingSkills(result.getMissingSkills())
                .matchedSoftSkills(result.getMatchedSoftSkills())
                .missingSoftSkills(result.getMissingSoftSkills())
                .strengths(result.getStrengths())
                .weaknesses(result.getWeaknesses())
                .suggestions(result.getSuggestions())
                .bulletPointRewrites(result.getBulletPointRewrites())
                .suggestedQuestions(result.getSuggestedQuestions())
                .analyzedAt(savedAnalysis.getAnalyzedAt())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<CvResponse> getCandidateResumes(UUID candidateId) {
        List<Cv> cvs = cvRepository.findByCandidateIdOrderByUploadedAtDesc(candidateId);
        return cvs.stream().map(cv -> {
            Float latestScore = cvAnalysisRepository.findFirstByCvIdOrderByAnalyzedAtDesc(cv.getId())
                    .map(CvAnalysis::getScore)
                    .orElse(null);
            return mapToCvResponse(cv, latestScore);
        }).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public CvDataResponse getCvData(UUID candidateId, UUID cvId) {
        cvRepository.findByIdAndCandidateId(cvId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.CV_NOT_FOUND, "Không tìm thấy CV với ID: " + cvId));

        CvData cvData = cvDataRepository.findByCvId(cvId)
                .orElseThrow(() -> new BusinessException(ErrorCode.CV_NOT_FOUND, "Không tìm thấy dữ liệu bóc tách của CV: " + cvId));

        return CvDataResponse.builder()
                .id(cvData.getId())
                .cvId(cvId)
                .extractedText(cvData.getExtractedText())
                .skills(cvData.getSkills())
                .experience(cvData.getExperience())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<CvAnalysisResponse> getCvAnalyses(UUID candidateId, UUID cvId) {
        cvRepository.findByIdAndCandidateId(cvId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.CV_NOT_FOUND, "Không tìm thấy CV với ID: " + cvId));

        return cvAnalysisRepository.findByCvIdOrderByAnalyzedAtDesc(cvId).stream()
                .map(this::mapToAnalysisResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<CvAnalysisResponse> getCandidateAnalysisHistory(UUID candidateId) {
        return cvAnalysisRepository.findByCandidateIdOrderByAnalyzedAtDesc(candidateId).stream()
                .map(this::mapToAnalysisResponse)
                .toList();
    }

    @Override
    @Transactional
    public CvResponse setDefaultCv(UUID candidateId, UUID cvId) {
        Cv cv = cvRepository.findByIdAndCandidateId(cvId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.CV_NOT_FOUND, "Không tìm thấy CV với ID: " + cvId));

        cvRepository.resetDefaultCvForCandidate(candidateId);
        cv.setIsDefault(true);
        Cv updated = cvRepository.save(cv);

        Float latestScore = cvAnalysisRepository.findFirstByCvIdOrderByAnalyzedAtDesc(cvId)
                .map(CvAnalysis::getScore)
                .orElse(null);

        return mapToCvResponse(updated, latestScore);
    }

    @Override
    @Transactional
    public void deleteCv(UUID candidateId, UUID cvId) {
        Cv cv = cvRepository.findByIdAndCandidateId(cvId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.CV_NOT_FOUND, "Không tìm thấy CV với ID: " + cvId));

        fileStorageService.deleteFile(cv.getFileUrl());
        cvRepository.delete(cv);
        log.info(">>> [ResumeService] Đã xóa thành công CV ID: {}", cvId);
    }

    @Override
    @Transactional
    public CvStructuredContentDto getStructuredCv(UUID candidateId, UUID cvId) {
        cvRepository.findByIdAndCandidateId(cvId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.CV_NOT_FOUND, "Không tìm thấy CV với ID: " + cvId));

        CvData cvData = cvDataRepository.findByCvId(cvId)
                .orElseThrow(() -> new BusinessException(ErrorCode.CV_NOT_FOUND, "Không tìm thấy dữ liệu CV: " + cvId));

        CvStructuredContentDto parsed = cvStructuredParser.parse(cvData.getExtractedText(), cvData.getStructuredContent());
        String json = cvStructuredParser.toJsonString(parsed);
        if (json != null && !json.equals(cvData.getStructuredContent())) {
            cvData.setStructuredContent(json);
            cvDataRepository.save(cvData);
            log.info(">>> [ResumeService] Đã cập nhật và lưu trữ structuredContent chuẩn xác cho CV ID: {}", cvId);
        }

        return parsed;
    }

    @Override
    @Transactional
    public CvStructuredContentDto updateStructuredCv(UUID candidateId, UUID cvId, CvStructuredContentDto structuredContent) {
        cvRepository.findByIdAndCandidateId(cvId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.CV_NOT_FOUND, "Không tìm thấy CV với ID: " + cvId));

        CvData cvData = cvDataRepository.findByCvId(cvId)
                .orElseThrow(() -> new BusinessException(ErrorCode.CV_NOT_FOUND, "Không tìm thấy dữ liệu CV: " + cvId));

        String json = cvStructuredParser.toJsonString(structuredContent);
        cvData.setStructuredContent(json);
        String formatted = cvStructuredParser.toFormattedText(structuredContent);
        if (!formatted.isBlank()) {
            cvData.setExtractedText(formatted);
        }
        cvDataRepository.save(cvData);

        log.info(">>> [ResumeService] Đã cập nhật thành công nội dung có cấu trúc cho CV ID: {}", cvId);
        return structuredContent;
    }

    @Override
    @Transactional
    public CvAnalysisResponse reEvaluateStructuredCv(UUID candidateId, UUID cvId, ReEvaluateCvRequest request) {
        Cv cv = cvRepository.findByIdAndCandidateId(cvId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.CV_NOT_FOUND, "Không tìm thấy CV với ID: " + cvId));

        CvData cvData = cvDataRepository.findByCvId(cvId)
                .orElseThrow(() -> new BusinessException(ErrorCode.CV_NOT_FOUND, "Không tìm thấy dữ liệu CV: " + cvId));

        if (request.getStructuredContent() != null) {
            String json = cvStructuredParser.toJsonString(request.getStructuredContent());
            cvData.setStructuredContent(json);
            String formatted = cvStructuredParser.toFormattedText(request.getStructuredContent());
            if (!formatted.isBlank()) {
                cvData.setExtractedText(formatted);
            }
            cvDataRepository.save(cvData);
        }

        String safeCvText = cvData.getExtractedText() != null ? cvData.getExtractedText() : "";
        String techStackStr = (request.getTechStack() != null && !request.getTechStack().isEmpty()) 
                ? String.join(", ", request.getTechStack()) 
                : "";

        AtsEvaluationResultDto atsResult = atsEvaluationService.evaluateResume(
                safeCvText,
                request.getPosition(),
                request.getLevel(),
                techStackStr,
                request.getJobDescription()
        );

        CvAnalysis analysis = CvAnalysis.builder()
                .cv(cv)
                .score(atsResult.getOverallScore())
                .formatScore(atsResult.getFormatScore())
                .skillsScore(atsResult.getSkillsScore())
                .experienceScore(atsResult.getExperienceScore())
                .impactScore(atsResult.getImpactScore())
                .matchLevel(atsResult.getMatchLevel())
                .suggestedJob(atsResult.getSuggestedJob())
                .cosineScore(atsResult.getCosineScore())
                .techMatchPercentage(atsResult.getTechMatchPercentage())
                .targetPosition(request.getPosition())
                .targetLevel(request.getLevel())
                .targetTechStack(techStackStr)
                .jobDescription(request.getJobDescription())
                .matchedSkills(toJson(atsResult.getMatchedSkills()))
                .missingSkills(toJson(atsResult.getMissingSkills()))
                .matchedSoftSkills(toJson(atsResult.getMatchedSoftSkills()))
                .missingSoftSkills(toJson(atsResult.getMissingSoftSkills()))
                .strengths(toJson(atsResult.getStrengths()))
                .weaknesses(toJson(atsResult.getWeaknesses()))
                .suggestions(toJson(atsResult.getSuggestions()))
                .bulletPointRewrites(toJson(atsResult.getBulletPointRewrites()))
                .suggestedQuestions(toJson(atsResult.getSuggestedQuestions()))
                .build();

        CvAnalysis saved = cvAnalysisRepository.save(analysis);
        log.info(">>> [ResumeService] Đã chấm điểm lại thành công cho CV ID: {} - Overall Score: {}", cvId, saved.getScore());

        return mapToAnalysisResponse(saved);
    }

    private CvResponse mapToCvResponse(Cv cv, Float latestScore) {
        return CvResponse.builder()
                .id(cv.getId())
                .candidateId(cv.getCandidateId())
                .fileName(cv.getFileName())
                .fileUrl(cv.getFileUrl())
                .fileType(cv.getFileType())
                .fileSize(cv.getFileSize())
                .isDefault(cv.getIsDefault())
                .uploadedAt(cv.getUploadedAt())
                .latestScore(latestScore)
                .build();
    }

    private CvAnalysisResponse mapToAnalysisResponse(CvAnalysis analysis) {
        return CvAnalysisResponse.builder()
                .id(analysis.getId())
                .cvId(analysis.getCv() != null ? analysis.getCv().getId() : null)
                .overallScore(analysis.getScore())
                .formatScore(analysis.getFormatScore())
                .skillsScore(analysis.getSkillsScore())
                .experienceScore(analysis.getExperienceScore())
                .impactScore(analysis.getImpactScore())
                .matchLevel(analysis.getMatchLevel() != null ? analysis.getMatchLevel() : (analysis.getScore() != null && analysis.getScore() >= 85f ? "HIGH" : analysis.getScore() != null && analysis.getScore() >= 70f ? "MEDIUM" : "LOW"))
                .suggestedJob(analysis.getSuggestedJob())
                .cosineScore(analysis.getCosineScore())
                .techMatchPercentage(analysis.getTechMatchPercentage())
                .hasJd(analysis.getSkillsScore() != null)
                .targetPosition(analysis.getTargetPosition())
                .targetLevel(analysis.getTargetLevel())
                .targetTechStack(analysis.getTargetTechStack())
                .jobDescription(analysis.getJobDescription())
                .matchedSkills(fromJson(analysis.getMatchedSkills()))
                .missingSkills(fromJson(analysis.getMissingSkills()))
                .matchedSoftSkills(fromJson(analysis.getMatchedSoftSkills()))
                .missingSoftSkills(fromJson(analysis.getMissingSoftSkills()))
                .strengths(fromJson(analysis.getStrengths()))
                .weaknesses(fromJson(analysis.getWeaknesses()))
                .suggestions(fromJson(analysis.getSuggestions()))
                .bulletPointRewrites(fromJson(analysis.getBulletPointRewrites()))
                .suggestedQuestions(fromJson(analysis.getSuggestedQuestions()))
                .analyzedAt(analysis.getAnalyzedAt())
                .build();
    }

    private String toJson(List<String> list) {
        if (list == null) return "[]";
        try {
            return objectMapper.writeValueAsString(list);
        } catch (Exception e) {
            return "[]";
        }
    }

    private List<String> fromJson(String json) {
        if (json == null || json.isBlank()) return new ArrayList<>();
        try {
            return objectMapper.readValue(json, new TypeReference<List<String>>() {});
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }

    @Override
    public OptimizeBulletResponse optimizeBullet(OptimizeBulletRequest request) {
        String raw = request.getBulletText().trim();
        if (aiService != null && aiService.isAvailable()) {
            try {
                String sys = "Bạn là chuyên gia tối ưu CV chuẩn ATS cho ứng viên IT. Hãy viết lại câu mô tả ngắn gọn, dùng động từ hành động mạnh và làm rõ kết quả/tác động kỹ thuật bằng tiếng Việt (giữ nguyên tên công nghệ tiếng Anh). Trả về JSON khớp schema: optimizedText, explanation.";
                String usr = "Vị trí mục tiêu: " + (request.getTargetPosition() != null ? request.getTargetPosition() : "Software Developer")
                        + "\nJD tham khảo: " + (request.getJobDescription() != null ? request.getJobDescription() : "Không có")
                        + "\nNội dung gốc: " + raw;
                OptimizeBulletResponse res = aiService.generateStructured(sys, usr, OptimizeBulletResponse.class);
                if (res != null && res.getOptimizedText() != null && !res.getOptimizedText().isBlank()) {
                    return res;
                }
            } catch (Exception e) {
                log.warn(">>> [ResumeService] AI optimizeBullet fallback: {}", e.getMessage());
            }
        }
        return OptimizeBulletResponse.builder()
                .optimizedText("Thiết kế và triển khai " + raw + ", tối ưu hiệu năng xử lý và đảm bảo chất lượng mã nguồn theo chuẩn dự án.")
                .explanation("Đã bổ sung động từ hành động mạnh và nhấn mạnh kết quả kỹ thuật.")
                .build();
    }
}
