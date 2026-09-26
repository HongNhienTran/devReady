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
 * Entity lưu trữ bản mẫu mô tả công việc chuẩn hóa theo từng vị trí (Benchmark JD Context Bank).
 */
@Entity
@Table(name = "benchmark_jds")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BenchmarkJd extends BaseEntity {

    @Column(name = "position_category", nullable = false, unique = true, length = 50)
    private String positionCategory;

    @Column(name = "title_template", nullable = false, length = 255)
    private String titleTemplate;

    @Column(name = "default_tech_stack", nullable = false, length = 500)
    private String defaultTechStack;

    @Column(name = "template_content", nullable = false, columnDefinition = "TEXT")
    private String templateContent;
}
