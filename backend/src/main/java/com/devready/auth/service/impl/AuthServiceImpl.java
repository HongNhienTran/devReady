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
import com.devready.auth.service.GoogleTokenVerifier;
import com.devready.common.enums.AccountStatus;
import com.devready.common.enums.AuthProvider;
import com.devready.common.enums.Role;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.common.security.JwtTokenProvider;
import com.devready.common.security.SecurityUtils;
import com.devready.common.security.TokenBlacklistService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;
import java.util.Random;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final AuthAccountRepository authAccountRepository;
    private final EmailVerificationRepository emailVerificationRepository;
    private final PasswordResetRepository passwordResetRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final TokenBlacklistService tokenBlacklistService;
    private final ApplicationEventPublisher eventPublisher;
    private final GoogleTokenVerifier googleTokenVerifier;

    @Override
    @Transactional
    public UserResponse register(RegisterRequest request) {
        String normalizedEmail = request.getEmail().toLowerCase().trim();
        Optional<User> existingUserOpt = userRepository.findByEmail(normalizedEmail);

        if (existingUserOpt.isPresent()) {
            User existingUser = existingUserOpt.get();
            if (existingUser.getStatus() == AccountStatus.LOCKED) {
                throw new BusinessException(ErrorCode.ACCOUNT_LOCKED, "Tài khoản của bạn đã bị khóa.");
            }
            if (existingUser.getStatus() == AccountStatus.ACTIVE) {
                throw new BusinessException(ErrorCode.USER_ALREADY_EXISTS);
            }

            // Nếu tài khoản đã tồn tại nhưng CHƯA KÍCH HOẠT (INACTIVE):
            // Cập nhật thông tin mới nhất và cấp lại mã OTP mới để người dùng tiếp tục xác thực
            existingUser.setFullName(request.getFullName().trim());
            existingUser.setPasswordHash(passwordEncoder.encode(request.getPassword()));
            User savedUser = userRepository.save(existingUser);

            String otpCode = createEmailVerificationOtp(savedUser.getId());

            eventPublisher.publishEvent(new UserRegisteredEvent(
                    savedUser.getId(),
                    savedUser.getEmail(),
                    savedUser.getFullName(),
                    otpCode
            ));

            log.info("User re-registered for inactive account ID: {}, new OTP generated: {}", savedUser.getId(), otpCode);
            return mapToUserResponse(savedUser);
        }

        // 1. Tạo User mới với trạng thái INACTIVE (Bắt buộc xác thực mã OTP)
        User user = User.builder()
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName().trim())
                .status(AccountStatus.INACTIVE)
                .role(Role.CANDIDATE)
                .build();
        User savedUser = userRepository.save(user);

        // 2. Tạo AuthAccount ghi nhận phương thức đăng ký Email
        AuthAccount authAccount = AuthAccount.builder()
                .userId(savedUser.getId())
                .provider(AuthProvider.EMAIL)
                .build();
        authAccountRepository.save(authAccount);

        // 3. Tạo mã OTP 6 chữ số xác thực Email (Hạn 15 phút)
        String otpCode = createEmailVerificationOtp(savedUser.getId());

        // 4. Gửi Domain Event cho CandidateEventListener và Notification module
        eventPublisher.publishEvent(new UserRegisteredEvent(
                savedUser.getId(),
                savedUser.getEmail(),
                savedUser.getFullName(),
                otpCode
        ));

        log.info("User registered successfully with ID: {}, OTP generated: {}", savedUser.getId(), otpCode);
        return mapToUserResponse(savedUser);
    }

    @Override
    @Transactional
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail().toLowerCase().trim())
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_CREDENTIALS));

        // Tài khoản tạo qua Google OAuth không có passwordHash: từ chối như sai thông tin đăng nhập
        if (user.getPasswordHash() == null || user.getPasswordHash().isBlank()
                || !passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new BusinessException(ErrorCode.INVALID_CREDENTIALS);
        }

        // Kiểm tra ràng buộc tài khoản chưa kích hoạt email
        if (user.getStatus() == AccountStatus.INACTIVE) {
            throw new BusinessException(ErrorCode.EMAIL_NOT_VERIFIED, "Tài khoản chưa được kích hoạt. Vui lòng xác thực mã OTP gửi tới email.");
        }

        if (user.getStatus() == AccountStatus.LOCKED) {
            throw new BusinessException(ErrorCode.ACCOUNT_LOCKED, "Tài khoản của bạn đã bị khóa.");
        }

        String accessToken = tokenProvider.generateAccessToken(user.getId(), user.getEmail(), user.getRole());
        String refreshToken = tokenProvider.generateRefreshToken(user.getId());

        // Lưu Refresh Token vào Redis (7 ngày)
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
    public AuthResponse loginWithGoogle(GoogleLoginRequest request) {
        GoogleTokenVerifier.GoogleProfile profile = googleTokenVerifier.verify(request.getIdToken());
        String googleEmail = profile.email();
        String googleName = profile.name();

        User user = userRepository.findByEmail(googleEmail)
                .orElseGet(() -> {
                    User newUser = User.builder()
                            .email(googleEmail)
                            .fullName(googleName)
                            .status(AccountStatus.ACTIVE)
                            .role(Role.CANDIDATE)
                            .build();
                    User created = userRepository.save(newUser);

                    AuthAccount account = AuthAccount.builder()
                            .userId(created.getId())
                            .provider(AuthProvider.GOOGLE)
                            .build();
                    authAccountRepository.save(account);

                    eventPublisher.publishEvent(new UserRegisteredEvent(
                            created.getId(),
                            created.getEmail(),
                            created.getFullName(),
                            ""
                    ));
                    return created;
                });

        if (user.getStatus() == AccountStatus.LOCKED) {
            throw new BusinessException(ErrorCode.ACCOUNT_LOCKED, "Tài khoản của bạn đã bị khóa.");
        }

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
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_TOKEN, "Mã xác thực email không hợp lệ"));

        User user = userRepository.findById(verification.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (user.getStatus() == AccountStatus.ACTIVE) {
            log.info("User ID {} is already active, email verification bypassed", user.getId());
            return;
        }

        if (verification.isExpired()) {
            throw new BusinessException(ErrorCode.INVALID_TOKEN, "Mã xác thực email đã hết hạn. Vui lòng yêu cầu gửi lại mã mới.");
        }

        user.setStatus(AccountStatus.ACTIVE);
        userRepository.save(user);

        verification.setVerifiedAt(Instant.now());
        emailVerificationRepository.save(verification);

        log.info("Email verified successfully via direct link for user ID: {}", user.getId());
    }

    @Override
    @Transactional
    public void verifyOtp(VerifyOtpRequest request) {
        User user = userRepository.findByEmail(request.getEmail().toLowerCase().trim())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (user.getStatus() == AccountStatus.ACTIVE) {
            log.info("User ID {} is already active, OTP verification bypassed", user.getId());
            return;
        }

        EmailVerification verification = emailVerificationRepository.findTopByUserIdOrderByExpiresAtDesc(user.getId())
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_TOKEN, "Không tìm thấy mã OTP cho tài khoản này"));

        if (!verification.getToken().equals(request.getOtp().trim())) {
            throw new BusinessException(ErrorCode.INVALID_TOKEN, "Mã OTP không chính xác. Vui lòng kiểm tra lại.");
        }

        if (verification.isExpired()) {
            throw new BusinessException(ErrorCode.INVALID_TOKEN, "Mã OTP đã hết hạn. Vui lòng yêu cầu gửi lại mã mới.");
        }

        user.setStatus(AccountStatus.ACTIVE);
        userRepository.save(user);

        verification.setVerifiedAt(Instant.now());
        emailVerificationRepository.save(verification);

        log.info("Email verified successfully via OTP for user ID: {}", user.getId());
    }

    @Override
    @Transactional
    public void resendVerification(String email) {
        User user = userRepository.findByEmail(email.toLowerCase().trim())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (user.getStatus() == AccountStatus.LOCKED) {
            throw new BusinessException(ErrorCode.ACCOUNT_LOCKED, "Tài khoản của bạn đã bị khóa.");
        }

        if (user.getStatus() == AccountStatus.ACTIVE) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Tài khoản đã được kích hoạt trước đó");
        }

        String newOtpCode = createEmailVerificationOtp(user.getId());

        eventPublisher.publishEvent(new UserRegisteredEvent(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                newOtpCode
        ));

        log.info("Resent OTP verification for user ID: {}, New OTP: {}", user.getId(), newOtpCode);
    }

    @Override
    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail().toLowerCase().trim())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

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

        log.info("Password reset requested for email: {}", user.getEmail());
    }

    @Override
    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        PasswordReset reset = passwordResetRepository.findByToken(request.getToken())
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_TOKEN));

        if (reset.isExpired() || reset.isUsed()) {
            throw new BusinessException(ErrorCode.INVALID_TOKEN, "Mã đặt lại mật khẩu đã hết hạn hoặc đã sử dụng");
        }

        User user = userRepository.findById(reset.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        reset.setUsedAt(Instant.now());
        passwordResetRepository.save(reset);

        // Vô hiệu hóa ngay mọi access token cũ trên các thiết bị khác và thu hồi refresh token
        long cutoffMillis = Instant.now().truncatedTo(ChronoUnit.SECONDS).toEpochMilli();
        tokenBlacklistService.invalidateUserTokensBefore(user.getId(), cutoffMillis,
                tokenProvider.getAccessTokenExpirationMs());
        tokenBlacklistService.deleteRefreshToken(user.getId());

        log.info("Password reset successful for user ID: {}", user.getId());
    }

    @Override
    @Transactional
    public void changePassword(ChangePasswordRequest request, String accessToken) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        User user = userRepository.findById(currentUserId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        boolean hasPassword = user.getPasswordHash() != null && !user.getPasswordHash().isBlank();
        // Tài khoản Google chưa có mật khẩu: cho đặt mật khẩu lần đầu, không cần mật khẩu hiện tại
        if (hasPassword) {
            if (request.getCurrentPassword() == null || request.getCurrentPassword().isBlank()
                    || !passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
                throw new BusinessException(ErrorCode.INVALID_INPUT, "Mật khẩu hiện tại không chính xác.");
            }

            if (passwordEncoder.matches(request.getNewPassword(), user.getPasswordHash())) {
                throw new BusinessException(ErrorCode.INVALID_INPUT,
                        "Mật khẩu mới không được trùng mật khẩu hiện tại.");
            }
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        // Vô hiệu hóa ngay mọi access token phát hành trước thời điểm đổi mật khẩu (trên mọi thiết bị).
        // Làm tròn xuống giây cho khớp độ chính xác của claim iat, tránh khóa nhầm lần đăng nhập mới trong cùng giây.
        long cutoffMillis = Instant.now().truncatedTo(ChronoUnit.SECONDS).toEpochMilli();
        tokenBlacklistService.invalidateUserTokensBefore(user.getId(), cutoffMillis,
                tokenProvider.getAccessTokenExpirationMs());

        // Token của phiên hiện tại có thể phát hành trong cùng giây với mốc trên, nên blacklist trực tiếp
        blacklistAccessToken(accessToken);

        // Thu hồi refresh token cũ để không cấp lại được access token mới
        tokenBlacklistService.deleteRefreshToken(user.getId());

        log.info("Password changed successfully for user ID: {}", user.getId());
    }

    @Override
    public TokenRefreshResponse refreshToken(RefreshTokenRequest request) {
        String refreshToken = request.getRefreshToken();
        if (!tokenProvider.validateToken(refreshToken)) {
            throw new BusinessException(ErrorCode.INVALID_TOKEN, "Refresh token không hợp lệ hoặc đã hết hạn");
        }

        UUID userId = tokenProvider.getUserIdFromToken(refreshToken);
        String savedRefreshToken = tokenBlacklistService.getRefreshToken(userId);

        if (savedRefreshToken == null || !savedRefreshToken.equals(refreshToken)) {
            throw new BusinessException(ErrorCode.UNAUTHORIZED, "Refresh token đã bị thu hồi");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (user.getStatus() == AccountStatus.LOCKED) {
            tokenBlacklistService.deleteRefreshToken(user.getId());
            throw new BusinessException(ErrorCode.ACCOUNT_LOCKED, "Tài khoản của bạn đã bị khóa.");
        }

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
            UUID userId = tokenProvider.getUserIdFromToken(accessToken);
            long remainingTime = tokenProvider.getRemainingExpiration(accessToken);

            if (remainingTime > 0) {
                tokenBlacklistService.blacklistToken(accessToken, remainingTime);
            }
            tokenBlacklistService.deleteRefreshToken(userId);
            log.info("User ID {} logged out and token blacklisted", userId);
        }
    }

    @Override
    public UserResponse getCurrentUser() {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        User user = userRepository.findById(currentUserId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
        return mapToUserResponse(user);
    }

    private void blacklistAccessToken(String accessToken) {
        if (accessToken != null && accessToken.startsWith("Bearer ")) {
            accessToken = accessToken.substring(7);
        }
        if (accessToken == null || accessToken.isBlank() || !tokenProvider.validateToken(accessToken)) {
            return;
        }
        long remainingTime = tokenProvider.getRemainingExpiration(accessToken);
        if (remainingTime > 0) {
            tokenBlacklistService.blacklistToken(accessToken, remainingTime);
        }
    }

    private String createEmailVerificationOtp(UUID userId) {
        // Xóa sạch các mã OTP cũ chưa sử dụng của user để tránh xung đột
        emailVerificationRepository.deleteByUserId(userId);
        emailVerificationRepository.flush();

        // Tạo mã OTP 6 chữ số ngẫu nhiên đảm bảo không bị trùng token trong bảng
        Random random = new Random();
        String otpCode;
        do {
            otpCode = String.format("%06d", random.nextInt(1_000_000));
        } while (emailVerificationRepository.findByToken(otpCode).isPresent());

        EmailVerification verification = EmailVerification.builder()
                .userId(userId)
                .token(otpCode)
                .expiresAt(Instant.now().plus(15, ChronoUnit.MINUTES))
                .build();
        emailVerificationRepository.save(verification);

        return otpCode;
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
                .hasPassword(user.getPasswordHash() != null && !user.getPasswordHash().isBlank())
                .build();
    }
}
