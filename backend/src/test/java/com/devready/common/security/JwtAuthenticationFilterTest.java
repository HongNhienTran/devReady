package com.devready.common.security;

import com.devready.common.enums.Role;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class JwtAuthenticationFilterTest {

    private static final String SECRET = "test-secret-key-for-jwt-filter-unit-tests-0123456789";

    @Mock
    private TokenBlacklistService tokenBlacklistService;

    private JwtTokenProvider tokenProvider;
    private JwtAuthenticationFilter filter;
    private UUID userId;
    private String jwt;

    @BeforeEach
    void setUp() {
        tokenProvider = new JwtTokenProvider(SECRET, 60 * 60 * 1000L, 7 * 24 * 60 * 60 * 1000L);
        filter = new JwtAuthenticationFilter(tokenProvider, tokenBlacklistService);
        userId = UUID.randomUUID();
        jwt = tokenProvider.generateAccessToken(userId, "candidate@devready.vn", Role.CANDIDATE);
        SecurityContextHolder.clearContext();

        lenient().when(tokenBlacklistService.isTokenBlacklisted(jwt)).thenReturn(false);
        lenient().when(tokenBlacklistService.isUserBlacklisted(userId)).thenReturn(false);
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    private MockFilterChain runFilter() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/auth/me");
        request.addHeader("Authorization", "Bearer " + jwt);
        MockFilterChain chain = new MockFilterChain();
        filter.doFilter(request, new MockHttpServletResponse(), chain);
        return chain;
    }

    @Test
    @DisplayName("Token phát hành trước mốc đổi mật khẩu bị từ chối: không set SecurityContext")
    void tokenIssuedBeforeInvalidation_isRejected() throws Exception {
        long issuedAt = tokenProvider.getIssuedAtMillis(jwt);
        when(tokenBlacklistService.getTokensInvalidatedBefore(userId)).thenReturn(issuedAt + 1000);

        MockFilterChain chain = runFilter();

        assertNull(SecurityContextHolder.getContext().getAuthentication());
        assertNotNull(chain.getRequest(), "Request vẫn phải được chuyển tiếp trong filter chain");
    }

    @Test
    @DisplayName("Token phát hành đúng hoặc sau mốc đổi mật khẩu vẫn được chấp nhận")
    void tokenIssuedAtOrAfterInvalidation_isAccepted() throws Exception {
        long issuedAt = tokenProvider.getIssuedAtMillis(jwt);
        when(tokenBlacklistService.getTokensInvalidatedBefore(userId)).thenReturn(issuedAt);

        runFilter();

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        assertNotNull(auth);
        assertEquals(userId, ((UserPrincipal) auth.getPrincipal()).getId());
    }

    @Test
    @DisplayName("Không có mốc đổi mật khẩu thì token hợp lệ được chấp nhận")
    void noInvalidationMarker_isAccepted() throws Exception {
        when(tokenBlacklistService.getTokensInvalidatedBefore(userId)).thenReturn(null);

        runFilter();

        assertNotNull(SecurityContextHolder.getContext().getAuthentication());
    }

    @Test
    @DisplayName("getIssuedAtMillis trả về giá trị tròn giây theo claim iat")
    void issuedAtMillis_isWholeSeconds() {
        long issuedAt = tokenProvider.getIssuedAtMillis(jwt);
        assertEquals(0, issuedAt % 1000);
        assertTrue(Math.abs(System.currentTimeMillis() - issuedAt) < 5_000);
    }
}
