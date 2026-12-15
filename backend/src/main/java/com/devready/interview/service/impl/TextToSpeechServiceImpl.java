package com.devready.interview.service.impl;

import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.interview.service.ItSpeechNormalizer;
import com.devready.interview.service.TextToSpeechService;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ClassPathResource;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.util.DigestUtils;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.Duration;
import java.util.Base64;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;
import java.util.regex.Pattern;

@Service
@Slf4j
@RequiredArgsConstructor
public class TextToSpeechServiceImpl implements TextToSpeechService {

    private static final java.util.regex.Pattern CODE_BLOCK =
            java.util.regex.Pattern.compile("```[\\s\\S]*?```|\\{\\{code:[a-zA-Z0-9_-]+}}");

    private static final String DEFAULT_VI_VOICE = "vi-VN-HoaiMyNeural";
    private static final String DEFAULT_EN_VOICE = "en-US-AriaNeural";

    private static final Pattern VIETNAMESE_PATTERN = Pattern.compile(
            "[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]",
            Pattern.CASE_INSENSITIVE
    );

    @Autowired(required = false)
    private final StringRedisTemplate redisTemplate;

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofMillis(1200))
            .build();

    // Bộ nhớ đệm RAM L1 tự động giới hạn tối đa 100 câu gần nhất (0ms)
    private final Map<String, byte[]> audioCache = Collections.synchronizedMap(
            new LinkedHashMap<>(64, 0.75f, true) {
                @Override
                protected boolean removeEldestEntry(Map.Entry<String, byte[]> eldest) {
                    return size() > 100;
                }
            }
    );

    // Chống bắn trùng request TTS đồng thời cho cùng một câu hỏi giữa Pre-warm và Frontend
    private final Map<String, CompletableFuture<byte[]>> inFlightSyntheses = new ConcurrentHashMap<>();

    private Path scriptPath;
    private Path serverScriptPath;
    private Process serverProcess;

    @PostConstruct
    public void init() {
        try {
            // 1. Tìm script runner CLI
            Path localPath = Path.of("backend/src/main/resources/scripts/edge_tts_runner.py");
            if (Files.exists(localPath)) {
                this.scriptPath = localPath.toAbsolutePath();
            } else {
                Path altPath = Path.of("src/main/resources/scripts/edge_tts_runner.py");
                if (Files.exists(altPath)) {
                    this.scriptPath = altPath.toAbsolutePath();
                } else {
                    ClassPathResource resource = new ClassPathResource("scripts/edge_tts_runner.py");
                    if (resource.exists()) {
                        File tempFile = File.createTempFile("edge_tts_runner_", ".py");
                        tempFile.deleteOnExit();
                        try (InputStream in = resource.getInputStream()) {
                            Files.copy(in, tempFile.toPath(), StandardCopyOption.REPLACE_EXISTING);
                        }
                        this.scriptPath = tempFile.toPath().toAbsolutePath();
                    }
                }
            }
            log.info(">>> [TTS] Initialized Edge-TTS Runner at path: {}", scriptPath);

            // 2. Tìm script daemon server
            Path localServerPath = Path.of("backend/src/main/resources/scripts/edge_tts_server.py");
            if (Files.exists(localServerPath)) {
                this.serverScriptPath = localServerPath.toAbsolutePath();
            } else {
                Path altServerPath = Path.of("src/main/resources/scripts/edge_tts_server.py");
                if (Files.exists(altServerPath)) {
                    this.serverScriptPath = altServerPath.toAbsolutePath();
                }
            }

            ensureDaemonServerRunning();
        } catch (Exception e) {
            log.warn(">>> [TTS] Could not locate TTS scripts during init: {}", e.getMessage());
        }
    }

    @PreDestroy
    public void cleanup() {
        if (serverProcess != null && serverProcess.isAlive()) {
            serverProcess.destroy();
            log.info(">>> [TTS Daemon] Cleaned up daemon server process");
        }
    }

    private void ensureDaemonServerRunning() {
        try {
            HttpRequest healthReq = HttpRequest.newBuilder()
                    .uri(URI.create("http://127.0.0.1:5050/health"))
                    .timeout(Duration.ofMillis(800))
                    .GET()
                    .build();
            HttpResponse<String> resp = httpClient.send(healthReq, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() == 200) {
                log.info(">>> [TTS Daemon] Server is already active on 127.0.0.1:5050");
                return;
            }
        } catch (Exception ignored) {}

        if (serverScriptPath != null && Files.exists(serverScriptPath)) {
            try {
                ProcessBuilder pb = new ProcessBuilder("python", serverScriptPath.toString());
                pb.redirectOutput(ProcessBuilder.Redirect.DISCARD);
                pb.redirectError(ProcessBuilder.Redirect.DISCARD);
                this.serverProcess = pb.start();
                log.info(">>> [TTS Daemon] Started high-speed TTS server daemon on 127.0.0.1:5050");
            } catch (Exception ex) {
                log.warn(">>> [TTS Daemon] Could not start server daemon: {}", ex.getMessage());
            }
        }
    }

    /** Thay khối mã nguồn bằng lời nhắc ngắn: giọng đọc không đọc từng dòng code. */
    static String stripCodeBlocks(String text) {
        return CODE_BLOCK.matcher(text).replaceAll(" (xem đoạn mã trên màn hình) ").trim();
    }

    @Override
    public byte[] synthesizeSpeech(String text, String voice, String rate, String pitch) {
        if (text == null || text.isBlank()) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Văn bản cần đọc không được để trống");
        }

        // 1. Chuẩn hóa văn bản và đồng bộ khóa voice giữa Pre-warm Backend và Frontend
        String normalizedText = ItSpeechNormalizer.normalize(stripCodeBlocks(text));
        String resolvedVoice = resolveOptimalVoice(normalizedText, voice);
        String resolvedRate = (rate != null && !rate.isBlank()) ? rate.trim() : "+0%";
        String resolvedPitch = (pitch != null && !pitch.isBlank()) ? pitch.trim() : "+0Hz";

        String cacheKey = resolvedVoice + "|" + resolvedRate + "|" + resolvedPitch + "|" + normalizedText;

        // 2. Kiểm tra bộ nhớ đệm RAM L1 (tốc độ phản hồi tức thì 0ms)
        byte[] cachedAudio = audioCache.get(cacheKey);
        if (cachedAudio != null && cachedAudio.length > 0) {
            log.debug(">>> [TTS] RAM L1 Cache hit ({} bytes)", cachedAudio.length);
            return cachedAudio;
        }

        // 3. Kiểm tra bộ nhớ đệm phân tán Redis L2 (tốc độ phản hồi cực nhanh ~5ms)
        String redisKey = "tts:audio:" + DigestUtils.md5DigestAsHex(cacheKey.getBytes(StandardCharsets.UTF_8));
        if (redisTemplate != null) {
            try {
                String base64Data = redisTemplate.opsForValue().get(redisKey);
                if (base64Data != null && !base64Data.isBlank()) {
                    byte[] decoded = Base64.getDecoder().decode(base64Data);
                    audioCache.put(cacheKey, decoded);
                    log.info(">>> [TTS] Redis L2 Cache HIT for key {} ({} bytes, ~5ms)", redisKey, decoded.length);
                    return decoded;
                }
            } catch (Exception ex) {
                log.warn(">>> [TTS] Redis read warning: {}", ex.getMessage());
            }
        }

        // 4. Hợp nhất các request đang tổng hợp cùng một câu hỏi (tránh gọi trùng 2 lần vào Python)
        CompletableFuture<byte[]> existingFuture = inFlightSyntheses.get(cacheKey);
        if (existingFuture != null) {
            try {
                byte[] sharedResult = existingFuture.get(12, TimeUnit.SECONDS);
                if (sharedResult != null && sharedResult.length > 0) {
                    return sharedResult;
                }
            } catch (Exception ignored) {}
        }

        CompletableFuture<byte[]> newFuture = new CompletableFuture<>();
        CompletableFuture<byte[]> prev = inFlightSyntheses.putIfAbsent(cacheKey, newFuture);
        if (prev != null) {
            try {
                byte[] sharedResult = prev.get(12, TimeUnit.SECONDS);
                if (sharedResult != null && sharedResult.length > 0) {
                    return sharedResult;
                }
            } catch (Exception ignored) {}
        }

        try {
            // 5. Ưu tiên gọi Daemon Server trong RAM
            byte[] audioBytes = callDaemonServer(normalizedText, resolvedVoice, resolvedRate, resolvedPitch);
            if (audioBytes == null || audioBytes.length == 0) {
                audioBytes = executeEdgeTtsProcess(normalizedText, resolvedVoice, resolvedRate, resolvedPitch);
            }

            if (audioBytes != null && audioBytes.length > 0) {
                audioCache.put(cacheKey, audioBytes);

                if (redisTemplate != null) {
                    try {
                        String base64 = Base64.getEncoder().encodeToString(audioBytes);
                        redisTemplate.opsForValue().set(redisKey, base64, Duration.ofHours(24));
                        log.info(">>> [TTS] Cached audio to Redis (24h TTL) for key: {}", redisKey);
                    } catch (Exception ex) {
                        log.warn(">>> [TTS] Redis write warning: {}", ex.getMessage());
                    }
                }

                newFuture.complete(audioBytes);
                return audioBytes;
            }

            newFuture.complete(null);
            throw new BusinessException(ErrorCode.INTERNAL_SERVER_ERROR, "Không thể tổng hợp giọng đọc AI");
        } catch (Exception e) {
            newFuture.completeExceptionally(e);
            throw e;
        } finally {
            inFlightSyntheses.remove(cacheKey, newFuture);
        }
    }

    /**
     * Gọi Daemon Server chạy ngầm trong RAM để loại bỏ hoàn toàn chi phí khởi tạo tiến trình python (~0.9s)
     */
    private byte[] callDaemonServer(String text, String voice, String rate, String pitch) {
        try {
            if (serverProcess != null && !serverProcess.isAlive()) {
                ensureDaemonServerRunning();
            }
            Map<String, String> payload = Map.of(
                    "text", text,
                    "voice", voice != null ? voice : DEFAULT_VI_VOICE,
                    "rate", rate != null ? rate : "+0%",
                    "pitch", pitch != null ? pitch : "+0Hz"
            );
            String json = objectMapper.writeValueAsString(payload);
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("http://127.0.0.1:5050/tts"))
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(6))
                    .POST(HttpRequest.BodyPublishers.ofString(json, StandardCharsets.UTF_8))
                    .build();

            HttpResponse<byte[]> response = httpClient.send(request, HttpResponse.BodyHandlers.ofByteArray());
            if (response.statusCode() == 200 && response.body() != null && response.body().length > 0) {
                log.info(">>> [TTS Daemon] Ultra-fast synthesis: {} bytes (HTTP 200)", response.body().length);
                return response.body();
            }
        } catch (Exception ex) {
            log.debug(">>> [TTS Daemon] Server call bypassed, fallback to CLI: {}", ex.getMessage());
        }
        return null;
    }

    /**
     * Tự động chọn voice phù hợp và đồng nhất tên voice giữa Backend Pre-warm và Frontend
     */
    private String resolveOptimalVoice(String text, String requestedVoice) {
        if (requestedVoice != null && !requestedVoice.isBlank()) {
            String trimmed = requestedVoice.trim();
            if ("bilingual".equalsIgnoreCase(trimmed)
                    || "auto_bilingual".equalsIgnoreCase(trimmed)
                    || "default".equalsIgnoreCase(trimmed)) {
                return DEFAULT_VI_VOICE;
            }
            return trimmed;
        }
        boolean hasVietnamese = VIETNAMESE_PATTERN.matcher(text).find();
        return hasVietnamese ? DEFAULT_VI_VOICE : DEFAULT_EN_VOICE;
    }

    /**
     * Chạy runner Edge-TTS và stream trực tiếp byte qua RAM (0 disk storage)
     */
    private byte[] executeEdgeTtsProcess(String text, String voice, String rate, String pitch) {
        try {
            if (scriptPath == null || !Files.exists(scriptPath)) {
                init();
            }

            ProcessBuilder pb = new ProcessBuilder(
                    "python",
                    scriptPath.toString(),
                    voice,
                    rate,
                    pitch
            );

            Process process = pb.start();

            // Ghi text vào stdin qua UTF-8
            try (var os = process.getOutputStream()) {
                os.write(text.getBytes(StandardCharsets.UTF_8));
                os.flush();
            }

            // Đọc MP3 stream từ stdout
            ByteArrayOutputStream audioStream = new ByteArrayOutputStream();
            try (InputStream is = process.getInputStream()) {
                is.transferTo(audioStream);
            }

            boolean finished = process.waitFor(20, TimeUnit.SECONDS);
            if (!finished) {
                process.destroyForcibly();
                log.error(">>> [TTS] Process timed out after 20 seconds");
                return null;
            }

            int exitCode = process.exitValue();
            if (exitCode != 0) {
                String errorMsg = new String(process.getErrorStream().readAllBytes(), StandardCharsets.UTF_8);
                log.error(">>> [TTS] Process failed with exit code {}: {}", exitCode, errorMsg);
                return null;
            }

            byte[] bytes = audioStream.toByteArray();
            log.info(">>> [TTS] Successfully generated MP3 audio stream: {} bytes for voice: {}", bytes.length, voice);
            return bytes;
        } catch (Exception e) {
            log.error(">>> [TTS] Error executing Edge-TTS process: {}", e.getMessage(), e);
            return null;
        }
    }
}
