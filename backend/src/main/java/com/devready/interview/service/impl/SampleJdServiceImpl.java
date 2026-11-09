package com.devready.interview.service.impl;

import com.devready.interview.dto.response.SampleJdResponse;
import com.devready.interview.entity.SampleJd;
import com.devready.interview.repository.SampleJdRepository;
import com.devready.interview.service.SampleJdService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SampleJdServiceImpl implements SampleJdService {

    private final SampleJdRepository sampleJdRepository;

    @Override
    @Transactional(readOnly = true)
    public List<SampleJdResponse> getActiveSampleJds(String position, String level) {
        List<SampleJd> activeList = sampleJdRepository.findByIsActiveTrueOrderByCreatedAtAsc();

        return activeList.stream()
                .filter(jd -> {
                    if (position != null && !position.isBlank() && !"ALL".equalsIgnoreCase(position)) {
                        if (!position.trim().equalsIgnoreCase(jd.getPosition())) {
                            return false;
                        }
                    }
                    if (level != null && !level.isBlank() && !"ALL".equalsIgnoreCase(level)) {
                        String jdLevel = jd.getLevel() != null ? jd.getLevel().trim() : "ALL";
                        if (!"ALL".equalsIgnoreCase(jdLevel) && !level.trim().equalsIgnoreCase(jdLevel)) {
                            return false;
                        }
                    }
                    return true;
                })
                .map(this::toResponse)
                .toList();
    }

    private SampleJdResponse toResponse(SampleJd jd) {
        return SampleJdResponse.builder()
                .id(jd.getId())
                .title(jd.getTitle())
                .position(jd.getPosition())
                .level(jd.getLevel())
                .coreSkills(parseSkills(jd.getCoreSkills()))
                .bonusSkills(parseSkills(jd.getBonusSkills()))
                .content(jd.getContent())
                .updatedAt(jd.getUpdatedAt())
                .build();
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
}

