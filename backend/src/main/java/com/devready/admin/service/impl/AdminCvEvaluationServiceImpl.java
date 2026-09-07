package com.devready.admin.service.impl;

import com.devready.admin.dto.response.AdminCvEvaluationDetailResponse;
import com.devready.admin.dto.response.AdminCvEvaluationResponse;
import com.devready.admin.service.AdminCvEvaluationService;
import com.devready.auth.entity.User;
import com.devready.auth.repository.UserRepository;
import com.devready.candidate.entity.Candidate;
import com.devready.candidate.repository.CandidateRepository;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.resume.entity.Cv;
import com.devready.resume.entity.CvAnalysis;
import com.devready.resume.repository.CvAnalysisRepository;
import com.devready.resume.repository.CvRepository;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminCvEvaluationServiceImpl implements AdminCvEvaluationService {

    private final CvAnalysisRepository cvAnalysisRepository;
    private final CvRepository cvRepository;
    private final UserRepository userRepository;
    private final CandidateRepository candidateRepository;

    @Override
    @Transactional(readOnly = true)
    public Page<AdminCvEvaluationResponse> getCvEvaluations(String search, String position, String level, Pageable pageable) {
        Specification<CvAnalysis> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (position != null && !position.isBlank() && !"ALL".equalsIgnoreCase(position)) {
                predicates.add(cb.equal(cb.lower(root.get("targetPosition")), position.toLowerCase().trim()));
            }

            if (level != null && !level.isBlank() && !"ALL".equalsIgnoreCase(level)) {
                predicates.add(cb.equal(cb.lower(root.get("targetLevel")), level.toLowerCase().trim()));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<CvAnalysis> analysisPage = cvAnalysisRepository.findAll(spec, pageable);

        Map<UUID, User> userCache = new HashMap<>();

        List<AdminCvEvaluationResponse> responses = analysisPage.getContent().stream()
                .map(a -> {
                    Cv cv = a.getCv();
                    UUID candidateId = cv != null ? cv.getCandidateId() : null;

                    User candidate = candidateId != null
                            ? userCache.computeIfAbsent(candidateId, id -> userRepository.findById(id).orElse(null))
                            : null;

                    String candidateName = candidate != null ? candidate.getFullName() : "Ứng viên";
                    String candidateEmail = candidate != null ? candidate.getEmail() : "";
                    String fileName = cv != null ? cv.getFileName() : "CV.pdf";
                    String fileUrl = cv != null ? cv.getFileUrl() : "";
                    String fileType = cv != null ? cv.getFileType() : "application/pdf";
                    Long fileSize = cv != null ? cv.getFileSize() : 0L;

                    return AdminCvEvaluationResponse.builder()
                            .id(a.getId())
                            .cvId(cv != null ? cv.getId() : null)
                            .candidateId(candidateId)
                            .candidateName(candidateName)
                            .candidateEmail(candidateEmail)
                            .fileName(fileName)
                            .fileUrl(fileUrl)
                            .fileType(fileType)
                            .fileSize(fileSize)
                            .score(a.getScore())
                            .formatScore(a.getFormatScore())
                            .skillsScore(a.getSkillsScore())
                            .experienceScore(a.getExperienceScore())
                            .impactScore(a.getImpactScore())
                            .cosineScore(a.getCosineScore())
                            .techMatchPercentage(a.getTechMatchPercentage())
                            .targetPosition(a.getTargetPosition())
                            .targetLevel(a.getTargetLevel())
                            .targetTechStack(a.getTargetTechStack())
                            .matchedSkills(a.getMatchedSkills())
                            .missingSkills(a.getMissingSkills())
                            .matchLevel(a.getMatchLevel())
                            .suggestedJob(a.getSuggestedJob())
                            .strengths(a.getStrengths())
                            .weaknesses(a.getWeaknesses())
                            .suggestions(a.getSuggestions())
                            .analyzedAt(a.getAnalyzedAt())
                            .build();
                })
                .filter(res -> {
                    if (search == null || search.isBlank()) return true;
                    String q = search.toLowerCase().trim();
                    return (res.getCandidateName() != null && res.getCandidateName().toLowerCase().contains(q))
                            || (res.getCandidateEmail() != null && res.getCandidateEmail().toLowerCase().contains(q))
                            || (res.getFileName() != null && res.getFileName().toLowerCase().contains(q))
                            || (res.getTargetPosition() != null && res.getTargetPosition().toLowerCase().contains(q));
                })
                .collect(Collectors.toList());

        return new PageImpl<>(responses, pageable, analysisPage.getTotalElements());
    }

    @Override
    @Transactional(readOnly = true)
    public AdminCvEvaluationDetailResponse getCvEvaluationDetail(UUID id) {
        CvAnalysis a = cvAnalysisRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy kết quả phân tích CV"));

        Cv cv = a.getCv();
        UUID candidateId = cv != null ? cv.getCandidateId() : null;
        User user = candidateId != null ? userRepository.findById(candidateId).orElse(null) : null;
        Candidate candidate = candidateId != null ? candidateRepository.findById(candidateId).orElse(null) : null;

        List<String> matchedSkills = parseSkillsList(a.getMatchedSkills());
        List<String> missingSkills = parseSkillsList(a.getMissingSkills());

        return AdminCvEvaluationDetailResponse.builder()
                .id(a.getId())
                .cvId(cv != null ? cv.getId() : null)
                .candidateId(candidateId)
                .candidateName(user != null ? user.getFullName() : "Ứng viên")
                .candidateEmail(user != null ? user.getEmail() : "")
                .candidatePhone(candidate != null && candidate.getPhone() != null ? candidate.getPhone() : "")
                .candidateAvatar(candidate != null && candidate.getAvatar() != null ? candidate.getAvatar() : "")
                .fileName(cv != null ? cv.getFileName() : "CV.pdf")
                .fileUrl(cv != null ? cv.getFileUrl() : "")
                .fileType(cv != null ? cv.getFileType() : "application/pdf")
                .fileSize(cv != null ? cv.getFileSize() : 0L)
                .score(a.getScore())
                .formatScore(a.getFormatScore())
                .skillsScore(a.getSkillsScore())
                .experienceScore(a.getExperienceScore())
                .impactScore(a.getImpactScore())
                .cosineScore(a.getCosineScore())
                .techMatchPercentage(a.getTechMatchPercentage())
                .targetPosition(a.getTargetPosition())
                .targetLevel(a.getTargetLevel())
                .targetTechStack(a.getTargetTechStack())
                .matchedSkillsList(matchedSkills)
                .missingSkillsList(missingSkills)
                .matchLevel(a.getMatchLevel())
                .suggestedJob(a.getSuggestedJob())
                .strengths(a.getStrengths())
                .weaknesses(a.getWeaknesses())
                .suggestions(a.getSuggestions())
                .bulletPointRewrites(a.getBulletPointRewrites())
                .suggestedQuestions(a.getSuggestedQuestions())
                .analyzedAt(a.getAnalyzedAt())
                .build();
    }

    @Override
    @Transactional
    public void deleteCvEvaluation(UUID id) {
        CvAnalysis a = cvAnalysisRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy kết quả phân tích CV để xóa"));
        cvAnalysisRepository.delete(a);
    }

    private List<String> parseSkillsList(String skillsRaw) {
        if (skillsRaw == null || skillsRaw.isBlank()) return Collections.emptyList();
        return Arrays.stream(skillsRaw.split("[,;\\n]"))
                .map(String::trim)
                .filter(s -> !s.isBlank())
                .collect(Collectors.toList());
    }
}
