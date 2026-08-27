# 📚 HƯỚNG DẪN KHUÔN MẪU DỮ LIỆU & QUY TRÌNH TIỀN XỬ LÝ CHO MODULE LEARNING (devReady)

Tài liệu này quy định **Cấu trúc dữ liệu chuẩn (Schema Templates)** và **Quy trình tiền xử lý dữ liệu (Preprocessing Pipeline)** dành cho đội ngũ thu thập/cào dữ liệu (Data Scraping & Curation) trước khi nạp vào hệ thống `devReady` (Flashcards, Quizzes, Question Bank).

---

## 🎯 1. CÁC TẬP DỮ LIỆU CẦN THU THẬP

Module Learning của `devReady` bao gồm 3 phân hệ dữ liệu chính:
1. **Flashcards Data:** Các thuật ngữ công nghệ, khái niệm phỏng vấn cốt lõi, cơ chế hoạt động ngắn gọn giúp ôn tập nhanh qua Spaced Repetition.
2. **Quizzes Data:** Bộ câu hỏi trắc nghiệm đa lựa chọn (Multiple Choice Questions - MCQs) 4 phương án, có giải thích chi tiết (Explanation) và đoạn mã minh họa (Code Snippet).
3. **Interview Question Bank:** Ngân hàng câu hỏi phỏng vấn phân tầng theo vị trí & cấp bậc, kèm tiêu chí đánh giá và câu trả lời mẫu chuẩn STAR.

---

## 📋 2. KHUÔN MẪU DỮ LIỆU CHUẨN (DATA TEMPLATES)

### 2.1. Khuôn mẫu Flashcards (`flashcards_dataset.json`)

Mỗi bản ghi đại diện cho một **Bộ Flashcard (Set)** chứa danh sách các **Thẻ Flashcard**:

```json
[
  {
    "title": "Spring Boot Core & Annotations",
    "topic": "BACKEND_DEVELOPER",
    "level": "JUNIOR",
    "techStack": "Java, Spring Boot",
    "description": "Tổng hợp các annotation và khái niệm cốt lõi trong Spring Framework thường hỏi khi phỏng vấn",
    "cards": [
      {
        "term": "@Autowired vs Constructor Injection",
        "definition": "Constructor Injection được khuyến nghị vì đảm bảo tính bất biến (immutability), tránh NullPointerException khi test độc lập và phát hiện Circular Dependency ngay lúc khởi động ứng dụng.",
        "category": "Dependency Injection",
        "codeSnippet": "@Service\npublic class UserService {\n    private final UserRepository userRepo;\n    public UserService(UserRepository userRepo) {\n        this.userRepo = userRepo;\n    }\n}",
        "difficulty": "EASY",
        "tags": ["Spring Core", "IoC", "Best Practices"]
      },
      {
        "term": "@Transactional Propagation: REQUIRED vs REQUIRES_NEW",
        "definition": "REQUIRED (mặc định) sẽ tham gia vào transaction hiện tại nếu có; REQUIRES_NEW luôn tạm dừng transaction hiện tại và mở một transaction độc lập hoàn toàn mới.",
        "category": "Database & Transactions",
        "codeSnippet": null,
        "difficulty": "MEDIUM",
        "tags": ["Transaction", "ACID", "Database"]
      }
    ]
  }
]
```

---

### 2.2. Khuôn mẫu Quizzes (`quizzes_dataset.json`)

Mỗi bản ghi là một **Đề thi Quiz** hoàn chỉnh với thời lượng và danh sách câu hỏi 4 lựa chọn:

```json
[
  {
    "title": "Kiểm tra kiến thức PostgreSQL Indexing & Optimization",
    "topic": "DATA_ENGINEERING",
    "level": "MIDDLE",
    "durationMinutes": 15,
    "passScorePercentage": 70,
    "questions": [
      {
        "orderIndex": 1,
        "content": "Loại Index nào trong PostgreSQL là mặc định và phù hợp nhất cho các truy vấn so sánh bằng (=) và so sánh khoảng (<, <=, >, >=)?",
        "codeSnippet": "CREATE INDEX idx_user_created ON users (created_at);",
        "explanation": "B-Tree Index là kiểu index mặc định của PostgreSQL, cấu trúc cây cân bằng tự tối ưu tốt cho các phép toán so sánh bằng và khoảng giá trị.",
        "options": [
          { "content": "Hash Index", "isCorrect": false, "orderIndex": 1 },
          { "content": "B-Tree Index", "isCorrect": true, "orderIndex": 2 },
          { "content": "GIN Index", "isCorrect": false, "orderIndex": 3 },
          { "content": "BRIN Index", "isCorrect": false, "orderIndex": 4 }
        ]
      },
      {
        "orderIndex": 2,
        "content": "Khi thực hiện truy vấn JSONB, cấu trúc Index nào tối ưu nhất cho toán tử containment (@>)?",
        "codeSnippet": "SELECT * FROM products WHERE attributes @> '{\"color\": \"red\"}';",
        "explanation": "GIN (Generalized Inverted Index) được thiết kế chuyên biệt để đánh chỉ mục các kiểu dữ liệu phức hợp như JSONB, Array và Full-Text Search.",
        "options": [
          { "content": "B-Tree Index", "isCorrect": false, "orderIndex": 1 },
          { "content": "GIN Index (Generalized Inverted Index)", "isCorrect": true, "orderIndex": 2 },
          { "content": "GiST Index", "isCorrect": false, "orderIndex": 3 },
          { "content": "SP-GiST Index", "isCorrect": false, "orderIndex": 4 }
        ]
      }
    ]
  }
]
```

---

### 2.3. Khuôn mẫu Ngân Hàng Câu Hỏi Phỏng Vấn (`interview_questions_bank.json`)

```json
[
  {
    "position": "FRONTEND_DEVELOPER",
    "level": "JUNIOR",
    "questionType": "TECHNICAL",
    "category": "React Internals & Virtual DOM",
    "content": "Bạn hãy giải thích cơ chế hoạt động của Virtual DOM trong React và cách thức thuật toán Diffing Algorithm tối ưu hóa việc cập nhật giao diện?",
    "expectedKeywords": "Virtual DOM, Reconciliation, Diffing Algorithm, Key prop, Batching, Fiber",
    "sampleAnswer": "**Situation & Task:** Trong ứng dụng web lớn, việc thao tác trực tiếp trên Real DOM rất tốn kém chi phí tính toán layout và repaint.\n**Action:** React giải quyết bằng cách duy trì cây Virtual DOM trong bộ nhớ. Khi state thay đổi, React tạo cây mới và so sánh với cây cũ (Diffing Algorithm O(n)).\n**Result:** Chỉ những phần tử thực sự thay đổi mới được đẩy xuống Real DOM qua cơ chế batching, giúp tốc độ phản hồi đạt 60 FPS.",
    "rubrics": {
      "excellent": "Giải thích rõ Virtual DOM, Reconciliation, vai trò của keys khi render danh sách và React Fiber.",
      "good": "Nêu được khái niệm Virtual DOM và lý do tại sao không nên update trực tiếp Real DOM.",
      "poor": "Chỉ nói chung chung là render nhanh hơn mà không nêu được nguyên lý."
    }
  }
]
```

---

## ⚙️ 3. QUY TRÌNH TIỀN XỬ LÝ DỮ LIỆU (PREPROCESSING PIPELINE)

Trước khi nạp dữ liệu cào được vào database hoặc đẩy qua API, bạn phụ trách dữ liệu cần chạy qua **5 bước tiền xử lý bắt buộc** sau:

```mermaid
flowchart TD
    A["1. Dữ liệu Thô (Raw Scraped Data)"] --> B["2. Chuẩn Hóa Văn Bản (Text Normalization)"]
    B --> C["3. Loại Bỏ Trùng Lặp (Deduplication)"]
    C --> D["4. Kiểm Tra Toàn Vẹn (Quality Validation)"]
    D --> E["5. Gắn Nhãn Danh Mục (Taxonomy & Level Tagging)"]
    E --> F["6. Dữ Liệu Sạch (Clean JSON/SQL Seed Data)"]
```

---

### Bước 1: Chuẩn Hóa Văn Bản (Text Normalization & Sanitization)
- **Unicode Normalization:** Chuyển toàn bộ chuỗi tiếng Việt và tiếng Anh về dạng chuẩn **Unicode NFC** (`unicodedata.normalize('NFC', text)`).
- **Làm sạch ký tự rác:**
  - Xóa bỏ thẻ HTML rác (`<p>`, `<span>`, `<div>`, `&nbsp;`, `<br/>` thừa).
  - Chuẩn hóa khoảng trắng (`\s+` $\rightarrow$ 1 dấu cách duy nhất).
  - Cắt tỉa khoảng trắng đầu/cuối (`trim()`).
- **Chuẩn hóa Code Snippet:**
  - Định dạng chuẩn thụt đầu dòng (Indentation: 2 spaces hoặc 4 spaces đồng nhất).
  - Không nhúng markdown triple backticks ` ``` ` vào trong trường `codeSnippet` (để FE tự xử lý highlight).

---

### Bước 2: Khử Trùng Lặp (Deduplication)
- **Exact Match:** Xóa bỏ các thuật ngữ hoặc câu hỏi trùng lặp $100\%$ về mặt câu chữ (`lower(trim(question_text))`).
- **Fuzzy / Semantic Match:** Sử dụng thuật toán độ đo tương đồng Levenshtein hoặc Cosine Similarity:
  - Nếu độ tương đồng câu hỏi $> 85\%$ trong cùng một Topic $\rightarrow$ gộp hoặc chỉ giữ lại phiên bản có phần giải thích/đáp án chi tiết hơn.

---

### Bước 3: Kiểm Tra Toàn Vẹn & Tiêu Chuẩn Chất Lượng (Quality Gates)

Mỗi bản ghi phải vượt qua bảng kiểm định sau:

| Đối tượng | Quy tắc bắt buộc (Rules) | Xử lý nếu vi phạm |
| :--- | :--- | :--- |
| **Flashcard** | `term` từ 2 đến 15 từ, `definition` từ 15 đến 80 từ (ngắn gọn, cô đọng). | Viết lại định nghĩa xúc tích, không copy cả bài viết dài. |
| **Quiz** | **Chính xác 4 options** cho mỗi câu hỏi. | Nếu chỉ có 2-3 options, bổ sung phương án nhiễu hợp lý (Distractors). |
| **Quiz** | **Chính xác 1 đáp án `isCorrect: true`** và 3 đáp án `isCorrect: false`. | Loại bỏ câu nếu có 0 hoặc $\ge 2$ đáp án đúng. |
| **Quiz** | `explanation` bắt buộc không được để trống (phải giải thích tại sao đúng và tại sao các lựa chọn khác sai). | Bổ sung giải thích trước khi import. |
| **Topic / Level** | Phải thuộc danh mục hợp lệ đã quy định ở Mục 4. | Chuyển về Topic gần nhất. |

---

### Bước 4: Chuẩn Hóa Danh Mục (Taxonomy & Level Tagging)

Toàn bộ dữ liệu phải được gán đúng các giá trị Enum quy định của hệ thống `devReady`:

#### Danh mục Vị trí Tuyển dụng (`position`):
- `FRONTEND_DEVELOPER`
- `BACKEND_DEVELOPER`
- `FULLSTACK_DEVELOPER`
- `MOBILE_DEVELOPER`
- `DEVOPS_ENGINEER`
- `DATA_ENGINEER`
- `AI_ENGINEER`
- `QA_AUTOMATION`

#### Danh mục Cấp bậc (`level`):
- `INTERN`
- `FRESHER`
- `JUNIOR`
- `MIDDLE`
- `SENIOR`

#### Danh mục Loại câu hỏi (`questionType`):
- `TECHNICAL`
- `SITUATIONAL`
- `BEHAVIORAL`

---

## 🐍 4. SCRIPT PYTHON MẪU ĐỂ TIỀN XỬ LÝ & VALIDATE NHANH

Bạn có thể chuyển đoạn script Python mẫu này cho bạn trong team để chạy tự động kiểm tra và làm sạch tệp dữ liệu:

```python
import json
import re
import unicodedata

VALID_POSITIONS = {
    "FRONTEND_DEVELOPER", "BACKEND_DEVELOPER", "FULLSTACK_DEVELOPER",
    "MOBILE_DEVELOPER", "DEVOPS_ENGINEER", "DATA_ENGINEER",
    "AI_ENGINEER", "QA_AUTOMATION"
}

VALID_LEVELS = {"INTERN", "FRESHER", "JUNIOR", "MIDDLE", "SENIOR"}

def clean_text(text: str) -> str:
    if not text:
        return ""
    # 1. Normalize Unicode NFC
    text = unicodedata.normalize('NFC', text)
    # 2. Xóa thẻ HTML
    text = re.sub(r'<[^>]+>', '', text)
    # 3. Chuẩn hóa khoảng trắng
    text = re.sub(r'\s+', ' ', text)
    return text.strip()

def validate_and_clean_quizzes(input_file: str, output_file: str):
    with open(input_file, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    cleaned_quizzes = []
    seen_questions = set()

    for quiz in data:
        quiz_title = clean_text(quiz.get('title', ''))
        topic = quiz.get('topic', 'BACKEND_DEVELOPER').upper()
        level = quiz.get('level', 'JUNIOR').upper()
        
        if topic not in VALID_POSITIONS:
            topic = "BACKEND_DEVELOPER"
        if level not in VALID_LEVELS:
            level = "JUNIOR"
            
        cleaned_questions = []
        for q in quiz.get('questions', []):
            content = clean_text(q.get('content', ''))
            
            # Khử trùng lặp
            norm_key = content.lower()
            if norm_key in seen_questions or len(content) < 10:
                continue
            seen_questions.add(norm_key)

            options = q.get('options', [])
            if len(options) != 4:
                continue # Bỏ qua câu hỏi không đủ 4 lựa chọn

            correct_count = sum(1 for opt in options if opt.get('isCorrect') is True)
            if correct_count != 1:
                continue # Bắt buộc chỉ 1 đáp án đúng

            cleaned_options = []
            for idx, opt in enumerate(options, 1):
                cleaned_options.append({
                    "content": clean_text(opt.get('content', '')),
                    "isCorrect": bool(opt.get('isCorrect')),
                    "orderIndex": idx
                })

            cleaned_questions.append({
                "orderIndex": len(cleaned_questions) + 1,
                "content": content,
                "codeSnippet": q.get('codeSnippet'),
                "explanation": clean_text(q.get('explanation', '')),
                "options": cleaned_options
            })

        if cleaned_questions:
            cleaned_quizzes.append({
                "title": quiz_title,
                "topic": topic,
                "level": level,
                "durationMinutes": int(quiz.get('durationMinutes', 15)),
                "passScorePercentage": int(quiz.get('passScorePercentage', 70)),
                "questions": cleaned_questions
            })

    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(cleaned_quizzes, f, ensure_ascii=False, indent=2)
    
    print(f"✅ Đã xử lý xong: {len(cleaned_quizzes)} đề quiz hợp lệ được lưu tại {output_file}")

if __name__ == '__main__':
    # Chạy ví dụ: validate_and_clean_quizzes('raw_quizzes.json', 'clean_quizzes.json')
    pass
```

---

## 🚀 5. ĐỊNH DẠNG ĐẦU RA BÀN GIAO CHO BACKEND
Khi bạn trong team hoàn tất tiền xử lý, hãy bàn giao dưới dạng **file JSON chuẩn UTF-8** đặt tại thư mục:
- `backend/src/main/resources/data/flashcards_seed.json`
- `backend/src/main/resources/data/quizzes_seed.json`
- `backend/src/main/resources/data/interview_questions_seed.json`

Backend `devReady` sẽ có Data Seeder tự động nạp toàn bộ dữ liệu này vào database PostgreSQL khi ứng dụng khởi động!
