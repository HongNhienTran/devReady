# Flashcard Progress - DevReady

## 1. Mục tiêu đã hoàn thành

- Kết nối danh sách flashcard set từ backend lên frontend.
- Mở màn hình học flashcard thật khi click vào một set.
- Làm đúng luồng học flashcard: start session -> rate card -> finish session.
- Chỉnh sửa giao diện học flashcard theo mockup gần nhất.
- Bổ sung trạng thái đánh dấu thẻ chưa thuộc bằng ngôi sao.
- Fix duplicate request khi mở flashcard trong môi trường dev.

---

## 2. Backend

### API đã có và được sử dụng
Đã làm các phần sau:
1. `GET /flashcards/sets`
   - Lấy danh sách bộ flashcard.
   - Trả về nội dung phân trang và thông tin trạng thái bộ thẻ.

2. `POST /flashcards/study/start`
   - Bắt đầu phiên học cho một bộ flashcard.
   - Tạo bản ghi trong bảng `flashcard_attempts`.
   - Trả về thông tin bộ thẻ kèm `attemptId` và danh sách cards.

3. `POST /flashcards/study/rate-card`
   - Đánh giá thẻ đang học.
   - Lưu trạng thái vào bảng `flashcard_attempt_items`.
   - Dữ liệu lưu gồm:
     - `attempt_id`
     - `flashcard_id`
     - `is_difficult`

4. `POST /flashcards/study/finish`
   - Kết thúc phiên học.
   - Cập nhật attempt sang trạng thái completed.

### Logic quan trọng
Chưa kiểm tra phần sau:
- `FlashcardServiceImpl.startStudySession(...)`
  - Tạo attempt mới.
  - Trả về danh sách card theo thứ tự ưu tiên khó hơn lên trước.

- `FlashcardServiceImpl.rateCard(...)`
  - Tìm attempt theo `attemptId` và `candidateId`.
  - Tạo hoặc cập nhật `FlashcardAttemptItem`.
  - `isDifficult = true` nghĩa là thẻ đang được đánh dấu là chưa thuộc.
  - `isDifficult = false` nghĩa là thẻ đã thuộc.

- `FlashcardServiceImpl.finishStudySession(...)`
  - Đánh dấu attempt là completed.
  - Tính tổng số thẻ studied, mastered, difficult.

---

## 3. Frontend

### File chính

- `src/services/flashcardService.ts`
  - Tạo API wrapper cho flashcard list, start session, rate card, finish session.

- `src/pages/FlashcardsPage.tsx`
  - Hiển thị danh sách bộ flashcard.
  - Load dữ liệu từ backend.
  - Click vào set sẽ điều hướng tới màn hình học flashcard.

- `src/pages/FlashcardStudyPage.tsx`
  - Màn hình học thẻ thực tế.
  - Load session từ backend.
  - Lật thẻ.
  - Navigation trái/phải.
  - Không wrap khi ở đầu/cuối.
  - Nút "Học xong" có confirm.
  - Ngôi sao đánh dấu thẻ chưa thuộc.

- `src/main.tsx`
  - Remove `React.StrictMode` trong môi trường dev để tránh duplicate request khi fetch data.

---

## 4. Vấn đề đã xử lý

### 4.1 Duplicate request khi mở flashcard

Nguyên nhân: React StrictMode trong dev mode gọi effect 2 lần.

Giải pháp:
- Bỏ `React.StrictMode` khỏi `src/main.tsx`.

### 4.2 Không biết thẻ nào đã đánh dấu

Giải pháp thiết kế UX:
- Dùng một icon ngôi sao ở góc trên phải của thẻ.
- Nền/đầy rỗng của ngôi sao thể hiện trạng thái:
  - rỗng = đã thuộc
  - đầy = chưa thuộc
- Dữ liệu trạng thái được giữ trong state tạm `starredMap`.

### 4.3 Nút điều hướng chồng lên thẻ

Giải pháp:
- Đưa nút trái/phải ra ngoài khung flashcard.
- Giữ thẻ ở giữa theo bố cục giống mockup.

### 4.4 Lật thẻ cần di chuyển cùng trạng thái ngôi sao

Giải pháp:
- Ngôi sao được đặt trong cùng mặt thẻ và dùng transform 3D để flip theo thẻ.

### 4.5 Dynamic filter options và UX dropdown

- Thêm API `GET /flashcards/filter-options`
  - trả về danh sách `technologies` lấy từ `flashcard_set.topic`
  - trả về danh sách `positions` lấy từ `flashcard_set.target_position`

- Frontend preload dữ liệu filter trước khi render
  - gọi API để lấy options trước
  - giữ `selectedTechs` / `selectedCareers` riêng với `filterTechOptions` / `filterCareerOptions`
  - không còn dùng giá trị hardcode trong component

- Đóng dropdown khi click ra ngoài
  - cả 2 select kỹ năng công nghệ và mục tiêu nghề nghiệp đều đóng khi click bên ngoài vùng filter
  - cải thiện UX và tránh tình trạng dropdown bị treo mở

- Dọn dẹp dữ liệu filter
  - bỏ fallback cứng trong `FlashcardFilterBar`
  - component render hoàn toàn theo dữ liệu từ backend / props

---

## 5. UX hiện tại

### Hành vi của màn hình học

- Hiển thị tiến độ: `Tiến độ: 1/2` kiểu như mockup.
- Flashcard nằm giữa màn hình.
- Nút trái/phải đặt ngoài viền thẻ.
- Có hiệu ứng flip 3D khi bấm lật thẻ.
- Có star ở góc phải trên thẻ:
  - star rỗng → đã thuộc
  - star đầy → chưa thuộc
- Mỗi khi đánh giá thẻ, frontend gửi dữ liệu về backend qua `rateCard`.
- Khi bấm "Học xong", hiện confirm và kết thúc session.
- Phím mũi tên trái/phải: chuyển thẻ trước/sau, không lặp vòng vô hạn.

---

## 6. Kết luận

Đã hoàn thành luồng flashcard từ danh sách bộ thẻ tới màn hình học, lưu đánh giá thẻ và kết thúc phiên học. Màn hình học hiện đã gần sát mockup và chức năng tương đối ổn định.
