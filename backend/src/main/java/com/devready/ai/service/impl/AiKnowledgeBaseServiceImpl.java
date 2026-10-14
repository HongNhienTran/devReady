package com.devready.ai.service.impl;

import com.devready.ai.entity.MlTrainingSample;
import com.devready.ai.ml.TrainingData;
import com.devready.ai.repository.MlTrainingSampleRepository;
import com.devready.ai.service.AiKnowledgeBaseService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AiKnowledgeBaseServiceImpl implements AiKnowledgeBaseService {

    private final MlTrainingSampleRepository mlTrainingSampleRepository;
    private final List<TrainingData.Sample> trainingSampleCache = new CopyOnWriteArrayList<>();

    @EventListener(ApplicationReadyEvent.class)
    public void onApplicationReady() {
        log.info(">>> [AiKnowledgeBaseService] Khởi tạo nạp dữ liệu tri thức AI từ CSDL vào bộ nhớ In-Memory Cache...");
        refreshCache();
    }

    @Override
    public synchronized void refreshCache() {
        try {
            // Nạp và lưu trữ ML Training Samples vào cache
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
    public List<MlTrainingSample> getAllTrainingSampleEntities() {
        return mlTrainingSampleRepository.findAll();
    }
}
