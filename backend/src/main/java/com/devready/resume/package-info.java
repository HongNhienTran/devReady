/**
 * Module Resume: Quản lý tải lên CV, trích xuất text (Tika), phân tích ATS, đối soát JD và đề xuất cải thiện.
 */
@org.springframework.modulith.ApplicationModule(
        type = org.springframework.modulith.ApplicationModule.Type.OPEN,
        allowedDependencies = {"candidate", "ai", "common"}
)
package com.devready.resume;
