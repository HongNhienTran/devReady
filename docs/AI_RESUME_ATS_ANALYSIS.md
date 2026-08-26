# 📄 BÁO CÁO KỸ THUẬT: PHƯƠNG PHÁP PHÂN TÍCH CV & CHẤM ĐIỂM ATS BẰNG AI
**Dự án:** devReady - AI-Powered Developer Career Platform  
**Chuyên đề:** Hệ thống trích xuất văn bản, so khớp ngữ nghĩa và tối ưu hóa hồ sơ theo chuẩn ATS  
**Tác giả:** devReady Team  

---

## 📑 MỤC LỤC
1. [Tổng Quan & Đặt Vấn Đề (Problem Statement)](#1-tổng-quan--đặt-vấn-đề)
2. [Kiến Trúc Pipeline Xử Lý CV Toàn Diện (End-to-End Pipeline)](#2-kiến-trúc-pipeline-xử-lý-cv-toàn-diện)
3. [Tầng 1: Trích Xuất & Bóc Tách Văn Bản (Apache Tika & Normalization)](#3-tầng-1-trích-xuất--bóc-tách-văn-bản)
4. [Tầng 2: So Khớp Ngữ Nghĩa & Không Gian Vector (Vector Embeddings & Semantic Search)](#4-tầng-2-so-khớp-ngữ-nghĩa--không-gian-vector)
5. [Tầng 3: Mô Hình Chấm Điểm ATS & Trọng Số Đánh Giá (ATS Scoring Rubrics)](#5-tầng-3-mô-hình-chấm-điểm-ats--trọng-số-đánh-giá)
6. [Kỹ Nghệ Prompt Đánh Giá & Ép Kiểu Đầu Ra (Structured JSON Output)](#6-kỹ-nghệ-prompt-đánh-giá--ép-kiểu-đầu-ra)
7. [Hiện Thực Hóa Mã Nguồn Backend (Java Spring AI Implementation)](#7-hiện-thực-hóa-mã-nguồn-backend)
8. [Cấu Trúc Báo Cáo Đánh Giá Trả Về (JSON Schema Output)](#8-cấu-trúc-báo-cáo-đánh-giá-trả-về)

---

## 🎯 1. TỔNG QUAN & ĐẶT VẤN ĐỀ

Trong thị trường tuyển dụng công nghệ hiện đại, hơn **75% hồ sơ ứng viên (CV)** bị loại tự động ngay từ vòng quét đầu tiên bởi các hệ thống lọc hồ sơ **ATS (Applicant Tracking System)** như Workday, Taleo, Greenhouse trước khi đến tay nhà tuyển dụng.

### ⚠️ Các Nguyên Nhân Phổ Biến Khiến CV Bị Loại:
1. **Lỗi định dạng cấu trúc**: Bố cục nhiều cột phức tạp, lồng bảng (*Nested Tables*), dùng đồ họa/icon không thể đọc thành chuỗi văn bản.
2. **Thiếu từ khóa kỹ thuật trọng tâm (*Hard Skills Gap*)**: Ứng viên có kỹ năng nhưng sử dụng cách diễn đạt không khớp với từ điển từ khóa tuyển dụng của vị trí.
3. **Thiếu số liệu định lượng kết quả (*Missing Metrics*)**: Mô tả công việc chung chung, thiếu các động từ hành động (*Action Verbs*) và con số đo lường hiệu quả.

**Giải pháp của devReady:** Xây dựng công cụ phân tích tự động kết hợp **Apache Tika + Vector Embeddings (`pgvector`) + Large Language Models (LLM)** để tái hiện chính xác bộ lọc ATS doanh nghiệp và đưa ra chỉ dẫn tối ưu hóa cụ thể cho ứng viên.

---

## 🏗️ 2. KIẾN TRÚC PIPELINE XỬ LÝ CV TOÀN DIỆN

```mermaid
flowchart TD
    subgraph Ingestion["1. Tiếp Nhận & Tiền Xử Lý File"]
        FileIn["File CV: PDF / DOCX (Tối đa 10MB)"] --> Validate["Kiểm tra MIME-type & Quét an toàn"]
        Validate --> TikaEngine["Apache Tika Parser: Bóc tách văn bản thô & Metadata"]
    end

    subgraph Segmentation["2. Phân Đoạn & Trích Xuất Thực Thể (NER)"]
        TikaEngine --> CleanText["Chuẩn hóa văn bản: Loại bỏ ký tự lạ, làm phẳng layout"]
        CleanText --> SectionSplitter["Phân đoạn chuyên mục:<br/>• Contact Info<br/>• Professional Summary<br/>• Tech Skills<br/>• Work Experience<br/>• Projects & Education"]
    end

    subgraph SemanticLayer["3. Phân Tích Ngữ Nghĩa & Vector Search"]
        SectionSplitter --> Embeddings["Embedding Model: text-embedding-3 / BGE"]
        Embeddings --> PGVector["pgvector (PostgreSQL): So khớp Cosine Similarity với JD Target"]
    end

    subgraph LLMAnalysis["4. Đánh Giá Chuyên Sâu Bằng LLM"]
        PGVector --> PromptBuilder["Spring AI Context & Prompt Construction"]
        PromptBuilder --> LLM["LLM (Ollama / OpenAI): Chấm điểm 4 tiêu chí ATS"]
    end

    subgraph OutputReport["5. Xuất Kết Quả"]
        LLM --> JSONReport["JSON Output:<br/>• Điểm ATS tổng thể (0-100)<br/>• Điểm mạnh (Strengths)<br/>• Điểm yếu (Weaknesses)<br/>• Gợi ý hành động (Actionable Suggestions)"]
    end
```

---

## ⚙️ 3. TẦNG 1: TRÍCH XUẤT & BÓC TÁCH VĂN BẢN (APACHE TIKA)

devReady sử dụng thư viện công nghiệp **Apache Tika** để đọc và trích xuất dữ liệu không phân biệt phiên bản PDF hay DOCX:

* **Xử lý Layout phức tạp**: Tika tự động chuyển đổi bố cục 2 cột (*Two-column resume layout*) thành luồng văn bản tuyến tính tuần tự hợp lý, không bị ngắt quãng câu từ giữa các cột.
* **Trích xuất Metadata**: Lấy thông tin ngày tạo, tác giả và phần mềm xuất file để kiểm tra tính hợp lệ của tài liệu.
* **Lọc bỏ nhiễu**: Loại bỏ các ký tự điều khiển ẩn (*non-printable control characters*), chuẩn hóa định dạng UTF-8.

---

## 📐 4. TẦNG 2: SO KHỚP NGỮ NGHĨA & KHÔNG GIAN VECTOR

Khác biệt hoàn toàn với các hệ thống ATS cổ điển chỉ đếm từ khóa cứng (*Exact String Matching*), devReady kết hợp **So khớp ngữ nghĩa (Semantic Similarity)**:

$$\text{Similarity}(V_{\text{CV}}, V_{\text{JD}}) = \cos(\theta) = \frac{V_{\text{CV}} \cdot V_{\text{JD}}}{\|V_{\text{CV}}\| \|V_{\text{JD}}\|}$$

### 💡 Lợi Ích Của So Khớp Ngữ Nghĩa:
* Nếu trong JD yêu cầu **"Quản trị cơ sở dữ liệu quan hệ"** và CV của ứng viên ghi **"PostgreSQL, MySQL Indexing"** $\rightarrow$ Hệ thống vẫn nhận diện độ tương đồng cao $\approx 0.88$, không đánh trượt ứng viên như các bộ lọc từ khóa truyền thống.

---

## 📊 5. TẦNG 3: MÔ HÌNH CHẤM ĐIỂM ATS & TRỌNG SỐ ĐÁNH GIÁ

Điểm số **ATS Match Score** (từ 0 đến 100) được tính toán dựa trên mô hình tổ hợp 4 thành phần trọng số:

$$\text{ATS Score} = w_1 \cdot S_{\text{format}} + w_2 \cdot S_{\text{skills}} + w_3 \cdot S_{\text{experience}} + w_4 \cdot S_{\text{impact}}$$

```
+------------------------------------+-----------+-------------------------------------------------------------+
| Tiêu Chí Đánh Giá                  | Trọng Số  | Tiêu Chuẩn Kiểm Tra Chi Tiết                                |
+------------------------------------+-----------+-------------------------------------------------------------+
| 1. Format & Parsing Compatibility  |    20%    | Độ tương thích cấu trúc phân mục (Summary, Skills, Exp...)  |
+------------------------------------+-----------+-------------------------------------------------------------+
| 2. Hard Skills & Keyword Match     |    35%    | Mật độ và độ phủ các kỹ năng công nghệ cốt lõi của vị trí   |
+------------------------------------+-----------+-------------------------------------------------------------+
| 3. Experience & Project Relevance  |    30%    | Độ khớp của dự án thực tế với cấp bậc (Intern/Fresher/Senior)|
+------------------------------------+-----------+-------------------------------------------------------------+
| 4. Action Verbs & Metrics Impact   |    15%    | Tỷ lệ câu có động từ hành động mạnh + Số liệu đo lường (%) |
+------------------------------------+-----------+-------------------------------------------------------------+
```

---

## 🤖 6. KỸ NGHỆ PROMPT ĐÁNH GIÁ & ÉP KIỂU ĐẦU RA

Spring AI áp dụng kỹ thuật **Structured Output Enforcing** để đảm bảo phản hồi của mô hình luôn tuân thủ 100% định dạng JSON của hệ thống:

### 📄 Cấu Trúc System Prompt Phân Tích CV

```text
[SYSTEM INSTRUCTION: AI ATS RESUME EVALUATION ENGINE]

BẠN LÀ CHUYÊN GIA PHÂN TÍCH ATS & TUYỂN DỤNG KỸ THUẬT CỦA NỀN TẢNG devReady.
NHIỆM VỤ CỦA BẠN LÀ ĐỐI SOÁT VĂN BẢN CV CỦA ỨNG VIÊN VỚI VỊ TRÍ ỨNG TUYỂN VÀ XUẤT ĐÁNH GIÁ.

THÔNG TIN ĐẦU VÀO:
- Vị trí mục tiêu: {targetPosition} (Ví dụ: Frontend Developer)
- Cấp bậc yêu cầu: {targetLevel} (Ví dụ: Intern / Fresher)
- Yêu cầu công nghệ: {techStack} (Ví dụ: React.js, TypeScript, Tailwind)
- Nội dung văn bản CV trích xuất:
"""
{extractedResumeText}
"""

QUY TẮC ĐÁNH GIÁ NGHIÊM NGẶT:
1. Tính điểm ATS tổng thể từ 0 đến 100 dựa trên độ tương thích thực tế.
2. Liệt kê 3-4 ĐIỂM MẠNH (Strengths) nổi bật nhất được thể hiện rõ ràng trong CV.
3. Liệt kê 2-3 ĐIỂM YẾU (Weaknesses) hoặc lỗ hổng từ khóa, định dạng khiến CV dễ bị lọc rớt.
4. Đưa ra 2-3 GỢI Ý HÀNH ĐỘNG CỤ THỂ (Actionable Suggestions) để ứng viên sửa ngay.

BẮT BUỘC TRẢ VỀ DỮ LIỆU ĐỊNH DẠNG JSON HỢP LỆ VỚI CÁC FIELD:
{
  "atsScore": number,
  "strengths": string[],
  "weaknesses": string[],
  "suggestions": string[]
}
```

---

## 💻 7. HIỆN THỰC HÓA MÃ NGUỒN BACKEND

### 7.1. Dịch Vụ Bóc Tách Văn Bản Với Apache Tika (`CvExtractionService.java`)

```java
package com.devready.resume.service;

import org.apache.tika.Tika;
import org.apache.tika.exception.TikaException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;

@Service
public class CvExtractionService {

    private final Tika tika = new Tika();

    /**
     * Bóc tách toàn bộ text từ file PDF hoặc DOCX tải lên
     */
    public String extractTextFromCv(MultipartFile file) throws IOException {
        try (InputStream inputStream = file.getInputStream()) {
            String extractedText = tika.parseToString(inputStream);
            // Chuẩn hóa và loại bỏ ký tự lạ
            return cleanExtractedText(extractedText);
        } catch (TikaException e) {
            throw new RuntimeException("Lỗi không thể bóc tách nội dung từ tệp CV: " + e.getMessage(), e);
        }
    }

    private String cleanExtractedText(String text) {
        if (text == null) return "";
        return text.replaceAll("[\\r\\n]+", "\n")
                   .replaceAll("[\\t ]+", " ")
                   .trim();
    }
}
```

### 7.2. Dịch Vụ Chấm Điểm ATS Với Spring AI (`AtsEvaluationService.java`)

```java
package com.devready.resume.service;

import com.devready.resume.dto.AtsEvaluationResultDto;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.chat.prompt.SystemPromptTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class AtsEvaluationService {

    private final ChatClient chatClient;

    public AtsEvaluationService(ChatClient.Builder chatClientBuilder) {
        this.chatClient = chatClientBuilder.build();
    }

    /**
     * Gửi nội dung CV tới LLM và nhận kết quả phân tích có cấu trúc
     */
    public AtsEvaluationResultDto evaluateResume(String resumeText, String position, String level, String techStack) {
        String systemPromptTemplate = """
            Bạn là bộ phân tích CV chuẩn ATS của devReady.
            Vị trí: {position}, Cấp bậc: {level}, Yêu cầu công nghệ: {techStack}.
            Nội dung CV:
            \"\"\"{resumeText}\"\"\"
            
            Hãy đánh giá và trả về định dạng JSON gồm các trường: atsScore, strengths, weaknesses, suggestions.
            """;

        SystemPromptTemplate template = new SystemPromptTemplate(systemPromptTemplate);
        Prompt prompt = template.create(Map.of(
                "position", position,
                "level", level,
                "techStack", techStack,
                "resumeText", resumeText
        ));

        // Ép kiểu đầu ra tự động sang Java DTO bằng Structured Output
        return chatClient.prompt(prompt)
                .call()
                .entity(AtsEvaluationResultDto.class);
    }
}
```

---

## 📋 8. CẤU TRÚC BÁO CÁO ĐÁNH GIÁ TRẢ VỀ (JSON OUTPUT)

```json
{
  "atsScore": 88,
  "matchLevel": "HIGH",
  "strengths": [
    "Cấu trúc phân mục chuẩn quốc tế, giúp bộ lọc ATS dễ dàng nhận diện kinh nghiệm.",
    "Từ khóa kỹ thuật trọng tâm đầy đủ: React Native, Expo, Redux Toolkit, REST API, TypeScript.",
    "Các dự án có số liệu định lượng kết quả thực tế (Metrics & Impact)."
  ],
  "weaknesses": [
    "Thiếu chứng chỉ Cloud liên quan (AWS Cloud Practitioner hoặc Firebase Certification).",
    "Phần mô tả kinh nghiệm viết Unit Test (Jest, Testing Library) còn ngắn gọn."
  ],
  "suggestions": [
    "Bổ sung các từ khóa ATS quan trọng: CI/CD Fastlane, Mobile Performance Optimization.",
    "Gắn liên kết GitHub hoặc Demo App Live trên App Store / Google Play để tăng độ tin cậy."
  ]
}
```

---

## 🏆 9. KẾT LUẬN & ĐIỂM SÁNG HỌC THUẬT

1. **Khắc phục nhược điểm của ATS truyền thống**: Thay vì chỉ lọc từ khóa cứng gây trượt oan ứng viên có năng lực, giải pháp tích hợp **Semantic Vector Embeddings** và **LLM Reasoning** giúp đánh giá đúng thực chất năng lực ứng viên.
2. **Khả năng mở rộng cao**: Bóc tách dạng module độc lập bên trong kiến trúc **Spring Modulith**, dễ dàng tích hợp thêm các mô hình AI mới hoặc mở rộng kiểm tra CV đa ngôn ngữ (Việt - Anh).

---

*Tài liệu kỹ thuật phân tích CV bằng AI được cập nhật ngày: 20/08/2026 bởi devReady Team.*
