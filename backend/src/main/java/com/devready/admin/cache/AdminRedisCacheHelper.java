package com.devready.admin.cache;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.function.Supplier;

@Slf4j
@Component
public class AdminRedisCacheHelper {

    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;

    @Autowired
    public AdminRedisCacheHelper(
            @Autowired(required = false) StringRedisTemplate redisTemplate,
            ObjectMapper objectMapper) {
        this.redisTemplate = redisTemplate;
        this.objectMapper = objectMapper;
    }

    public <T> T getOrCompute(String key, Duration ttl, Class<T> type, Supplier<T> loader) {
        if (redisTemplate != null) {
            try {
                String cached = redisTemplate.opsForValue().get(key);
                if (cached != null && !cached.isBlank()) {
                    return objectMapper.readValue(cached, type);
                }
            } catch (Exception e) {
                log.debug("[AdminCache] Bỏ qua đọc cache key={}: {}", key, e.getMessage());
            }
        }

        T fresh = loader.get();

        if (redisTemplate != null && fresh != null) {
            try {
                redisTemplate.opsForValue().set(key, objectMapper.writeValueAsString(fresh), ttl);
            } catch (Exception e) {
                log.debug("[AdminCache] Không thể ghi cache key={}: {}", key, e.getMessage());
            }
        }

        return fresh;
    }

    public <T> T getOrCompute(String key, Duration ttl, TypeReference<T> typeRef, Supplier<T> loader) {
        if (redisTemplate != null) {
            try {
                String cached = redisTemplate.opsForValue().get(key);
                if (cached != null && !cached.isBlank()) {
                    return objectMapper.readValue(cached, typeRef);
                }
            } catch (Exception e) {
                log.debug("[AdminCache] Bỏ qua đọc cache key={}: {}", key, e.getMessage());
            }
        }

        T fresh = loader.get();

        if (redisTemplate != null && fresh != null) {
            try {
                redisTemplate.opsForValue().set(key, objectMapper.writeValueAsString(fresh), ttl);
            } catch (Exception e) {
                log.debug("[AdminCache] Không thể ghi cache key={}: {}", key, e.getMessage());
            }
        }

        return fresh;
    }

    public void evict(String... keys) {
        if (redisTemplate == null || keys == null || keys.length == 0) return;
        try {
            for (String key : keys) {
                if (key != null && !key.isBlank()) {
                    redisTemplate.delete(key);
                }
            }
        } catch (Exception e) {
            log.debug("[AdminCache] Không thể xóa cache: {}", e.getMessage());
        }
    }
}
