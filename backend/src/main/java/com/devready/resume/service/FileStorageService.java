package com.devready.resume.service;

import io.minio.*;
import io.minio.http.Method;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.util.UUID;

/**
 * Dịch vụ tương tác lưu trữ tệp tin nhị phân (CV PDF/DOCX) trên MinIO S3 Object Storage
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class FileStorageService {

    private final MinioClient minioClient;

    @Value("${storage.minio.bucket-resumes:devready-resumes}")
    private String resumeBucket;

    /**
     * Tải tệp CV lên MinIO Object Storage
     * @return objectKey (đường dẫn lưu trữ trên S3)
     */
    public String uploadResumeFile(UUID candidateId, MultipartFile file) {
        ensureBucketExists(resumeBucket);

        String originalFilename = file.getOriginalFilename() != null ? file.getOriginalFilename() : "cv.pdf";
        String sanitizedFilename = originalFilename.replaceAll("[^a-zA-Z0-9._-]", "_");
        String objectKey = "resumes/" + candidateId + "/" + UUID.randomUUID() + "_" + sanitizedFilename;

        try (InputStream inputStream = file.getInputStream()) {
            minioClient.putObject(
                    PutObjectArgs.builder()
                            .bucket(resumeBucket)
                            .object(objectKey)
                            .stream(inputStream, file.getSize(), -1)
                            .contentType(file.getContentType())
                            .build()
            );
            log.info(">>> [MinIO Storage] Tải tệp thành công lên bucket '{}' với key '{}'", resumeBucket, objectKey);
            return objectKey;
        } catch (Exception e) {
            log.warn(">>> [MinIO Warning] Không thể tải tệp lên MinIO (sẽ dùng đường dẫn local giả lập): {}", e.getMessage());
            return "local_storage/" + objectKey;
        }
    }

    /**
     * Sinh đường dẫn Presigned URL có thời hạn để xem/tải trực tiếp từ trình duyệt
     */
    public String getPresignedUrl(String objectKey) {
        if (objectKey == null || objectKey.startsWith("local_storage/")) {
            return "/api/v1/resumes/files/" + objectKey;
        }

        try {
            return minioClient.getPresignedObjectUrl(
                    GetPresignedObjectUrlArgs.builder()
                            .method(Method.GET)
                            .bucket(resumeBucket)
                            .object(objectKey)
                            .expiry(60 * 60) // 1 giờ
                            .build()
            );
        } catch (Exception e) {
            log.warn(">>> [MinIO Warning] Không thể tạo Presigned URL: {}", e.getMessage());
            return objectKey;
        }
    }

    /**
     * Xóa tệp khỏi MinIO
     */
    public void deleteFile(String objectKey) {
        if (objectKey == null || objectKey.startsWith("local_storage/")) {
            return;
        }

        try {
            minioClient.removeObject(
                    RemoveObjectArgs.builder()
                            .bucket(resumeBucket)
                            .object(objectKey)
                            .build()
            );
            log.info(">>> [MinIO Storage] Đã xóa tệp '{}' khỏi bucket '{}'", objectKey, resumeBucket);
        } catch (Exception e) {
            log.warn(">>> [MinIO Warning] Không thể xóa tệp trên MinIO: {}", e.getMessage());
        }
    }

    private void ensureBucketExists(String bucketName) {
        try {
            boolean exists = minioClient.bucketExists(BucketExistsArgs.builder().bucket(bucketName).build());
            if (!exists) {
                minioClient.makeBucket(MakeBucketArgs.builder().bucket(bucketName).build());
                log.info(">>> [MinIO Storage] Đã tự động tạo bucket '{}' mới trên MinIO.", bucketName);
            }
        } catch (Exception e) {
            log.warn(">>> [MinIO Warning] Không thể kiểm tra/tạo bucket '{}': {}", bucketName, e.getMessage());
        }
    }
}
