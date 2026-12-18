# Multi-stage Dockerfile for devReady Spring Boot Backend (Java 21 + Python Edge-TTS + ONNX)

# Stage 1: Build JAR package
FROM maven:3.9.6-eclipse-temurin-21-alpine AS builder
WORKDIR /app

# Cache dependencies
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Build application
COPY src ./src
RUN mvn clean package -DskipTests

# Stage 2: Production JRE Runtime (Ubuntu Jammy for ONNX native libs & Python Edge-TTS)
FROM eclipse-temurin:21-jre-jammy
WORKDIR /app

# Install Python 3 & edge-tts for TextToSpeechServiceImpl
RUN apt-get update && \
    apt-get install -y --no-install-recommends python3 python3-pip ca-certificates && \
    pip3 install --no-cache-dir edge-tts && \
    rm -rf /var/lib/apt/lists/*

# Add non-root user with home directory for ONNX model cache
RUN groupadd -r devready && useradd -r -g devready -m -d /home/devready devready && \
    chown -R devready:devready /app /home/devready
USER devready:devready

COPY --from=builder /app/target/*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-XX:+UseContainerSupport", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]
