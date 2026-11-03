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
}
