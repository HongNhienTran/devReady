package com.devready.common.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public enum ErrorCode {

    // Common Errors (1000 - 1999)
    INTERNAL_SERVER_ERROR(1000, "Lỗi máy chủ nội bộ", HttpStatus.INTERNAL_SERVER_ERROR),
    INVALID_INPUT(1001, "Dữ liệu đầu vào không hợp lệ", HttpStatus.BAD_REQUEST),
    RESOURCE_NOT_FOUND(1002, "Không tìm thấy tài nguyên yêu cầu", HttpStatus.NOT_FOUND),
    UNAUTHORIZED(1003, "Chưa xác thực hoặc token không hợp lệ", HttpStatus.UNAUTHORIZED),
    FORBIDDEN(1004, "Không có quyền truy cập tài nguyên này", HttpStatus.FORBIDDEN),
    RATE_LIMIT_EXCEEDED(1005, "Đã vượt quá giới hạn yêu cầu, vui lòng thử lại sau", HttpStatus.TOO_MANY_REQUESTS),
    AI_SERVICE_UNAVAILABLE(1006, "Dịch vụ AI tạm thời không khả dụng, vui lòng thử lại sau ít phút", HttpStatus.SERVICE_UNAVAILABLE),

    // Auth Errors (2000 - 2999)
    USER_ALREADY_EXISTS(2001, "Email đã được đăng ký trong hệ thống", HttpStatus.BAD_REQUEST),
    USER_NOT_FOUND(2002, "Tài khoản người dùng không tồn tại", HttpStatus.NOT_FOUND),
    INVALID_CREDENTIALS(2003, "Email hoặc mật khẩu không chính xác", HttpStatus.UNAUTHORIZED),
    ACCOUNT_LOCKED(2004, "Tài khoản của bạn đã bị khóa", HttpStatus.FORBIDDEN),
    EMAIL_NOT_VERIFIED(2005, "Email chưa được kích hoạt", HttpStatus.BAD_REQUEST),
    INVALID_TOKEN(2006, "Mã xác thực không hợp lệ hoặc đã hết hạn", HttpStatus.BAD_REQUEST),

    // Resume / CV Errors (3000 - 3999)
    CV_NOT_FOUND(3001, "Không tìm thấy hồ sơ CV", HttpStatus.NOT_FOUND),
    FILE_UPLOAD_FAILED(3002, "Tải file lên thất bại", HttpStatus.INTERNAL_SERVER_ERROR),
    INVALID_FILE_TYPE(3003, "Định dạng file không được hỗ trợ (chỉ nhận PDF hoặc DOCX)", HttpStatus.BAD_REQUEST),
    INVALID_RESUME_CONTENT(3004, "Tài liệu tải lên không đủ tiêu chuẩn của một bản CV (Hồ sơ ứng tuyển)", HttpStatus.BAD_REQUEST),
    RESUME_SCANNED_OR_IMAGE_ONLY(3005, "Tệp CV ở dạng hình ảnh hoặc scan không có lớp văn bản (Text Layer), hệ thống ATS không thể đọc được", HttpStatus.BAD_REQUEST),


    // Interview Errors (4000 - 4999)
    INTERVIEW_SESSION_NOT_FOUND(4001, "Không tìm thấy phiên phỏng vấn", HttpStatus.NOT_FOUND),
    INTERVIEW_ALREADY_FINISHED(4002, "Phiên phỏng vấn đã kết thúc", HttpStatus.BAD_REQUEST),

    // Learning Errors (5000 - 5999)
    QUIZ_NOT_FOUND(5001, "Không tìm thấy bài trắc nghiệm", HttpStatus.NOT_FOUND),
    FLASHCARD_SET_NOT_FOUND(5002, "Không tìm thấy bộ thẻ ghi nhớ", HttpStatus.NOT_FOUND);

    private final int code;
    private final String message;
    private final HttpStatus status;

    ErrorCode(int code, String message, HttpStatus status) {
        this.code = code;
        this.message = message;
        this.status = status;
    }
}
