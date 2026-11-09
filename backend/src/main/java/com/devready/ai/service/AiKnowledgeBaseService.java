package com.devready.ai.service;

import com.devready.ai.entity.MlTrainingSample;
import com.devready.ai.ml.TrainingData;

import java.util.List;

/**
 * Service quản lý kho tri thức AI (Tập mẫu huấn luyện phân loại KNN).
 * Cung cấp cơ chế In-Memory Cache hiệu năng cao (O(1)) và khả năng đồng bộ thời gian thực từ Database.
 */
public interface AiKnowledgeBaseService {

    /**
     * Tải và làm mới toàn bộ bộ nhớ đệm In-Memory từ CSDL.
     */
    void refreshCache();

    /**
     * Lấy danh sách mẫu huấn luyện KNN (từ cache in-memory).
     */
    List<TrainingData.Sample> getTrainingSamples();

    /**
     * Lấy tất cả thực thể mẫu huấn luyện từ CSDL.
     */
    List<MlTrainingSample> getAllTrainingSampleEntities();
}
