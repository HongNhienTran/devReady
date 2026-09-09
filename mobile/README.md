# devReady Mobile - Phân Hệ Learning (Expo Go)

Ứng dụng di động chuyên biệt dành cho **Ứng viên (Candidates)** thuộc hệ thống **devReady**, tập trung vào **phân hệ Learning (Học tập, Flashcard & Quizzes)**.

Ứng dụng được xây dựng trên nền tảng **React Native (Expo SDK 57)**, tương thích hoàn toàn với ứng dụng **Expo Go** trên cả iOS và Android.

---

## 📱 Các Chức Năng Chính Đã Hoàn Thiện

1. **Authentication & Token Management**:
   - Đăng nhập / Đăng ký ứng viên kết nối API Spring Boot.
   - Lưu trữ an toàn JWT `access_token` và `refresh_token` qua **Expo SecureStore**.
   - Tự động Refresh Token khi hết hạn qua Axios interceptor.
2. **Dashboard Học Tập & Theo Dõi Streak**:
   - Hiển thị chuỗi ngày học liên tục (Streak Count) và kỷ lục chuỗi.
   - Theo dõi tiến độ mục tiêu số thẻ học trong ngày.
   - Card **Thử Thách Hàng Ngày (Daily Challenge)** kết nối API `/flashcards/challenges/today`.
3. **Phiên Học Flashcard Tương Tác Cao (Study Session)**:
   - Hiệu ứng **3D Flip Card** lật thẻ mượt mà xem câu hỏi và lời giải.
   - Rung phản hồi xúc giác (**Expo Haptics**) khi lật thẻ và đánh giá.
   - Phân loại thẻ: *Chưa Thuộc (Difficult)* và *Đã Nhớ (Mastered)*.
   - Tự động lưu tiến độ dở dang và khôi phục khi quay lại học tiếp.
4. **Màn Hình Tổng Kết (Study Summary)**:
   - Thống kê chi tiết số thẻ đã học, tỷ lệ thuộc và cập nhật streak mới.
5. **Màn Hình Trắc Nghiệm (Quizzes)**:
   - Danh sách đề thi trắc nghiệm theo từng chủ đề công nghệ (JS, React, Java, Spring, DevOps...).
6. **Cấu Hình Linh Hoạt Môi Trường Expo Go**:
   - Tích hợp **ConnectionModal** cho phép nhập và test ping địa chỉ IP mạng LAN của máy tính (ví dụ: `http://192.168.1.15:8080/api/v1`) trực tiếp trên điện thoại mà không cần sửa code.

---

## 🚀 Hướng Dẫn Khởi Chạy Trên Thiết Bị Thật (Expo Go)

### Bước 1: Cài đặt ứng dụng Expo Go trên điện thoại
- **iOS**: Tải "Expo Go" trên Apple App Store.
- **Android**: Tải "Expo Go" trên Google Play Store.

### Bước 2: Khởi chạy Expo Dev Server
Mở terminal tại thư mục `mobile`:
```bash
cd mobile
npm start
```
Terminal sẽ hiển thị một mã **QR Code**.

### Bước 3: Mở ứng dụng
- **Android**: Mở app Expo Go và chọn **"Scan QR code"**.
- **iOS**: Mở ứng dụng Camera mặc định của iPhone quét mã QR, sau đó chọn mở bằng **Expo Go**.

> **Lưu ý kết nối mạng**: Máy tính (chạy Spring Boot backend) và điện thoại cần kết nối cùng một mạng WiFi. Trên màn hình Đăng nhập của app mobile, chọn **"Cấu hình IP Backend"** và nhập địa chỉ LAN IP của máy tính (ví dụ: `http://192.168.x.x:8080/api/v1`).
