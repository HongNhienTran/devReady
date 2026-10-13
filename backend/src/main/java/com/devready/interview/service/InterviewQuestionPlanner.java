package com.devready.interview.service;

import com.devready.common.enums.Position;
import com.devready.common.enums.InterviewModule;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.*;

@Slf4j
@Component
@RequiredArgsConstructor
public class InterviewQuestionPlanner {

    private final PositionCompetencyRegistry competencyRegistry;

    @Data
    @Builder
    public static class ModulePlan {
        private InterviewModule module;
        private int targetQuestionCount;
        private double estimatedDurationMinutes;
        private List<String> targetCompetencies;
    }

    @Data
    @Builder
    public static class InterviewPlan {
        private Position position;
        private String level;
        private int durationMinutes;
        private int totalTargetQuestions;
        private double totalEstimatedDurationMinutes;
        private Map<InterviewModule, ModulePlan> modulePlans;
        private Set<InterviewModule> enabledModules;
        private Set<InterviewModule> unassessedModules;
        private List<String> unassessedCompetencies;
    }

    /**
     * Xác định số lượng câu hỏi mục tiêu tổng thể và phân bổ chi tiết cho từng module
     */
    public InterviewPlan planInterview(
            String positionStr,
            String levelStr,
            Integer durationMinutesInput,
            Map<String, Boolean> moduleToggles
    ) {
        Position position = parsePosition(positionStr);
        String level = normalizeLevel(levelStr);
        int durationMinutes = normalizeDuration(durationMinutesInput);

        // 1. Xác định danh sách module được kích hoạt
        Set<InterviewModule> enabledModules = resolveEnabledModules(moduleToggles);

        // 2. Tính số lượng câu hỏi mục tiêu ban đầu theo thời lượng tham chiếu
        int baseTargetQuestions = calculateBaseTargetQuestions(durationMinutes);

        // 3. Phân bổ câu hỏi theo trọng số ưu tiên của từng module cho Position & Level
        Map<InterviewModule, Integer> questionAllocation = allocateQuestionsToModules(
                position, level, durationMinutes, baseTargetQuestions, enabledModules
        );

        // 4. Tính toán thời lượng thực tế và cắt giảm nếu vượt quá durationMinutes
        Map<InterviewModule, ModulePlan> finalModulePlans = new LinkedHashMap<>();
        double accumulatedMinutes = 0.0;
        int totalFinalQuestions = 0;
        Set<InterviewModule> unassessedModules = new LinkedHashSet<>(enabledModules);
        List<String> unassessedCompetencies = new ArrayList<>();

        // Sắp xếp module theo độ ưu tiên quan trọng
        List<InterviewModule> prioritizedModules = getPrioritizedModuleOrder(position, level, enabledModules);

        for (InterviewModule m : prioritizedModules) {
            int count = questionAllocation.getOrDefault(m, 0);
            if (count <= 0) {
                continue;
            }

            double singleDuration = m.getEstimatedDuration(level);
            int acceptedCount = 0;

            for (int i = 0; i < count; i++) {
                if (accumulatedMinutes + singleDuration <= durationMinutes) {
                    accumulatedMinutes += singleDuration;
                    acceptedCount++;
                } else {
                    break;
                }
            }

            if (acceptedCount > 0) {
                unassessedModules.remove(m);
                totalFinalQuestions += acceptedCount;
                List<String> comps = competencyRegistry.getCompetencies(position, level, m);
                finalModulePlans.put(m, ModulePlan.builder()
                        .module(m)
                        .targetQuestionCount(acceptedCount)
                        .estimatedDurationMinutes(acceptedCount * singleDuration)
                        .targetCompetencies(comps)
                        .build());

                // Nếu số câu ít hơn số competencies của module, ghi nhận các competency còn thiếu
                if (acceptedCount < comps.size()) {
                    for (int cIdx = acceptedCount; cIdx < comps.size(); cIdx++) {
                        unassessedCompetencies.add(m.name() + ": " + comps.get(cIdx));
                    }
                }
            } else {
                // Không đủ thời gian cho module này
                List<String> comps = competencyRegistry.getCompetencies(position, level, m);
                for (String c : comps) {
                    unassessedCompetencies.add(m.name() + ": " + c);
                }
            }
        }

        // Các module bị tắt hoặc không được phân bổ câu hỏi
        for (InterviewModule m : enabledModules) {
            if (!finalModulePlans.containsKey(m)) {
                unassessedModules.add(m);
            }
        }

        log.info(">>> [InterviewQuestionPlanner] Đã lập kế hoạch: Position={}, Level={}, Duration={}m, TargetQ={}, FinalQ={}, EstimatedDuration={}m, ActiveModules={}",
                position, level, durationMinutes, baseTargetQuestions, totalFinalQuestions, accumulatedMinutes, finalModulePlans.keySet());

        return InterviewPlan.builder()
                .position(position)
                .level(level)
                .durationMinutes(durationMinutes)
                .totalTargetQuestions(totalFinalQuestions)
                .totalEstimatedDurationMinutes(accumulatedMinutes)
                .modulePlans(finalModulePlans)
                .enabledModules(enabledModules)
                .unassessedModules(unassessedModules)
                .unassessedCompetencies(unassessedCompetencies)
                .build();
    }

    public int calculateBaseTargetQuestions(int durationMinutes) {
        if (durationMinutes <= 20) {
            // 15 - 20 phút: Tham khảo 4 - 6 câu
            return Math.max(4, Math.min(6, (int) Math.round(durationMinutes / 3.5)));
        } else if (durationMinutes <= 35) {
            // 30 phút: Tham khảo 6 - 8 câu
            return Math.max(6, Math.min(8, (int) Math.round(durationMinutes / 4.0)));
        } else if (durationMinutes <= 60) {
            // 45 - 60 phút: Tham khảo 8 - 12 câu
            return Math.max(8, Math.min(12, (int) Math.round(durationMinutes / 4.5)));
        } else {
            // > 60 phút
            return Math.min(16, (int) Math.round(durationMinutes / 5.0));
        }
    }

    private Map<InterviewModule, Integer> allocateQuestionsToModules(
            Position position,
            String level,
            int durationMinutes,
            int targetQuestions,
            Set<InterviewModule> enabledModules
    ) {
        Map<InterviewModule, Integer> allocation = new EnumMap<>(InterviewModule.class);
        if (enabledModules.isEmpty()) {
            return allocation;
        }

        // Tính trọng số ưu tiên cho từng module được kích hoạt
        Map<InterviewModule, Integer> weights = new EnumMap<>(InterviewModule.class);
        int totalWeight = 0;
        for (InterviewModule m : enabledModules) {
            int w = getModuleWeight(position, level, m);
            weights.put(m, w);
            totalWeight += w;
        }

        if (totalWeight == 0) {
            return allocation;
        }

        // Phân bổ câu hỏi theo tỷ lệ trọng số
        int allocatedCount = 0;
        for (InterviewModule m : enabledModules) {
            int count = (int) Math.floor((double) targetQuestions * weights.get(m) / totalWeight);
            if (count > 0) {
                allocation.put(m, count);
                allocatedCount += count;
            }
        }

        // Bổ sung số câu còn thiếu vào các module có trọng số cao nhất
        List<InterviewModule> sortedByWeight = new ArrayList<>(enabledModules);
        sortedByWeight.sort((a, b) -> Integer.compare(weights.get(b), weights.get(a)));

        int remaining = targetQuestions - allocatedCount;
        int idx = 0;
        while (remaining > 0 && !sortedByWeight.isEmpty()) {
            InterviewModule m = sortedByWeight.get(idx % sortedByWeight.size());
            allocation.put(m, allocation.getOrDefault(m, 0) + 1);
            remaining--;
            idx++;
        }

        return allocation;
    }

    private int getModuleWeight(Position position, String level, InterviewModule module) {
        boolean isIntern = level.contains("INTERN");

        // Nếu module CODING bị tắt ở nơi gọi thì đã bị loại khỏi enabledModules,
        // nếu được bật:
        if (module == InterviewModule.CODING) {
            return isIntern ? 2 : 3;
        }

        switch (module) {
            case FUNDAMENTALS:
                return isIntern ? 5 : 3;
            case PROBLEM_SOLVING:
                return isIntern ? 3 : 3;
            case CODE_READING:
                return isIntern ? 2 : 2;
            case DEBUGGING:
                return isIntern ? 2 : 3;
            case TESTING:
                return (position == Position.QA_AUTOMATION) ? 5 : 2;
            case PROJECT_EXPERIENCE:
                return isIntern ? 2 : 3;
            case LEARNING_OWNERSHIP:
                return isIntern ? 3 : 2;
            default:
                return 2;
        }
    }

    public List<InterviewModule> getPrioritizedModuleOrder(Position position, String level, Set<InterviewModule> enabledModules) {
        List<InterviewModule> list = new ArrayList<>(enabledModules);
        list.sort((a, b) -> Integer.compare(getModuleWeight(position, level, b), getModuleWeight(position, level, a)));
        return list;
    }

    public Set<InterviewModule> resolveEnabledModules(Map<String, Boolean> toggles) {
        Set<InterviewModule> set = new LinkedHashSet<>();
        if (toggles == null || toggles.isEmpty()) {
            // Mặc định bật tất cả các module
            set.addAll(Arrays.asList(InterviewModule.values()));
            return set;
        }

        for (InterviewModule m : InterviewModule.values()) {
            Boolean enabled = toggles.get(m.name());
            if (enabled == null) {
                enabled = toggles.get(m.name().toLowerCase());
            }
            // Hỗ trợ kiểm tra cờ coding
            if (m == InterviewModule.CODING) {
                if (toggles.containsKey("coding") && Boolean.FALSE.equals(toggles.get("coding"))) {
                    enabled = false;
                } else if (toggles.containsKey("CODING") && Boolean.FALSE.equals(toggles.get("CODING"))) {
                    enabled = false;
                }
            }

            if (Boolean.TRUE.equals(enabled) || (enabled == null && !isCodingDisabledGlobally(toggles, m))) {
                set.add(m);
            }
        }

        return set;
    }

    private boolean isCodingDisabledGlobally(Map<String, Boolean> toggles, InterviewModule module) {
        if (module == InterviewModule.CODING) {
            return Boolean.FALSE.equals(toggles.get("coding")) || Boolean.FALSE.equals(toggles.get("CODING"));
        }
        return false;
    }

    public Position parsePosition(String posStr) {
        if (posStr == null || posStr.isBlank()) {
            return Position.BACKEND_DEVELOPER;
        }
        String p = posStr.toUpperCase().trim();
        for (Position pEnum : Position.values()) {
            if (pEnum.name().equalsIgnoreCase(p)) {
                return pEnum;
            }
        }
        if (p.contains("FRONTEND") || p.contains("FRONT-END") || p.contains("FRONT END")) return Position.FRONTEND_DEVELOPER;
        if (p.contains("BACKEND") || p.contains("BACK-END") || p.contains("BACK END")) return Position.BACKEND_DEVELOPER;
        if (p.contains("FULLSTACK") || p.contains("FULL-STACK") || p.contains("FULL STACK")) return Position.FULLSTACK_DEVELOPER;
        if (p.contains("MOBILE") || p.contains("IOS") || p.contains("ANDROID") || p.contains("FLUTTER")) return Position.MOBILE_DEVELOPER;
        if (p.contains("DEVOPS") || p.contains("CLOUD")) return Position.DEVOPS_ENGINEER;
        if (p.contains("DATA")) return Position.DATA_ENGINEER;
        if (p.contains("AI") || p.contains("MACHINE LEARNING")) return Position.AI_ENGINEER;
        if (p.contains("QA") || p.contains("TEST")) return Position.QA_AUTOMATION;

        return Position.BACKEND_DEVELOPER;
    }

    public String normalizeLevel(String levelStr) {
        if (levelStr != null && levelStr.toUpperCase().contains("INTERN")) {
            return "INTERN";
        }
        return "FRESHER";
    }

    public int normalizeDuration(Integer durationMinutes) {
        if (durationMinutes == null || durationMinutes <= 0) {
            return 30; // Mặc định 30 phút
        }
        return Math.max(10, Math.min(120, durationMinutes));
    }
}
