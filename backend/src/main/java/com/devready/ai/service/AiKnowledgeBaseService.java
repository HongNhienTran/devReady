package com.devready.ai.service;

import com.devready.ai.entity.BenchmarkJd;
import com.devready.ai.entity.MlTrainingSample;
import com.devready.ai.ml.TrainingData;

import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Service quản lý kho tri thức AI (Ngân hàng mô tả công việc Benchmark JD và tập mẫu phân loại KNN).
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
     * Lấy văn bản Benchmark JD hoàn chỉnh theo vị trí, cấp bậc và tech stack.
     */
    String getBenchmarkJd(String position, String level, String userTechStack);

    /**
     * Lấy bản đồ các mẫu Benchmark JD đang được lưu trong cache.
     */
    Map<String, BenchmarkJd> getAllCachedBenchmarkJds();

    /**
     * Lấy tất cả thực thể mẫu huấn luyện từ CSDL.
     */
    List<MlTrainingSample> getAllTrainingSampleEntities();

    /**
     * Tra cứu Benchmark JD theo danh mục vị trí.
     */
    Optional<BenchmarkJd> getBenchmarkJdByCategory(String category);
}
