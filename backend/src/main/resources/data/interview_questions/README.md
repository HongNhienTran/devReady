# Thư Mục Dữ Liệu Câu Hỏi Phỏng Vấn (Interview Question Bank)

Thư mục này dùng để chứa các file JSON dữ liệu câu hỏi phỏng vấn được phân loại theo từng nhóm chuyên môn. Hệ thống Spring Boot sẽ tự động quét đệ quy toàn bộ các thư mục con và nạp câu hỏi vào CSDL `interview_question_bank`.

---

## 📁 Cấu Trúc Các Thư Mục Con:

* `frontend/`: Chứa các file câu hỏi liên quan đến HTML, CSS, JavaScript, TypeScript, React, Vue, Angular, Next.js, Web Performance, UI/UX...
* `backend/`: Chứa các file câu hỏi liên quan đến Java, Spring Boot, Node.js, Python, Golang, C#, SQL, PostgreSQL, MySQL, Redis, MongoDB, Message Queue (Kafka/RabbitMQ)...
* `fullstack/`: Chứa các file câu hỏi về Kiến trúc hệ thống Web, RESTful API, GraphQL, Microservices, Authentication/Authorization, Caching...
* `devops/`: Chứa các file câu hỏi về Docker, Kubernetes, CI/CD (GitHub Actions/GitLab CI), AWS, Cloud, Linux, Nginx, Terraform...
* `ai_data/`: Chứa các file câu hỏi về Machine Learning, Deep Learning, NLP, Computer Vision, Generative AI / LLM, Data Engineering...
* `behavioral/`: Chứa các file câu hỏi Tình huống, Văn hóa doanh nghiệp, Kỹ năng làm việc nhóm, Xử lý xung đột, Mô hình STAR...

---

## 📝 Định Dạng Chuẩn Của Mỗi File JSON:
Mỗi file JSON có thể chứa một danh sách (Array) các câu hỏi theo mẫu:

```json
[
  {
    "id": "html_q_001",
    "questionNumber": 1,
    "question": "Cascade trong CSS nghĩa là gì?",
    "answer": {
      "summary": "Cascade là thuật toán chọn ra giá trị thắng khi nhiều khai báo cùng nhắm vào một thuộc tính của một element.",
      "detail": "Thứ tự xét, từ trên xuống — dừng ngay khi phân định được:\n1. Origin + !important\n2. @layer\n3. Specificity\n4. Thứ tự xuất hiện"
    },
    "codeExamples": [
      {
        "language": "css",
        "code": "@layer reset, components;\n@layer reset { a { color: black; } }"
      }
    ],
    "category": "HTML/CSS",
    "tags": ["html", "css", "cascade"],
    "source": "https://luyenphongvan.online/c/css?level=beginner"
  }
]
```
