/**
 * Module Resume: Quản lý vòng đời CV, lưu trữ MinIO/S3, bóc tách và phân tích điểm ATS.
 */
@org.springframework.modulith.ApplicationModule(
        allowedDependencies = {"candidate", "ai", "common"}
)
package com.devready.resume;
