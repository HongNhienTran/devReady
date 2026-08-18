package com.devready.auth.service.impl;

import com.devready.auth.dto.request.*;
import com.devready.auth.dto.response.AuthResponse;
import com.devready.auth.dto.response.TokenRefreshResponse;
import com.devready.auth.dto.response.UserResponse;
import com.devready.auth.entity.AuthAccount;
import com.devready.auth.entity.EmailVerification;
import com.devready.auth.entity.PasswordReset;
import com.devready.auth.entity.User;
import com.devready.auth.event.PasswordResetRequestedEvent;
import com.devready.auth.event.UserRegisteredEvent;
import com.devready.auth.repository.AuthAccountRepository;
import com.devready.auth.repository.EmailVerificationRepository;
import com.devready.auth.repository.PasswordResetRepository;
import com.devready.auth.repository.UserRepository;
import com.devready.auth.service.AuthService;
import com.devready.auth.service.TokenBlacklistService;
import com.devready.candidate.entity.Candidate;
import com.devready.candidate.repository.CandidateRepository;
import com.devready.common.enums.AccountStatus;
import com.devready.common.enums.AuthProvider;
import com.devready.common.enums.Role;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.common.security.JwtTokenProvider;
import com.devready.common.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final AuthAccountRepository authAccountRepository;
    private final EmailVerificationRepository emailVerificationRepository;
    private final PasswordResetRepository passwordResetRepository;
    private final CandidateRepository candidateRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final TokenBlacklistService tokenBlacklistService;
    private final ApplicationEventPublisher eventPublisher;

    @Override
    @Transactional
    public UserResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail().toLowerCase().trim())) {
            throw new BusinessException(ErrorCode.USER_ALREADY_EXISTS);
        }

        // 1. Tạo User mới
        User user = User.builder()
                .email(request.getEmail().toLowerCase().trim())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName().trim())
                .status(AccountStatus.ACTIVE) // Mặc định kích hoạt để tiện kiểm thử, có thể đổi INACTIVE
                .role(Role.CANDIDATE)
                .build();
        User savedUser = userRepository.save(user);

        // 2. Tạo AuthAccount ghi nhận phương thức đăng ký Email
        AuthAccount authAccount = AuthAccount.builder()
                .userId(savedUser.getId())
                .provider(AuthProvider.EMAIL)
                .build();
        authAccountRepository.save(authAccount);

        // 3. Khởi tạo bản ghi Candidate
        Candidate candidate = Candidate.builder()
                .id(savedUser.getId())
                .build();
        candidateRepository.save(candidate);

        // 4. Tạo token xác thực Email (Hạn 24 giờ)
        String verificationToken = UUID.randomUUID().toString();
        EmailVerification verification = EmailVerification.builder()
                .userId(savedUser.getId())
                .token(verificationToken)
                .expiresAt(Instant.now().plus(24, ChronoUnit.HOURS))
                .build();
        emailVerificationRepository.save(verification);

        // 5. Gửi Domain Event thông báo cho Module notification gửi Email
        eventPublisher.publishEvent(new UserRegisteredEvent(
                savedUser.getId(),
                savedUser.getEmail(),
                savedUser.getFullName(),
                verificationToken
        ));

        log.info("User registered successfully with ID: {}", savedUser.getId());
        return mapToUserResponse(savedUser);
    }

    @Override
    @Transactional
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail().toLowerCase().trim())
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_CREDENTIALS));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new BusinessException(ErrorCode.INVALID_CREDENTIALS);
        }

        if (user.getStatus() == AccountStatus.LOCKED) {
            throw new BusinessException(ErrorCode.ACCOUNT_LOCKED);
        }

        String accessToken = tokenProvider.generateAccessToken(user.getId(), user.getEmail(), user.getRole());
        String refreshToken = tokenProvider.generateRefreshToken(user.getId());

        // Lưu Refresh Token vào Redis (7 ngày)
        tokenBlacklistService.saveRefreshToken(user.getId(), refreshToken, 7 * 24 * 60 * 60 * 1000L);

        log.info("User {} logged in successfully", user.getEmail());
        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .expiresIn(24 * 60 * 60)
                .user(mapToUserResponse(user))
                .build();
    }

    @Override
    @Transactional
    public AuthResponse loginWithGoogle(GoogleLoginRequest request) {
        // Mock parsing Google ID Token cho giai đoạn phát triển
        String mockGoogleEmail = "google.user@gmail.com";
        String mockGoogleName = "Google Candidate";

        User user = userRepository.findByEmail(mockGoogleEmail)
                .orElseGet(() -> {
                    User newUser = User.builder()
                            .email(mockGoogleEmail)
                            .fullName(mockGoogleName)
                            .status(AccountStatus.ACTIVE)
                            .role(Role.CANDIDATE)
                            .build();
                    User created = userRepository.save(newUser);

                    AuthAccount account = AuthAccount.builder()
                            .userId(created.getId())
                            .provider(AuthProvider.GOOGLE)
                            .build();
                    authAccountRepository.save(account);

                    Candidate cand = Candidate.builder().id(created.getId()).build();
                    candidateRepository.save(cand);
                    return created;
                });

        String accessToken = tokenProvider.generateAccessToken(user.getId(), user.getEmail(), user.getRole());
        String refreshToken = tokenProvider.generateRefreshToken(user.getId());
        tokenBlacklistService.saveRefreshToken(user.getId(), refreshToken, 7 * 24 * 60 * 60 * 1000L);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .expiresIn(24 * 60 * 60)
                .user(mapToUserResponse(user))
                .build();
    }

    @Override
    @Transactional
    public void verifyEmail(String token) {
        EmailVerification verification = emailVerificationRepository.findByToken(token)
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_TOKEN));

        if (verification.isExpired()) {
            throw new BusinessException(ErrorCode.INVALID_TOKEN, "Mã xác thực email đã hết hạn");
        }

        User user = userRepository.findById(verification.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        user.setStatus(AccountStatus.ACTIVE);
        userRepository.save(user);

        verification.setVerifiedAt(Instant.now());
        emailVerificationRepository.save(verification);

        log.info("Email verified successfully for user ID: {}", user.getId());
    }

    @Override
    @Transactional
    public void resendVerification(String email) {
        User user = userRepository.findByEmail(email.toLowerCase().trim())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        emailVerificationRepository.deleteByUserId(user.getId());

        String verificationToken = UUID.randomUUID().toString();
        EmailVerification verification = EmailVerification.builder()
                .userId(user.getId())
                .token(verificationToken)
                .expiresAt(Instant.now().plus(24, ChronoUnit.HOURS))
                .build();
        emailVerificationRepository.save(verification);

        eventPublisher.publishEvent(new UserRegisteredEvent(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                verificationToken
        ));
    }

    @Override
    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail().toLowerCase().trim())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        passwordResetRepository.deleteByUserId(user.getId());

        String resetToken = UUID.randomUUID().toString();
        PasswordReset reset = PasswordReset.builder()
                .userId(user.getId())
                .token(resetToken)
                .expiresAt(Instant.now().plus(15, ChronoUnit.MINUTES))
                .build();
        passwordResetRepository.save(reset);

        eventPublisher.publishEvent(new PasswordResetRequestedEvent(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                resetToken
        ));

        log.info("Password reset token generated for user: {}", user.getEmail());
    }

    @Override
    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        PasswordReset reset = passwordResetRepository.findByToken(request.getToken())
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_TOKEN));

        if (reset.isExpired() || reset.getUsedAt() != null) {
            throw new BusinessException(ErrorCode.INVALID_TOKEN, "Mã khôi phục mật khẩu không hợp lệ hoặc đã hết hạn");
        }

        User user = userRepository.findById(reset.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        reset.setUsedAt(Instant.now());
        passwordResetRepository.save(reset);

        log.info("Password reset successfully for user: {}", user.getEmail());
    }

    @Override
    public TokenRefreshResponse refreshToken(RefreshTokenRequest request) {
        String token = request.getRefreshToken();
        if (!tokenProvider.validateToken(token)) {
            throw new BusinessException(ErrorCode.UNAUTHORIZED, "Refresh Token không hợp lệ hoặc đã hết hạn");
        }

        UUID userId = tokenProvider.getUserIdFromToken(token);
        String savedToken = tokenBlacklistService.getRefreshToken(userId);

        if (savedToken == null || !savedToken.equals(token)) {
            throw new BusinessException(ErrorCode.UNAUTHORIZED, "Refresh Token đã bị thu hồi hoặc không trùng khớp");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        String newAccessToken = tokenProvider.generateAccessToken(user.getId(), user.getEmail(), user.getRole());
        String newRefreshToken = tokenProvider.generateRefreshToken(user.getId());

        tokenBlacklistService.saveRefreshToken(user.getId(), newRefreshToken, 7 * 24 * 60 * 60 * 1000L);

        return TokenRefreshResponse.builder()
                .accessToken(newAccessToken)
                .refreshToken(newRefreshToken)
                .expiresIn(24 * 60 * 60)
                .build();
    }

    @Override
    public void logout(String accessToken) {
        if (accessToken != null && accessToken.startsWith("Bearer ")) {
            accessToken = accessToken.substring(7);
        }

        if (accessToken != null && tokenProvider.validateToken(accessToken)) {
            long remainingMs = tokenProvider.getRemainingExpirationMs(accessToken);
            tokenBlacklistService.blacklistToken(accessToken, remainingMs);
            UUID userId = tokenProvider.getUserIdFromToken(accessToken);
            tokenBlacklistService.deleteRefreshToken(userId);
            log.info("User {} logged out, token blacklisted", userId);
        }
    }

    @Override
    public UserResponse getCurrentUser() {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        User user = userRepository.findById(currentUserId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
        return mapToUserResponse(user);
    }

    private UserResponse mapToUserResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole())
                .status(user.getStatus())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();
    }
}
