package com.devready.common.config;

import lombok.extern.slf4j.Slf4j;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileReader;
import java.nio.charset.StandardCharsets;

/**
 * Tiện ích tự động quét và nạp các biến môi trường từ tệp .env vào System Properties
 */
@Slf4j
public final class DotenvLoader {

    private DotenvLoader() {
    }

    public static void load() {
        File[] candidatePaths = new File[]{
                new File(".env"),
                new File("backend/.env"),
                new File("../.env"),
                new File(System.getProperty("user.dir"), ".env"),
                new File(System.getProperty("user.dir"), "backend/.env"),
                new File(System.getProperty("user.dir"), "../.env")
        };

        for (File envFile : candidatePaths) {
            if (envFile.exists() && envFile.isFile()) {
                try (BufferedReader reader = new BufferedReader(new FileReader(envFile, StandardCharsets.UTF_8))) {
                    String line;
                    int count = 0;
                    while ((line = reader.readLine()) != null) {
                        line = line.trim();
                        if (line.isEmpty() || line.startsWith("#")) {
                            continue;
                        }
                        int eqIndex = line.indexOf('=');
                        if (eqIndex > 0) {
                            String key = line.substring(0, eqIndex).trim();
                            String value = line.substring(eqIndex + 1).trim();

                            if ((value.startsWith("\"") && value.endsWith("\"")) ||
                                (value.startsWith("'") && value.endsWith("'"))) {
                                value = value.substring(1, value.length() - 1);
                            }

                            if (System.getProperty(key) == null && System.getenv(key) == null) {
                                System.setProperty(key, value);
                                count++;
                            }
                        }
                    }
                    log.info(">>> [devReady] Đã nạp thành công {} biến môi trường từ: {}", count, envFile.getAbsolutePath());
                    return;
                } catch (Exception e) {
                    log.warn(">>> [devReady] Không thể đọc tệp .env: {}", e.getMessage());
                }
            }
        }
    }
}
