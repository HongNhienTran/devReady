package com.devready.ai.entity;

import com.devready.common.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Entity lưu trữ tập dữ liệu mẫu huấn luyện cho bộ phân loại vị trí nghề nghiệp IT (KNN Classifier).
 */
@Entity
@Table(name = "ml_training_samples")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MlTrainingSample extends BaseEntity {

    @Column(name = "label", nullable = false, length = 100)
    private String label;

    @Column(name = "category", length = 50)
    private String category;

    @Column(name = "keywords", nullable = false, columnDefinition = "TEXT")
    private String keywords;
}
