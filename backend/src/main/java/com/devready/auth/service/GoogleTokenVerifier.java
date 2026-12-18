package com.devready.auth.service;

import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

/**
 * Xác thực Google ID token qua endpoint tokeninfo của Google.
 * Google kiểm tra chữ ký và hạn token, phía ta kiểm tra thêm audience và email_verified.
 */
@Slf4j
@Component
public class GoogleTokenVerifier {

    private static final String TOKEN_INFO_URL = "https://oauth2.googleapis.com/tokeninfo?id_token=";

    private final String clientId;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .build();

    public GoogleTokenVerifier(@Value("${google.client-id:}") String clientId) {
        this.clientId = clientId;
    }

    public record GoogleProfile(String email, String name) {}

    public GoogleProfile verify(String idToken) {
        if (clientId == null || clientId.isBlank()) {
            throw new BusinessException(ErrorCode.UNAUTHORIZED, "Máy chủ chưa cấu hình GOOGLE_CLIENT_ID.");
        }
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(TOKEN_INFO_URL + URLEncoder.encode(idToken, StandardCharsets.UTF_8)))
                    .timeout(Duration.ofSeconds(8))
                    .GET()
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200) {
                throw new BusinessException(ErrorCode.UNAUTHORIZED, "Google ID token không hợp lệ hoặc đã hết hạn.");
            }
            JsonNode node = objectMapper.readTree(response.body());
            if (!clientId.equals(node.path("aud").asText())) {
                throw new BusinessException(ErrorCode.UNAUTHORIZED, "Google ID token không dành cho ứng dụng này.");
            }
            if (!"true".equals(node.path("email_verified").asText())) {
                throw new BusinessException(ErrorCode.UNAUTHORIZED, "Email Google chưa được xác minh.");
            }
            String email = node.path("email").asText("").toLowerCase().trim();
            if (email.isEmpty()) {
                throw new BusinessException(ErrorCode.UNAUTHORIZED, "Google ID token không chứa email.");
            }
            String name = node.path("name").asText("");
            return new GoogleProfile(email, name.isBlank() ? email.substring(0, email.indexOf('@')) : name);
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            log.error("Không thể xác thực Google ID token", e);
            throw new BusinessException(ErrorCode.UNAUTHORIZED, "Không thể xác thực với Google, vui lòng thử lại.");
        }
    }
}
