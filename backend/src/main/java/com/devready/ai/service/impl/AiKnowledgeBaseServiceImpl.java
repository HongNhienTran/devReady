package com.devready.ai.service.impl;

import com.devready.ai.cv.BenchmarkJdBank;
import com.devready.ai.entity.BenchmarkJd;
import com.devready.ai.entity.MlTrainingSample;
import com.devready.ai.ml.TrainingData;
import com.devready.ai.repository.BenchmarkJdRepository;
import com.devready.ai.repository.MlTrainingSampleRepository;
import com.devready.ai.service.AiKnowledgeBaseService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AiKnowledgeBaseServiceImpl implements AiKnowledgeBaseService {

    private final BenchmarkJdRepository benchmarkJdRepository;
    private final MlTrainingSampleRepository mlTrainingSampleRepository;

    private final Map<String, BenchmarkJd> benchmarkJdCache = new ConcurrentHashMap<>();
    private final List<TrainingData.Sample> trainingSampleCache = new CopyOnWriteArrayList<>();

    @EventListener(ApplicationReadyEvent.class)
    public void onApplicationReady() {
        log.info(">>> [AiKnowledgeBaseService] Khởi tạo nạp dữ liệu tri thức AI từ CSDL vào bộ nhớ In-Memory Cache...");
        refreshCache();
    }

    @Override
    public synchronized void refreshCache() {
        try {
            // 1. Nạp và lưu trữ Benchmark JDs vào cache
            List<BenchmarkJd> jds = benchmarkJdRepository.findAll();
            if (!jds.isEmpty()) {
                benchmarkJdCache.clear();
                for (BenchmarkJd jd : jds) {
                    benchmarkJdCache.put(jd.getPositionCategory().toUpperCase().trim(), jd);
                }
                BenchmarkJdBank.setLoadedTemplates(benchmarkJdCache);
                log.info(">>> [AiKnowledgeBaseService] Đã nạp thành công {} mẫu Benchmark JD vào In-Memory Cache.", benchmarkJdCache.size());
            } else {
                log.warn(">>> [AiKnowledgeBaseService] Bảng benchmark_jds trống. Giữ nguyên chế độ Fallback mặc định.");
            }

            // 2. Nạp và lưu trữ ML Training Samples vào cache
            List<MlTrainingSample> samples = mlTrainingSampleRepository.findAll();
            if (!samples.isEmpty()) {
                List<TrainingData.Sample> convertedSamples = new ArrayList<>();
                for (MlTrainingSample entity : samples) {
                    List<String> keywords = Arrays.stream(entity.getKeywords().split(","))
                            .map(String::trim)
                            .filter(s -> !s.isEmpty())
                            .collect(Collectors.toList());
                    convertedSamples.add(new TrainingData.Sample(entity.getLabel(), keywords));
                }
                trainingSampleCache.clear();
                trainingSampleCache.addAll(convertedSamples);
                TrainingData.setLoadedSamples(trainingSampleCache);
                log.info(">>> [AiKnowledgeBaseService] Đã nạp thành công {} nhóm mẫu phân loại KNN vào In-Memory Cache.", trainingSampleCache.size());
            } else {
                log.warn(">>> [AiKnowledgeBaseService] Bảng ml_training_samples trống. Giữ nguyên chế độ Fallback mặc định.");
            }
        } catch (Exception e) {
            log.error(">>> [AiKnowledgeBaseService] Lỗi khi nạp dữ liệu tri thức AI vào In-Memory Cache: {}", e.getMessage(), e);
        }
    }

    @Override
    public List<TrainingData.Sample> getTrainingSamples() {
        if (!trainingSampleCache.isEmpty()) {
            return Collections.unmodifiableList(trainingSampleCache);
        }
        return TrainingData.getSamples();
    }

    @Override
    public String getBenchmarkJd(String position, String level, String userTechStack) {
        return BenchmarkJdBank.getBenchmarkJd(position, level, userTechStack);
    }

    @Override
    public Map<String, BenchmarkJd> getAllCachedBenchmarkJds() {
        return Collections.unmodifiableMap(benchmarkJdCache);
    }

    @Override
    public List<MlTrainingSample> getAllTrainingSampleEntities() {
        return mlTrainingSampleRepository.findAll();
    }

    @Override
    public Optional<BenchmarkJd> getBenchmarkJdByCategory(String category) {
        if (category == null) return Optional.empty();
        String catUpper = category.toUpperCase().trim();
        BenchmarkJd cached = benchmarkJdCache.get(catUpper);
        if (cached != null) {
            return Optional.of(cached);
        }
        return benchmarkJdRepository.findByPositionCategory(catUpper);
    }
}
