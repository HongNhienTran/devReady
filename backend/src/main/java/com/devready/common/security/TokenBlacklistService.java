package com.devready.common.security;

import java.util.UUID;

public interface TokenBlacklistService {

    void blacklistToken(String token, long expirationMs);

    boolean isTokenBlacklisted(String token);

    void saveRefreshToken(UUID userId, String refreshToken, long expirationMs);

    String getRefreshToken(UUID userId);

    void deleteRefreshToken(UUID userId);

    void blacklistUser(UUID userId);

    boolean isUserBlacklisted(UUID userId);

    void unblacklistUser(UUID userId);

    /**
     * Vô hiệu hóa mọi access token của user được phát hành trước {@code epochMillis}.
     * {@code ttlMs} nên bằng thời hạn access token: sau khoảng đó mọi token cũ đã tự hết hạn.
     */
    void invalidateUserTokensBefore(UUID userId, long epochMillis, long ttlMs);

    /**
     * Mốc thời gian (epoch millis) mà token phát hành trước đó bị coi là không hợp lệ, hoặc {@code null} nếu không có.
     */
    Long getTokensInvalidatedBefore(UUID userId);
}
