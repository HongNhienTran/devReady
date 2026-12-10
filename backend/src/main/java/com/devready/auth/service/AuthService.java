package com.devready.auth.service;

import com.devready.auth.dto.request.*;
import com.devready.auth.dto.response.AuthResponse;
import com.devready.auth.dto.response.TokenRefreshResponse;
import com.devready.auth.dto.response.UserResponse;

public interface AuthService {

    UserResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request);

    AuthResponse loginWithGoogle(GoogleLoginRequest request);

    void verifyEmail(String token);

    void verifyOtp(VerifyOtpRequest request);

    void resendVerification(String email);

    void forgotPassword(ForgotPasswordRequest request);

    void resetPassword(ResetPasswordRequest request);

    void changePassword(ChangePasswordRequest request, String accessToken);

    TokenRefreshResponse refreshToken(RefreshTokenRequest request);

    void logout(String accessToken);

    UserResponse getCurrentUser();
}
