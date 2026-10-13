/**
 * Module Interview: Quản lý phiên phỏng vấn giả lập AI Devie (Text & Video/Call), câu hỏi, câu trả lời, báo cáo kết quả.
 */
@org.springframework.modulith.ApplicationModule(
        type = org.springframework.modulith.ApplicationModule.Type.OPEN,
        allowedDependencies = {"candidate", "ai", "common", "resume", "learning"}
)
package com.devready.interview;
