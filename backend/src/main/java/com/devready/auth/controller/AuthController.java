package com.devready.auth.controller;

import com.devready.auth.dto.request.*;
import com.devready.auth.dto.response.AuthResponse;
import com.devready.auth.dto.response.TokenRefreshResponse;
import com.devready.auth.dto.response.UserResponse;
import com.devready.auth.service.AuthService;
import com.devready.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Các API xác thực tài khoản, JWT, OAuth2 Google và phân quyền")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    @Operation(summary = "Đăng ký tài khoản mới bằng Email/Password")
    public ResponseEntity<ApiResponse<UserResponse>> register(@Valid @RequestBody RegisterRequest request) {
        UserResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(response, "Đăng ký tài khoản thành công. Vui lòng kiểm tra email để kích hoạt."));
    }

    @PostMapping("/login")
    @Operation(summary = "Đăng nhập bằng Email và Mật khẩu")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Đăng nhập thành công"));
    }

    @PostMapping("/google")
    @Operation(summary = "Đăng nhập/Đăng ký nhanh thông qua Google OAuth2")
    public ResponseEntity<ApiResponse<AuthResponse>> loginWithGoogle(@Valid @RequestBody GoogleLoginRequest request) {
        AuthResponse response = authService.loginWithGoogle(request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Đăng nhập Google thành công"));
    }

    @PostMapping("/verify-email")
    @Operation(summary = "Xác thực kích hoạt email với mã token URL")
    public ResponseEntity<ApiResponse<Void>> verifyEmail(@RequestParam("token") String token) {
        authService.verifyEmail(token);
        return ResponseEntity.ok(ApiResponse.ok(null, "Xác thực email thành công, tài khoản đã được kích hoạt"));
    }

    @PostMapping("/verify-otp")
    @Operation(summary = "Xác thực kích hoạt tài khoản bằng mã OTP 6 chữ số")
    public ResponseEntity<ApiResponse<Void>> verifyOtp(@Valid @RequestBody VerifyOtpRequest request) {
        authService.verifyOtp(request);
        return ResponseEntity.ok(ApiResponse.ok(null, "Xác thực mã OTP thành công, tài khoản đã được kích hoạt"));
    }

    @PostMapping("/resend-verification")
    @Operation(summary = "Gửi lại mã xác thực email")
    public ResponseEntity<ApiResponse<Void>> resendVerification(@RequestParam("email") String email) {
        authService.resendVerification(email);
        return ResponseEntity.ok(ApiResponse.ok(null, "Mã xác thực mới đã được gửi tới email của bạn"));
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Yêu cầu gửi email khôi phục mật khẩu")
    public ResponseEntity<ApiResponse<Void>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        authService.forgotPassword(request);
        return ResponseEntity.ok(ApiResponse.ok(null, "Hướng dẫn khôi phục mật khẩu đã được gửi đến email của bạn"));
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Đặt lại mật khẩu mới với mã Token")
    public ResponseEntity<ApiResponse<Void>> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request);
        return ResponseEntity.ok(ApiResponse.ok(null, "Đặt lại mật khẩu thành công. Bạn có thể đăng nhập ngay bây giờ."));
    }

    @PutMapping("/change-password")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Đổi mật khẩu cho tài khoản đang đăng nhập")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @Valid @RequestBody ChangePasswordRequest request,
            @RequestHeader(value = "Authorization", required = false) String accessToken) {
        authService.changePassword(request, accessToken);
        return ResponseEntity.ok(ApiResponse.ok(null, "Đổi mật khẩu thành công. Vui lòng đăng nhập lại bằng mật khẩu mới."));
    }

    @PostMapping("/refresh-token")
    @Operation(summary = "Cấp mới Access Token khi Access Token hiện tại hết hạn")
    public ResponseEntity<ApiResponse<TokenRefreshResponse>> refreshToken(@Valid @RequestBody RefreshTokenRequest request) {
        TokenRefreshResponse response = authService.refreshToken(request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Cấp mới token thành công"));
    }

    @PostMapping("/logout")
    @Operation(summary = "Đăng xuất tài khoản và vô hiệu hóa JWT Token")
    public ResponseEntity<ApiResponse<Void>> logout(@RequestHeader(value = "Authorization", required = false) String accessToken) {
        authService.logout(accessToken);
        return ResponseEntity.ok(ApiResponse.ok(null, "Đăng xuất thành công"));
    }

    @GetMapping("/me")
    @Operation(summary = "Lấy thông tin tài khoản đang đăng nhập")
    public ResponseEntity<ApiResponse<UserResponse>> getCurrentUser() {
        UserResponse response = authService.getCurrentUser();
        return ResponseEntity.ok(ApiResponse.ok(response));
    }
}
