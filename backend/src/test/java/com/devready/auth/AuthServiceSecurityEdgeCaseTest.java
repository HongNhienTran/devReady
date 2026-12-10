package com.devready.auth;

import com.devready.auth.dto.request.LoginRequest;
import com.devready.auth.dto.request.ResetPasswordRequest;
import com.devready.auth.entity.PasswordReset;
import com.devready.auth.entity.User;
import com.devready.auth.repository.PasswordResetRepository;
import com.devready.auth.repository.UserRepository;
import com.devready.auth.service.impl.AuthServiceImpl;
import com.devready.common.enums.AccountStatus;
import com.devready.common.enums.Role;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.common.security.JwtTokenProvider;
import com.devready.common.security.TokenBlacklistService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.InOrder;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceSecurityEdgeCaseTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordResetRepository passwordResetRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private TokenBlacklistService tokenBlacklistService;
    @Mock
    private JwtTokenProvider tokenProvider;

    @InjectMocks
    private AuthServiceImpl authService;

    private final UUID userId = UUID.randomUUID();

    private User userWithHash(String hash) {
        return User.builder()
                .id(userId)
                .email("candidate.google@devready.vn")
                .passwordHash(hash)
                .role(Role.CANDIDATE)
                .status(AccountStatus.ACTIVE)
                .build();
    }

    @ParameterizedTest
    @NullSource
    @ValueSource(strings = {"", "   "})
    @DisplayName("login: tài khoản không có passwordHash (Google OAuth) bị từ chối với INVALID_CREDENTIALS")
    void login_accountWithoutPasswordHash_rejected(String hash) {
        when(userRepository.findByEmail("candidate.google@devready.vn"))
                .thenReturn(Optional.of(userWithHash(hash)));

        LoginRequest request = LoginRequest.builder()
                .email(" Candidate.Google@devready.vn ")
                .password("anything")
                .build();

        BusinessException ex = assertThrows(BusinessException.class, () -> authService.login(request));

        assertEquals(ErrorCode.INVALID_CREDENTIALS, ex.getErrorCode());
        verifyNoInteractions(passwordEncoder, tokenProvider, tokenBlacklistService);
    }

    @Test
    @DisplayName("login: sai mật khẩu vẫn bị từ chối với INVALID_CREDENTIALS")
    void login_wrongPassword_rejected() {
        when(userRepository.findByEmail("candidate.google@devready.vn"))
                .thenReturn(Optional.of(userWithHash("hash")));
        when(passwordEncoder.matches("wrong", "hash")).thenReturn(false);

        LoginRequest request = LoginRequest.builder()
                .email("candidate.google@devready.vn")
                .password("wrong")
                .build();

        BusinessException ex = assertThrows(BusinessException.class, () -> authService.login(request));

        assertEquals(ErrorCode.INVALID_CREDENTIALS, ex.getErrorCode());
        verifyNoInteractions(tokenProvider, tokenBlacklistService);
    }

    @Test
    @DisplayName("resetPassword: lưu hash mới, đánh dấu token đã dùng rồi vô hiệu hóa access token cũ và refresh token")
    void resetPassword_revokesRefreshToken() {
        PasswordReset reset = PasswordReset.builder()
                .userId(userId)
                .token("reset-token")
                .expiresAt(Instant.now().plus(10, ChronoUnit.MINUTES))
                .build();
        User user = userWithHash("old-hash");
        when(passwordResetRepository.findByToken("reset-token")).thenReturn(Optional.of(reset));
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(passwordEncoder.encode("newPass123")).thenReturn("new-hash");
        when(tokenProvider.getAccessTokenExpirationMs()).thenReturn(86_400_000L);

        authService.resetPassword(ResetPasswordRequest.builder()
                .token("reset-token")
                .newPassword("newPass123")
                .build());

        assertEquals("new-hash", user.getPasswordHash());
        assertNotNull(reset.getUsedAt());

        InOrder inOrder = inOrder(userRepository, passwordResetRepository, tokenBlacklistService);
        inOrder.verify(userRepository).save(user);
        inOrder.verify(passwordResetRepository).save(reset);
        inOrder.verify(tokenBlacklistService).invalidateUserTokensBefore(eq(userId), anyLong(), eq(86_400_000L));
        inOrder.verify(tokenBlacklistService).deleteRefreshToken(userId);
    }

    @Test
    @DisplayName("resetPassword: token đã sử dụng thì từ chối, không thu hồi phiên")
    void resetPassword_usedToken_rejected() {
        PasswordReset reset = PasswordReset.builder()
                .userId(userId)
                .token("reset-token")
                .expiresAt(Instant.now().plus(10, ChronoUnit.MINUTES))
                .usedAt(Instant.now())
                .build();
        when(passwordResetRepository.findByToken("reset-token")).thenReturn(Optional.of(reset));

        BusinessException ex = assertThrows(BusinessException.class, () -> authService.resetPassword(
                ResetPasswordRequest.builder().token("reset-token").newPassword("newPass123").build()));

        assertEquals(ErrorCode.INVALID_TOKEN, ex.getErrorCode());
        verify(userRepository, never()).save(any());
        verify(tokenBlacklistService, never()).invalidateUserTokensBefore(any(), anyLong(), anyLong());
        verify(tokenBlacklistService, never()).deleteRefreshToken(any());
        verify(tokenBlacklistService, never()).saveRefreshToken(any(), anyString(), anyLong());
    }
}
