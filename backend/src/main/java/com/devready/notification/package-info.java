/**
 * Module Notification: Quản lý hạ tầng gửi Email và thông báo hệ thống.
 */
@org.springframework.modulith.ApplicationModule(
        type = org.springframework.modulith.ApplicationModule.Type.OPEN,
        allowedDependencies = {"auth", "common"}
)
package com.devready.notification;
