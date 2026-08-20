/**
 * Module Authentication: Quản lý đăng ký, đăng nhập, JWT, OAuth2 Google, xác thực email, đổi mật khẩu.
 */
@org.springframework.modulith.ApplicationModule(
        type = org.springframework.modulith.ApplicationModule.Type.OPEN,
        allowedDependencies = {"notification", "common"}
)
package com.devready.auth;
