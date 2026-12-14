package com.devready.admin.service.impl;

import com.devready.admin.cache.AdminRedisCacheHelper;
import com.devready.admin.dto.request.AdminSampleJdRequest;
import com.devready.admin.dto.response.AdminSampleJdResponse;
import com.devready.admin.service.AdminSampleJdService;
import com.devready.ai.embedding.SemanticEmbeddingService;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.interview.entity.SampleJd;
import com.devready.interview.repository.SampleJdRepository;
import com.devready.ai.embedding.VectorEmbeddingRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminSampleJdServiceImpl implements AdminSampleJdService {

    private final SampleJdRepository sampleJdRepository;
    private final AdminRedisCacheHelper cacheHelper;
    private final SemanticEmbeddingService embeddingService;
    private final VectorEmbeddingRepository vectorRepository;

    private static final String SAMPLE_JDS_CACHE_KEY = "admin:sample-jds:all";

    private void syncSampleJdEmbedding(SampleJd jd) {
        if (jd == null || jd.getId() == null || embeddingService == null || !embeddingService.isAvailable()
                || vectorRepository == null || !vectorRepository.isPgVectorAvailable()) {
            return;
        }
        String text = embeddingService.buildSampleJdEmbeddingText(
                jd.getTitle(), jd.getPosition(), jd.getCoreSkills(), jd.getContent());
        String literal = embeddingService.toPgVectorLiteral(embeddingService.embed(text));
        if (literal != null) {
            vectorRepository.updateSampleJdEmbedding(jd.getId(), literal);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<AdminSampleJdResponse> getAllSampleJds(String search, String position, String level, Boolean isActive) {
        List<AdminSampleJdResponse> all = cacheHelper != null
                ? cacheHelper.getOrCompute(
                        SAMPLE_JDS_CACHE_KEY,
                        Duration.ofMinutes(15),
                        new TypeReference<List<AdminSampleJdResponse>>() {},
                        () -> sampleJdRepository.findAllByOrderByUpdatedAtDesc().stream()
                                .map(this::toResponse)
                                .toList()
                )
                : sampleJdRepository.findAllByOrderByUpdatedAtDesc().stream()
                        .map(this::toResponse)
                        .toList();
        String q = (search != null && !search.isBlank()) ? search.trim().toLowerCase() : null;

        return all.stream()
                .filter(jd -> {
                    if (q != null) {
                        boolean matchTitle = jd.getTitle() != null && jd.getTitle().toLowerCase().contains(q);
                        boolean matchSkills = jd.getCoreSkills() != null && jd.getCoreSkills().stream().anyMatch(s -> s.toLowerCase().contains(q));
                        boolean matchContent = jd.getContent() != null && jd.getContent().toLowerCase().contains(q);
                        if (!matchTitle && !matchSkills && !matchContent) {
                            return false;
                        }
                    }
                    if (position != null && !position.isBlank() && !"ALL".equalsIgnoreCase(position)) {
                        if (!position.trim().equalsIgnoreCase(jd.getPosition())) {
                            return false;
                        }
                    }
                    if (level != null && !level.isBlank() && !"ALL".equalsIgnoreCase(level)) {
                        if (!level.trim().equalsIgnoreCase(jd.getLevel())) {
                            return false;
                        }
                    }
                    if (isActive != null && !isActive.equals(jd.getIsActive())) {
                        return false;
                    }
                    return true;
                })
                .toList();
    }

    @Override
    @Transactional
    public AdminSampleJdResponse createSampleJd(AdminSampleJdRequest request) {
        SampleJd entity = SampleJd.builder()
                .title(request.getTitle().trim())
                .position(request.getPosition().trim().toUpperCase())
                .level(normalizeLevel(request.getLevel()))
                .coreSkills(joinSkills(request.getCoreSkills()))
                .bonusSkills(joinSkills(request.getBonusSkills()))
                .content(request.getContent().trim())
                .isActive(request.getIsActive() != null ? request.getIsActive() : true)
                .build();

        SampleJd saved = sampleJdRepository.save(entity);
        syncSampleJdEmbedding(saved);
        if (cacheHelper != null) cacheHelper.evict(SAMPLE_JDS_CACHE_KEY);
        return toResponse(saved);
    }

    @Override
    @Transactional
    public AdminSampleJdResponse updateSampleJd(UUID id, AdminSampleJdRequest request) {
        SampleJd entity = sampleJdRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy JD mẫu với ID: " + id));

        entity.setTitle(request.getTitle().trim());
        entity.setPosition(request.getPosition().trim().toUpperCase());
        entity.setLevel(normalizeLevel(request.getLevel()));
        entity.setCoreSkills(joinSkills(request.getCoreSkills()));
        entity.setBonusSkills(joinSkills(request.getBonusSkills()));
        entity.setContent(request.getContent().trim());
        if (request.getIsActive() != null) {
            entity.setIsActive(request.getIsActive());
        }

        SampleJd saved = sampleJdRepository.save(entity);
        syncSampleJdEmbedding(saved);
        if (cacheHelper != null) cacheHelper.evict(SAMPLE_JDS_CACHE_KEY);
        return toResponse(saved);
    }

    @Override
    @Transactional
    public AdminSampleJdResponse toggleActive(UUID id) {
        SampleJd entity = sampleJdRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy JD mẫu với ID: " + id));

        entity.setIsActive(!Boolean.TRUE.equals(entity.getIsActive()));
        SampleJd saved = sampleJdRepository.save(entity);
        syncSampleJdEmbedding(saved);
        if (cacheHelper != null) cacheHelper.evict(SAMPLE_JDS_CACHE_KEY);
        return toResponse(saved);
    }

    @Override
    @Transactional
    public void deleteSampleJd(UUID id) {
        if (!sampleJdRepository.existsById(id)) {
            throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy JD mẫu với ID: " + id);
        }
        sampleJdRepository.deleteById(id);
        if (cacheHelper != null) cacheHelper.evict(SAMPLE_JDS_CACHE_KEY);
    }

    private String normalizeLevel(String level) {
        if (level == null || level.isBlank()) {
            return "ALL";
        }
        return level.trim().toUpperCase();
    }

    private String joinSkills(List<String> skills) {
        if (skills == null || skills.isEmpty()) {
            return "";
        }
        return skills.stream()
                .filter(s -> s != null && !s.isBlank())
                .map(String::trim)
                .collect(Collectors.joining(", "));
    }

    private List<String> parseSkills(String raw) {
        if (raw == null || raw.isBlank()) {
            return Collections.emptyList();
        }
        return Arrays.stream(raw.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }

    private AdminSampleJdResponse toResponse(SampleJd jd) {
        return AdminSampleJdResponse.builder()
                .id(jd.getId())
                .title(jd.getTitle())
                .position(jd.getPosition())
                .level(jd.getLevel())
                .coreSkills(parseSkills(jd.getCoreSkills()))
                .bonusSkills(parseSkills(jd.getBonusSkills()))
                .content(jd.getContent())
                .isActive(jd.getIsActive())
                .createdAt(jd.getCreatedAt())
                .updatedAt(jd.getUpdatedAt())
                .build();
    }
}

