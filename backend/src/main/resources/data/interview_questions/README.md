# Thư Mục Dữ Liệu Câu Hỏi Phỏng Vấn (Interview Question Bank)

Thư mục này dùng để chứa các file JSON dữ liệu câu hỏi phỏng vấn được phân loại theo từng nhóm chuyên môn. Hệ thống Spring Boot sẽ tự động quét đệ quy toàn bộ các thư mục con và nạp câu hỏi vào CSDL `interview_question_bank`.

---

## 📁 Cấu Trúc Các Thư Mục Con:

* `FRONTEND_DEVELOPER/`: Chứa các file câu hỏi liên quan đến HTML, CSS, JavaScript, TypeScript, React, Vue, Angular, Next.js, Web Performance, UI/UX...
* `BACKEND_DEVELOPER/`: Chứa các file câu hỏi liên quan đến Java, Spring Boot, Node.js, Python, Golang, C#, SQL, PostgreSQL, MySQL, Redis, MongoDB, Message Queue (Kafka/RabbitMQ)...
* `MOBILE_DEVELOPER/`: Chứa các file câu hỏi liên quan đến Android (Kotlin), Flutter, React Native


---

## 📝 Định Dạng Chuẩn Của Mỗi File JSON:
Mỗi file JSON có thể chứa một danh sách (Array) các câu hỏi theo mẫu:

```json
[
  {
    "position": "FRONTEND_DEVELOPER",
    "level": "CƠ BẢN",
    "questionType": "TECHNICAL",
    "category": "Next.js",
    "content": "Metadata trong Next.js App Router được định nghĩa như thế nào?",
    "expectedKeywords": "Metadata API, generateMetadata, metadata export, layout, page, App Router",
    "sampleAnswer": "Metadata trong App Router là API khai báo để Next.js tự sinh các thẻ trong <head> như title, description, openGraph, robots. Bạn định nghĩa nó bằng cách export const metadata cho giá trị tĩnh hoặc export async function generateMetadata() cho giá trị động, đặt trong layout.tsx hoặc page.tsx.",
    "codeExamples": [
      {
        "language": "javascript",
        "code": "// app/blog/[slug]/page.tsx\nimport type { Metadata } from 'next';\n\n// metadata tĩnh cho segment này\n\nexport const metadata: Metadata = {\n  title: { default: 'Blog', template: '%s | Acme' },\n  description: 'Bài viết về Next.js',\n};\n\n// metadata động cho route có tham số\nexport async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {\n  const post = await fetchPost(params.slug); // fetch dữ liệu trên server\n  return {\n    title: post.title,\n    description: post.excerpt,\n    openGraph: { images: [post.coverImage] },\n  };\n}"
      }
    ],
    "references": [
      {
        "url": "https://nextjs.org/docs/app/building-your-application/optimizing/metadata",
        "label": "Next.js - Metadata"
      },
      {
        "url": "https://nextjs.org/docs/app/api-reference/functions/generate-metadata",
        "label": "Next.js - generateMetadata"
      }
    ]
  }
]
```
