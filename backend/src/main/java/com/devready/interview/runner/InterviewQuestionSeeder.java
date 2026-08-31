package com.devready.interview.runner;

import com.devready.interview.service.InterviewQuestionBankService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@Order(10)
@RequiredArgsConstructor
public class InterviewQuestionSeeder implements ApplicationRunner {

    private final InterviewQuestionBankService questionBankService;

    @Override
    public void run(ApplicationArguments args) {
        log.info(">>> [InterviewQuestionSeeder] Khởi chạy nạp dữ liệu ngân hàng câu hỏi phỏng vấn...");
        try {
            int totalSeeded = questionBankService.seedQuestionsFromResources();
            log.info(">>> [InterviewQuestionSeeder] Hoàn tất nạp {} câu hỏi phỏng vấn chuẩn hóa vào CSDL.", totalSeeded);
        } catch (Exception e) {
            log.error(">>> [InterviewQuestionSeeder] Lỗi khi nạp câu hỏi khởi tạo: {}", e.getMessage(), e);
        }
    }
}
