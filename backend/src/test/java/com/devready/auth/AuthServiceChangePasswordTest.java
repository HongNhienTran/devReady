package com.devready.auth;

import com.devready.auth.dto.request.ChangePasswordRequest;
import com.devready.auth.entity.User;
import com.devready.auth.repository.UserRepository;
import com.devready.auth.service.impl.AuthServiceImpl;
import com.devready.common.enums.AccountStatus;
import com.devready.common.enums.Role;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.common.security.JwtTokenProvider;
import com.devready.common.security.TokenBlacklistService;
import com.devready.common.security.UserPrincipal;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceChangePasswordTest {

    /** Khác 24h để chắc chắn TTL lấy từ cấu hình JwtTokenProvider, không phải hằng số viết cứng. */
    private static final long ACCESS_TTL_MS = 60 * 60 * 1000L;

    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private TokenBlacklistService tokenBlacklistService;
    @Mock
    private JwtTokenProvider tokenProvider;

    @InjectMocks
    private AuthServiceImpl authService;

    private UUID userId;

    @BeforeEach
    void setUpSecurityContext() {
        userId = UUID.randomUUID();
        UserPrincipal principal = UserPrincipal.builder()
                .id(userId)
                .email("candidate@devready.vn")
                .role(Role.CANDIDATE)
                .status(AccountStatus.ACTIVE)
                .build();
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, List.of()));
    }

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    private User userWithHash(String hash) {
        return User.builder()
                .id(userId)
                .email("candidate@devready.vn")
                .passwordHash(hash)
                .role(Role.CANDIDATE)
                .status(AccountStatus.ACTIVE)
                .build();
    }

    private ChangePasswordRequest request(String current, String next) {
        return ChangePasswordRequest.builder().currentPassword(current).newPassword(next).build();
    }

    @Test
    @DisplayName("changePassword: đúng mật khẩu cũ thì lưu hash mới, vô hiệu hóa mọi token cũ và thu hồi refresh token")
    void changePassword_success() {
        User user = userWithHash("old-hash");
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("oldPass", "old-hash")).thenReturn(true);
        when(passwordEncoder.matches("newPass123", "old-hash")).thenReturn(false);
        when(passwordEncoder.encode("newPass123")).thenReturn("new-hash");
        when(tokenProvider.validateToken("current-jwt")).thenReturn(true);
        when(tokenProvider.getRemainingExpiration("current-jwt")).thenReturn(60_000L);
        when(tokenProvider.getAccessTokenExpirationMs()).thenReturn(ACCESS_TTL_MS);

        long before = System.currentTimeMillis();
        authService.changePassword(request("oldPass", "newPass123"), "Bearer current-jwt");
        long after = System.currentTimeMillis();

        assertEquals("new-hash", user.getPasswordHash());
        verify(userRepository).save(user);

        ArgumentCaptor<Long> cutoff = ArgumentCaptor.forClass(Long.class);
        verify(tokenBlacklistService).invalidateUserTokensBefore(eq(userId), cutoff.capture(), eq(ACCESS_TTL_MS));
        assertEquals(0, cutoff.getValue() % 1000, "Mốc vô hiệu hóa phải làm tròn xuống giây");
        assertTrue(cutoff.getValue() > before - 1000 && cutoff.getValue() <= after);

        verify(tokenBlacklistService).blacklistToken("current-jwt", 60_000L);
        verify(tokenBlacklistService).deleteRefreshToken(userId);
    }

    @Test
    @DisplayName("changePassword: không có access token trong header vẫn vô hiệu hóa token cũ và thu hồi refresh token")
    void changePassword_success_withoutAccessToken() {
        User user = userWithHash("old-hash");
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("oldPass", "old-hash")).thenReturn(true);
        when(passwordEncoder.matches("newPass123", "old-hash")).thenReturn(false);
        when(passwordEncoder.encode("newPass123")).thenReturn("new-hash");
        when(tokenProvider.getAccessTokenExpirationMs()).thenReturn(ACCESS_TTL_MS);

        authService.changePassword(request("oldPass", "newPass123"), null);

        verify(tokenBlacklistService).invalidateUserTokensBefore(eq(userId), anyLong(), eq(ACCESS_TTL_MS));
        verify(tokenBlacklistService).deleteRefreshToken(userId);
        verify(tokenBlacklistService, never()).blacklistToken(any(), anyLong());
        verify(tokenProvider, never()).validateToken(any());
    }

    @Test
    @DisplayName("changePassword: sai mật khẩu hiện tại thì từ chối, không lưu")
    void changePassword_wrongCurrentPassword() {
        when(userRepository.findById(userId)).thenReturn(Optional.of(userWithHash("old-hash")));
        when(passwordEncoder.matches("wrong", "old-hash")).thenReturn(false);

        BusinessException ex = assertThrows(BusinessException.class,
                () -> authService.changePassword(request("wrong", "newPass123"), "Bearer current-jwt"));

        assertEquals(ErrorCode.INVALID_INPUT, ex.getErrorCode());
        assertEquals("Mật khẩu hiện tại không chính xác.", ex.getMessage());
        verify(userRepository, never()).save(any());
        verifyNoInteractions(tokenBlacklistService);
    }

    @Test
    @DisplayName("changePassword: mật khẩu mới trùng mật khẩu hiện tại thì từ chối")
    void changePassword_sameAsCurrent() {
        when(userRepository.findById(userId)).thenReturn(Optional.of(userWithHash("old-hash")));
        when(passwordEncoder.matches("oldPass", "old-hash")).thenReturn(true);

        BusinessException ex = assertThrows(BusinessException.class,
                () -> authService.changePassword(request("oldPass", "oldPass"), "Bearer current-jwt"));

        assertEquals(ErrorCode.INVALID_INPUT, ex.getErrorCode());
        assertEquals("Mật khẩu mới không được trùng mật khẩu hiện tại.", ex.getMessage());
        verify(passwordEncoder, never()).encode(any());
        verify(userRepository, never()).save(any());
    }

    @Test
    @DisplayName("changePassword: tài khoản Google chưa có mật khẩu thì đặt mật khẩu lần đầu, không cần mật khẩu hiện tại")
    void changePassword_googleAccountWithoutPassword_setsFirstPassword() {
        User user = userWithHash(null);
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(passwordEncoder.encode("newPass123")).thenReturn("new-hash");
        when(tokenProvider.getAccessTokenExpirationMs()).thenReturn(ACCESS_TTL_MS);

        authService.changePassword(request(null, "newPass123"), null);

        assertEquals("new-hash", user.getPasswordHash());
        verify(passwordEncoder, never()).matches(any(), any());
        verify(userRepository).save(user);
        verify(tokenBlacklistService).deleteRefreshToken(userId);
    }

    @Test
    @DisplayName("changePassword: tài khoản đã có mật khẩu mà thiếu mật khẩu hiện tại thì từ chối")
    void changePassword_missingCurrentPassword() {
        when(userRepository.findById(userId)).thenReturn(Optional.of(userWithHash("old-hash")));

        BusinessException ex = assertThrows(BusinessException.class,
                () -> authService.changePassword(request(null, "newPass123"), "Bearer current-jwt"));

        assertEquals(ErrorCode.INVALID_INPUT, ex.getErrorCode());
        verify(userRepository, never()).save(any());
    }
}
