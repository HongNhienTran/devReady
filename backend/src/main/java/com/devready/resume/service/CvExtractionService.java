package com.devready.resume.service;

import lombok.extern.slf4j.Slf4j;
import org.apache.tika.Tika;
import org.apache.tika.exception.TikaException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;

/**
 * Dịch vụ bóc tách và trích xuất nội dung văn bản sạch từ file CV (PDF / DOCX) bằng Apache Tika
 */
@Slf4j
@Service
public class CvExtractionService {

    private final Tika tika = new Tika();

    /**
     * Trích xuất toàn bộ text từ MultipartFile CV
     */
    public String extractText(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return "";
        }

        try (InputStream inputStream = file.getInputStream()) {
            log.info(">>> [Apache Tika] Đang bắt đầu trích xuất text từ tệp: {} ({} bytes)", file.getOriginalFilename(), file.getSize());
            String rawText = tika.parseToString(inputStream);
            String cleanText = cleanAndNormalizeText(rawText);
            log.info(">>> [Apache Tika] Đã trích xuất thành công {} ký tự văn bản.", cleanText.length());
            return cleanText;
        } catch (Exception e) {
            log.warn(">>> [Apache Tika Warning] Không thể bóc tách đầy đủ tệp CV: {}.", e.getMessage());
            return "";
        }
    }

    /**
     * Kiểm tra xem văn bản trích xuất có phải là tệp hình ảnh phẳng / scan không có lớp văn bản (Text Layer)
     */
    public boolean isImageOrScannedDoc(String extractedText) {
        if (extractedText == null || extractedText.isBlank()) {
            return true;
        }
        String trimmed = extractedText.trim();
        String[] words = trimmed.split("\\s+");
        return words.length < 20 || trimmed.length() < 80;
    }

    /**
     * Chuẩn hóa và làm sạch văn bản (loại bỏ ký tự điều khiển ẩn, chuẩn hóa ngắt dòng UTF-8)
     */
    public String cleanAndNormalizeText(String text) {
        if (text == null) {
            return "";
        }

        return text
                // Chuẩn hóa ngắt dòng
                .replaceAll("\\r\\n", "\n")
                .replaceAll("\\r", "\n")
                // Loại bỏ khoảng trắng thừa liên tiếp trên cùng 1 dòng
                .replaceAll("[ \\t\\x0B\\f]+", " ")
                // Rút gọn nhiều dòng trống liên tiếp thành tối đa 2 dòng
                .replaceAll("\\n{3,}", "\n\n")
                // Loại bỏ các ký tự điều khiển ẩn không in được
                .replaceAll("[\\p{Cntrl}&&[^\r\n\t]]", "")
                .trim();
    }
}
