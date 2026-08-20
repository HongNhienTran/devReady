# 🚀 devReady - AI-Powered Developer Career Platform

<div align="center">

![devReady Logo](frontend/public/logo_devReady.svg)

**Nền tảng luyện phỏng vấn giả lập 1:1 và phát triển năng lực ứng viên IT ứng dụng Trí Tuệ Nhân Tạo**

[![Java](https://img.shields.io/badge/Java-21%20LTS-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3.3-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Spring Modulith](https://img.shields.io/badge/Spring%20Modulith-1.2.3-6DB33F?style=for-the-badge&logo=spring&logoColor=white)](https://spring.io/projects/spring-modulith)
[![Spring AI](https://img.shields.io/badge/Spring%20AI-1.0.0--M1-6DB33F?style=for-the-badge&logo=openai&logoColor=white)](https://spring.io/projects/spring-ai)
[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5.3-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4.10-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16--alpine-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-7--alpine-DC382D?style=for-the-badge&logo=redis&logoColor=white)](https://redis.io/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

</div>

---

## 📖 1. Giới Thiệu Dự Án

**devReady** là nền tảng toàn diện giúp sinh viên và lập trình viên IT (*Fresher / Junior*) tự tin vượt qua các vòng tuyển dụng kỹ thuật khắt khe. Dự án kết hợp công nghệ **Trí Tuệ Nhân Tạo (AI)** tiên tiến cùng linh vật **Robot Devie** để tạo ra môi trường rèn luyện thực chiến, bảo mật và tối ưu chi phí.

### 🌟 3 Trụ Cột Nghiệp Vụ Cốt Lõi:
1. 🎙️ **Phỏng vấn Giả lập 1:1 với AI Devie (`/interview`)**:
   - **Chế độ Video Call**: Bật Camera & Micro, phân tích biểu cảm, giám sát ánh mắt (*Gaze Tracking*) và góc lệch đầu (*Head Pose*) bằng **MediaPipe**, kiểm tra trang phục bằng **TensorFlow.js**, tương tác giọng nói hai chiều.
   - **Chế độ Text Chat**: Tắt Camera/Micro, bảo mật riêng tư 100%, phản hồi gõ chữ thời gian thực qua **Server-Sent Events (SSE)**.
2. 📄 **Đánh Giá & Tối Ưu Hóa CV Chuẩn ATS (`/resume`)**:
   - Bóc tách văn bản đa định dạng (PDF, DOCX) bằng **Apache Tika**.
   - So khớp ngữ nghĩa không gian vector (**`pgvector`**) với mô tả công việc (JD), khắc phục triệt để nhược điểm lọc từ khóa cứng của ATS truyền thống.
   - Chấm điểm và đưa ra gợi ý viết lại thành tích theo công thức **Google XYZ Formula**.
3. 📚 **Học Tập Thích Ứng & Rèn Luyện Kỹ Năng (`/flashcards` & `/quizzes`)**:
   - Ôn tập thuật ngữ chuyên ngành với giải thuật lặp lại ngắt quãng **SuperMemo SM-2**.
   - Thi trắc nghiệm với 2 chế độ: **Chế độ bài thi bấm giờ (Exam Mode)** & **Chế độ luyện từng câu có AI giải thích (Practice Mode)**.

---

## 🏗️ 2. Kiến Trúc Kỹ Thuật

```
+-----------------------------------------------------------------------------------+
|                            REACT 18 + VITE + TAILWIND                             |
|       (UI Lobby, MediaPipe Vision, Web Speech API, SSE Typewriter Streaming)      |
+-----------------------------------------+-----------------------------------------+
                                          | REST API / SSE Streams
+-----------------------------------------v-----------------------------------------+
|                  SPRING BOOT 3.3.3 (MODULAR MONOLITH - JAVA 21)                   |
|  +-------------------+  +--------------------+  +-------------------------------+ |
|  |    Auth Module    |  |  Candidate Module  |  |         Resume Module         | |
|  | (JWT, OTP, Redis) |  | (Profile, Target)  |  |    (Apache Tika, ATS Match)   | |
|  +-------------------+  +--------------------+  +-------------------------------+ |
|  +-------------------+  +--------------------+  +-------------------------------+ |
|  | Interview Module  |  |  Learning Module   |  |       AI Gateway Module       | |
|  | (Devie FSM, STAR) |  |   (SM-2, Quizzes)  |  |  (Spring AI, Local/Cloud RAG) | |
|  +-------------------+  +--------------------+  +-------------------------------+ |
+--------------------+---------------------+--------------------+-------------------+
                     |                     |                    |
             +-------v-------+     +-------v-------+    +-------v-------+
             | PostgreSQL 16 |     |    Redis 7    |    |  Ollama / AI  |
             |  (+ pgvector) |     | (Token/Cache) |    |  (Local Q4)   |
             +---------------+     +---------------+    +---------------+
```

---

## 📋 3. Yêu Cầu Môi Trường (Prerequisites)

Trước khi cài đặt, hãy đảm bảo máy tính của bạn đã cài đặt các công cụ sau:
* **Java Development Kit (JDK):** Phiên bản **21 LTS** trở lên.
* **Node.js:** Phiên bản **20.x** hoặc **22 LTS** (kèm `npm 10.x`).
* **Docker & Docker Compose:** Đã cài đặt và đang chạy Docker Desktop.
* **Ollama (Tùy chọn nếu chạy Local AI):** [Tải tại ollama.ai](https://ollama.ai/).

---

## ⚡ 4. Hướng Dẫn Cài Đặt & Khởi Chạy Nhanh (Quick Start)

### 🔹 Bước 1: Clone Kho Mã Nguồn
```bash
git clone https://github.com/HongNhienTran/devReady.git
cd devReady
```

### 🔹 Bước 2: Cấu Hình Biến Môi Trường
Sao chép tệp mẫu cấu hình sang tệp `.env`:
```bash
cp .env.example .env
```
*(Bạn có thể mở tệp `.env` để điều chỉnh thông số Mail SMTP, Google OAuth2 hoặc OpenAI/Gemini API Key nếu cần).*

---

### 🔹 Bước 3: Khởi Động Hạ Tầng Cơ Sở Dữ Liệu & Dịch Vụ (Docker)
Chạy lệnh Docker Compose để khởi chạy **PostgreSQL (pgvector)**, **Redis**, **MinIO** và **Ollama**:
```bash
docker-compose -f docker/docker-compose.yml up -d
```
*Kiểm tra trạng thái container:*
```bash
docker ps
```

---

### 🔹 Bước 4: Khởi Động Backend (Spring Boot 3.3.3)
Mở cửa sổ dòng lệnh thứ nhất:
```bash
cd backend
# Trên Linux/macOS:
./mvnw spring-boot:run
# Trên Windows (PowerShell/CMD):
.\mvnw.cmd spring-boot:run
```
*Backend sẽ khởi chạy tại cổng `8080` và tự động kích hoạt Flyway Migration tạo bảng cơ sở dữ liệu.*

---

### 🔹 Bước 5: Khởi Động Frontend (React 18 + Vite)
Mở cửa sổ dòng lệnh thứ hai:
```bash
cd frontend
npm install
npm run dev
```
*Giao diện người dùng sẽ chạy tại: `http://localhost:5173`.*

---

### 🔹 Bước 6: Tải Mô Hình AI Cục Bộ (Ollama Local LLM)
Để trợ lý Devie và bộ đánh giá CV hoạt động với Local LLM (chi phí 0đ):
```bash
# Tải mô hình ngôn ngữ Llama 3.1 hoặc Qwen 2.5
ollama pull llama3.1
ollama pull qwen2.5
```

---

## 🌐 5. Danh Sách Đường Dẫn Truy Cập Dịch Vụ

| Dịch Vụ | Địa Chỉ Truy Cập (URL) |
| :--- | :--- |
| **Giao Diện Web (Frontend)** | `http://localhost:5173` |
| **REST API Backend** | `http://localhost:8080/api/v1` |
| **Tài Liệu Swagger UI** | `http://localhost:8080/swagger-ui.html` |
| **MinIO Object Storage Console** | `http://localhost:9001` |
| **PostgreSQL Database** | `localhost:5432` |
| **Redis Cache** | `localhost:6379` |
| **Ollama Local AI API** | `http://localhost:11434` |

---

## 🧪 6. Chạy Kiểm Thử (Testing & CI/CD)

### Kiểm thử Backend (Spring Modulith Verification & Unit Tests):
```bash
cd backend
.\mvnw.cmd test
```

### Kiểm thử & Build Frontend:
```bash
cd frontend
npm run build
```

---

## 👥 7. Thông Tin Đội Ngũ & Liên Hệ

* **Tên Dự Án:** devReady Platform (Đề tài Khóa luận tốt nghiệp CNTT)
* **Đội Ngũ Thực Hiện:** **devReady Team**
* **Email Liên Hệ:** [devready.contact@gmail.com](mailto:devready.contact@gmail.com)
* **Website:** [https://github.com/HongNhienTran/devReady](https://github.com/HongNhienTran/devReady)

---

<div align="center">
  <i>Developed with ❤️ by devReady Team &bull; © 2026 devReady. All rights reserved.</i>
</div>
