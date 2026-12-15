package com.devready.common.security.impl;

import com.devready.common.security.TokenBlacklistService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Service
@RequiredArgsConstructor
public class TokenBlacklistServiceImpl implements TokenBlacklistService {

    private final StringRedisTemplate redisTemplate;

    private static final String BLACKLIST_PREFIX = "token:blacklist:";
    private static final String REFRESH_TOKEN_PREFIX = "token:refresh:";
    private static final String USER_LOCKED_PREFIX = "user:locked:";
    private static final String PWD_CHANGED_PREFIX = "pwd_changed:";

    // In-memory fallback cache when Redis is unreachable
    private final Map<String, TokenEntry> inMemoryStore = new ConcurrentHashMap<>();

    private record TokenEntry(String value, Instant expiresAt) {
        boolean isExpired() {
            return Instant.now().isAfter(expiresAt);
        }
    }

    @Override
    public void blacklistToken(String token, long expirationMs) {
        if (expirationMs > 0) {
            String key = BLACKLIST_PREFIX + token;
            try {
                if (redisTemplate != null) {
                    redisTemplate.opsForValue().set(key, "revoked", Duration.ofMillis(expirationMs));
                    log.info("Blacklisted token until expiry in {} ms", expirationMs);
                    return;
                }
            } catch (Exception e) {
                log.warn("Redis unavailable for blacklisting token, falling back to in-memory: {}", e.getMessage());
            }
            inMemoryStore.put(key, new TokenEntry("revoked", Instant.now().plusMillis(expirationMs)));
        }
    }

    @Override
    public boolean isTokenBlacklisted(String token) {
        String key = BLACKLIST_PREFIX + token;
        try {
            if (redisTemplate != null) {
                Boolean exists = redisTemplate.hasKey(key);
                if (Boolean.TRUE.equals(exists)) {
                    return true;
                }
            }
        } catch (Exception e) {
            log.warn("Redis unavailable for checking blacklist, checking in-memory fallback: {}", e.getMessage());
        }

        TokenEntry entry = inMemoryStore.get(key);
        if (entry != null) {
            if (entry.isExpired()) {
                inMemoryStore.remove(key);
                return false;
            }
            return true;
        }
        return false;
    }

    @Override
    public void saveRefreshToken(UUID userId, String refreshToken, long expirationMs) {
        String key = REFRESH_TOKEN_PREFIX + userId.toString();
        try {
            if (redisTemplate != null) {
                redisTemplate.opsForValue().set(key, refreshToken, Duration.ofMillis(expirationMs));
                return;
            }
        } catch (Exception e) {
            log.warn("Redis unavailable for saving refresh token, using in-memory fallback: {}", e.getMessage());
        }
        inMemoryStore.put(key, new TokenEntry(refreshToken, Instant.now().plusMillis(expirationMs)));
    }

    @Override
    public String getRefreshToken(UUID userId) {
        String key = REFRESH_TOKEN_PREFIX + userId.toString();
        try {
            if (redisTemplate != null) {
                String token = redisTemplate.opsForValue().get(key);
                if (token != null) {
                    return token;
                }
            }
        } catch (Exception e) {
            log.warn("Redis unavailable for retrieving refresh token, checking in-memory fallback: {}", e.getMessage());
        }

        TokenEntry entry = inMemoryStore.get(key);
        if (entry != null) {
            if (entry.isExpired()) {
                inMemoryStore.remove(key);
                return null;
            }
            return entry.value();
        }
        return null;
    }

    @Override
    public void deleteRefreshToken(UUID userId) {
        String key = REFRESH_TOKEN_PREFIX + userId.toString();
        try {
            if (redisTemplate != null) {
                redisTemplate.delete(key);
            }
        } catch (Exception e) {
            log.warn("Redis unavailable for deleting refresh token: {}", e.getMessage());
        }
        inMemoryStore.remove(key);
    }

    @Override
    public void blacklistUser(UUID userId) {
        if (userId == null) return;
        String key = USER_LOCKED_PREFIX + userId.toString();
        try {
            if (redisTemplate != null) {
                redisTemplate.opsForValue().set(key, "locked", Duration.ofDays(30));
                log.info("Blacklisted locked user ID: {}", userId);
                return;
            }
        } catch (Exception e) {
            log.warn("Redis unavailable for locking user: {}", e.getMessage());
        }
        inMemoryStore.put(key, new TokenEntry("locked", Instant.now().plus(Duration.ofDays(30))));
    }

    @Override
    public boolean isUserBlacklisted(UUID userId) {
        if (userId == null) return false;
        String key = USER_LOCKED_PREFIX + userId.toString();
        try {
            if (redisTemplate != null) {
                Boolean exists = redisTemplate.hasKey(key);
                if (Boolean.TRUE.equals(exists)) {
                    return true;
                }
            }
        } catch (Exception e) {
            log.warn("Redis unavailable for checking locked user: {}", e.getMessage());
        }

        TokenEntry entry = inMemoryStore.get(key);
        if (entry != null) {
            if (entry.isExpired()) {
                inMemoryStore.remove(key);
                return false;
            }
            return true;
        }
        return false;
    }

    @Override
    public void unblacklistUser(UUID userId) {
        if (userId == null) return;
        String key = USER_LOCKED_PREFIX + userId.toString();
        try {
            if (redisTemplate != null) {
                redisTemplate.delete(key);
                log.info("Unblacklisted user ID: {}", userId);
            }
        } catch (Exception e) {
            log.warn("Redis unavailable for unlocking user: {}", e.getMessage());
        }
        inMemoryStore.remove(key);
    }

    @Override
    public void invalidateUserTokensBefore(UUID userId, long epochMillis, long ttlMs) {
        if (userId == null || ttlMs <= 0) return;
        String key = PWD_CHANGED_PREFIX + userId;
        String value = Long.toString(epochMillis);
        try {
            if (redisTemplate != null) {
                redisTemplate.opsForValue().set(key, value, Duration.ofMillis(ttlMs));
                log.info("Invalidated access tokens issued before {} for user ID: {}", epochMillis, userId);
                return;
            }
        } catch (Exception e) {
            log.warn("Redis unavailable for invalidating user tokens, using in-memory fallback: {}", e.getMessage());
        }
        inMemoryStore.put(key, new TokenEntry(value, Instant.now().plusMillis(ttlMs)));
    }

    @Override
    public Long getTokensInvalidatedBefore(UUID userId) {
        if (userId == null) return null;
        String key = PWD_CHANGED_PREFIX + userId;
        String value = null;
        try {
            if (redisTemplate != null) {
                value = redisTemplate.opsForValue().get(key);
            }
        } catch (Exception e) {
            log.warn("Redis unavailable for checking token invalidation, checking in-memory fallback: {}", e.getMessage());
        }

        if (value == null) {
            TokenEntry entry = inMemoryStore.get(key);
            if (entry != null) {
                if (entry.isExpired()) {
                    inMemoryStore.remove(key);
                } else {
                    value = entry.value();
                }
            }
        }

        if (value == null) return null;
        try {
            return Long.parseLong(value);
        } catch (NumberFormatException e) {
            log.warn("Invalid token invalidation timestamp for user ID {}: {}", userId, value);
            return null;
        }
    }
}
