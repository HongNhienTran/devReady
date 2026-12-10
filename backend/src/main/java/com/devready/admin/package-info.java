/**
 * Module Admin: Quản lý người dùng, cấu hình tham số hệ thống và theo dõi thống kê toàn sàn.
 */
@org.springframework.modulith.ApplicationModule(
        type = org.springframework.modulith.ApplicationModule.Type.OPEN,
        allowedDependencies = {"auth", "candidate", "interview", "resume", "learning", "common", "notification", "ai"}
)
package com.devready.admin;
