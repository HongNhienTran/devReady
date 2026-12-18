package com.devready.auth.dto.response;

import com.devready.common.enums.AccountStatus;
import com.devready.common.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {

    private UUID id;
    private String email;
    private String fullName;
    private Role role;
    private AccountStatus status;
    private Instant createdAt;
    private Instant updatedAt;
    /** false với tài khoản đăng nhập Google chưa từng đặt mật khẩu */
    private boolean hasPassword;
}
