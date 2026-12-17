# 🚀 devReady — Hệ Thống Luyện Phỏng Vấn Thông Minh & Đánh Giá CV

<div align="center">

![devReady Logo](frontend/public/logo_devReady.svg)

**Nền tảng luyện phỏng vấn kỹ thuật có kiểm soát (Controlled Hybrid AI), phân tích CV chuẩn ATS và ôn luyện kỹ năng IT**

[![Java](https://img.shields.io/badge/Java-21%20LTS-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3.3-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Spring Modulith](https://img.shields.io/badge/Spring%20Modulith-1.2.3-6DB33F?style=for-the-badge&logo=spring&logoColor=white)](https://spring.io/projects/spring-modulith)
[![Spring AI](https://img.shields.io/badge/Spring%20AI-1.0.0--M1-6DB33F?style=for-the-badge&logo=openai&logoColor=white)](https://spring.io/projects/spring-ai)
[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5.3-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4.10-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Expo](https://img.shields.io/badge/Expo-57-000020?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16%20%2B%20pgvector-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-7--alpine-DC382D?style=for-the-badge&logo=redis&logoColor=white)](https://redis.io/)
[![MinIO](https://img.shields.io/badge/MinIO-Object%20Storage-C72E49?style=for-the-badge&logo=minio&logoColor=white)](https://min.io/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

</div>

---

## 📖 1. Giới Thiệu Dự Án

**devReady** là nền tảng toàn diện hỗ trợ sinh viên và lập trình viên IT (*Intern / Fresher *) chuẩn bị cho vòng phỏng vấn kỹ thuật thông qua mô hình **Controlled Hybrid AI** — tách biệt hoàn toàn lớp điều phối luồng & chấm điểm tất định khỏi lớp sinh văn bản của LLM nhằm hạn chế lạc đề, lặp câu hỏi và thiên lệch độ dài.

### 🌟 Các Phân Hệ Chính:
1. 🎙️ **Phỏng vấn Giả lập AI (`/interview`)**:
   - **2 chế độ:** **Text/Code Interview** (streaming qua SSE) và **Video Call** (tương tác giọng nói với trợ lý ảo **Devie** qua Edge-TTS + Energy-based VAD, kết hợp **MediaPipe Face Mesh** & **TensorFlow.js MobileNetV2** theo dõi tập trung và tác phong ngay trên trình duyệt).
   - **FSM 8 trạng thái cố định 10 câu:** `GREETING` → `WARM UP` → `TECHNICAL CORE` (5 câu) ↔ `DEEP DIVE` (đổi sang câu khó hơn khi đạt ≥ 85 điểm) → `SYSTEM SCENARIO` → `BEHAVIORAL STAR` → `WRAP UP` → `COMPLETED`.
   - **Khử trùng lặp kép:** loại câu hỏi trùng theo ngưỡng `Jaccard ≥ 0.55` hoặc `Containment ≥ 0.70`.
   - **Chấm điểm chống thiên lệch:** trọng số cố định (`50%` Kỹ thuật + `30%` Giải quyết vấn đề + `20%` Giao tiếp cho Text; `85%` Nội dung + `15%` Tác phong cho Video), giới hạn trần điểm theo độ dài và tra cứu barem đáp án chuẩn từ kho hơn `1.220` câu hỏi.
2. 📄 **Phân Tích & Tối Ưu Hóa CV Chuẩn ATS (`/resume`)**:
   - Bóc tách văn bản PDF/DOCX bằng **Apache Tika**, ẩn danh thông tin nhạy cảm (`PiiSanitizer`) trước khi gọi Cloud AI.
   - Tạo embedding **MiniLM** (ONNX trong JVM) kết hợp **`pgvector` HNSW** để so khớp ngữ nghĩa CV–JD, fallback phân loại vị trí 1-NN và gợi ý viết lại gạch đầu dòng theo công thức **Google XYZ**.
3. 📚 **Ôn Luyện Kỹ Năng (`/flashcards` & `/quizzes`) & Mobile App (`mobile/`)**:
   - Ôn tập thẻ ghi nhớ theo phiên học (`FlashcardAttempt`), lưu vị trí thẻ đang học dở và đánh dấu thẻ khó (`isDifficult`) để ôn lại tập trung.
   - Làm bài trắc nghiệm **Exam Mode** (bấm giờ) và **Practice Mode** (giải thích chi tiết), đồng bộ tiến độ giữa Web và Mobile App (Expo 57).
4. 🛠️ **Cổng Quản Trị Admin (`admin/`)**:
   - Quản lý tài khoản ứng viên, kho câu hỏi phỏng vấn, mẫu JD, kết quả đánh giá CV/phỏng vấn, bộ Flashcard, Quiz và thống kê hệ thống.

---

## 🏗️ 2. Kiến Trúc & Cấu Trúc Mã Nguồn

```text
devReady/
├── backend/       # Spring Boot 3.3.3 (Java 21, Spring Modulith, Spring AI) — Port 8080 (/api/v1)
│   └── src/main/java/com/devready/
│       ├── auth          # Xác thực JWT, Refresh Token, OTP quên mật khẩu
│       ├── candidate     # Hồ sơ ứng viên, Dashboard & Readiness (Holt's Linear Trend)
│       ├── resume        # Upload MinIO, Tika parse, ATS semantic matching
│       ├── interview     # FSM 8 trạng thái, Hybrid RAG, SSE, Edge-TTS, Scoring
│       ├── learning      # Flashcard (lưu tiến độ & thẻ khó), Quiz, Daily Challenge
│       ├── admin         # Quản trị nội dung & thống kê hệ thống
│       ├── notification  # Email SMTP (OTP, reset password)
│       ├── ai            # Multi-provider Router (Gemini -> Groq -> Ollama, Fail-Fast 503)
│       └── common        # Shared kernel, DotenvLoader, CORS, Exception handling
├── frontend/      # Candidate Web (React 18 + Vite + Tailwind CSS) — Port 3000
├── admin/         # Admin Portal (React 18 + Vite + Tailwind CSS) — Port 3001
├── mobile/        # Mobile App (Expo 57 / React Native)
├── docker/        # Docker Compose (PostgreSQL 16 + pgvector, Redis 7, MinIO, Ollama)
└── docs/          # Tài liệu hệ thống, báo cáo triển khai, kịch bản bảo vệ KLTN
```

---

## 📋 3. Yêu Cầu Môi Trường (Prerequisites)

* **Java Development Kit (JDK):** Phiên bản **21 LTS** trở lên.
* **Node.js:** Phiên bản **20.x** trở lên (kèm `npm`).
* **Python 3 + `edge-tts` (tùy chọn cho giọng đọc Devie):** `pip install edge-tts`.
* **Docker & Docker Compose:** Đã cài đặt và đang chạy Docker Desktop.
* **Ollama (tùy chọn nếu dùng Local AI dự phòng):** [ollama.ai](https://ollama.ai/).

---

## ⚡ 4. Hướng Dẫn Cài Đặt & Khởi Chạy Nhanh (Quick Start)

### 🔹 Bước 1: Clone Kho Mã Nguồn
```bash
git clone https://github.com/HongNhienTran/devReady.git
cd devReady
```

### 🔹 Bước 2: Cấu Hình Biến Môi Trường
1. **Cho hạ tầng Docker (`.env` ở thư mục gốc):**
   ```bash
   cp .env.example .env
   ```
   *(File `.env` ở thư mục gốc chỉ dùng cho `docker/docker-compose.yml` gồm PostgreSQL, Redis, MinIO, Ollama).*
2. **Cho Spring Boot Backend (`backend/.env`):**
   Tạo file `backend/.env` để cấu hình kết nối DB, `JWT_SECRET`, Mail SMTP (`MAIL_USERNAME`, `MAIL_PASSWORD`) và AI API Key (`GEMINI_API_KEY`, `GROQ_API_KEY`, `AI_ROUTE_*`).

### 🔹 Bước 3: Khởi Động Hạ Tầng (Docker Compose)
```bash
docker compose -f docker/docker-compose.yml up -d
```
*Kiểm tra trạng thái 4 container (`devready-postgres`, `devready-redis`, `devready-minio`, `devready-ollama`):*
```bash
docker ps
```

### 🔹 Bước 4: Khởi Động Backend (`http://localhost:8080/api/v1`)
```bash
cd backend
# Trên Linux/macOS:
./mvnw spring-boot:run
# Trên Windows (PowerShell/CMD):
.\mvnw.cmd spring-boot:run
```
*Backend sẽ khởi chạy tại cổng `8080`, tự động nạp `backend/.env` (lưu ý cần đứng trong thư mục `backend/` hoặc đặt Working Directory của IDE là `backend/`) và kích hoạt Flyway Migration tạo bảng cơ sở dữ liệu.*

### 🔹 Bước 5: Khởi Động Candidate Web (`http://localhost:3000`)
```bash
cd frontend
npm install
npm run dev
```

### 🔹 Bước 6: Khởi Động Admin Portal (`http://localhost:3001`)
```bash
cd admin
npm install
npm run dev
```

### 🔹 Bước 7: Khởi Động Mobile App (Tùy chọn)
```bash
cd mobile
npm install
npx expo start
```

---

## 🌐 5. Danh Sách Đường Dẫn Truy Cập Cục Bộ

| Dịch Vụ | Địa Chỉ Truy Cập (URL) |
| :--- | :--- |
| **Candidate Web (`frontend`)** | `http://localhost:3000` |
| **Admin Portal (`admin`)** | `http://localhost:3001` |
| **REST API Backend (`backend`)** | `http://localhost:8080/api/v1` |
| **Swagger UI** | `http://localhost:8080/api/v1/swagger-ui.html` |
| **MinIO Console / API** | `http://localhost:9001` / `http://localhost:9000` |
| **PostgreSQL (`pgvector`)** | `localhost:5432` |
| **Redis Cache** | `localhost:6379` |
| **Ollama Local AI API** | `http://localhost:11434` |

---

## 🧪 6. Kiểm Thử & Build

### Backend (Unit Tests & Spring Modulith Verification):
```bash
cd backend
.\mvnw.cmd test
```

### Frontend & Admin (Typecheck & Build):
```bash
cd frontend && npm run build
cd admin && npm run build
```

---

## 👥 7. Thông Tin Nhóm Thực Hiện

* **Đề tài Khóa luận Tốt nghiệp:** Xây dựng hệ thống luyện phỏng vấn thông minh (`devReady`) — Khoa Công nghệ Thông tin, Trường Đại học Công nghiệp TP.HCM (IUH).
* **Nhóm thực hiện:** **Nhóm 097**
* **Giảng viên hướng dẫn:** ThS. **Trần Thị Anh Thi**
* **Sinh viên thực hiện:**
  * **Trần Hồng Nhiên** — MSSV: `22693161`
  * **Nguyễn Ngọc Hồng Minh** — MSSV: `22690581`
* **Email liên hệ:** [devready.contact@gmail.com](mailto:devready.contact@gmail.com)
* **Repository:** [https://github.com/HongNhienTran/devReady](https://github.com/HongNhienTran/devReady)

---

<div align="center">
  <i>Developed with ❤️ by Group 097 (devReady Team) &bull; © 2026 devReady.</i>
</div>
