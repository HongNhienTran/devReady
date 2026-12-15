package com.devready.admin.service;

import com.devready.admin.dto.response.QuizImportResponse;
import org.springframework.web.multipart.MultipartFile;

public interface AdminQuizImportService {

    /**
     * Import nhiều bộ quiz từ file Excel. Mỗi dòng là một đáp án (định dạng phẳng
     * quizzes JOIN quiz_questions LEFT JOIN quiz_options). Có lỗi thì không lưu gì.
     */
    QuizImportResponse importQuizzes(MultipartFile file);
}
