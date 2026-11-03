package com.devready.notification.service.impl;

import com.devready.notification.service.EmailService;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {

    private final ObjectProvider<JavaMailSender> mailSenderProvider;

    @org.springframework.beans.factory.annotation.Value("${spring.mail.username:nguyengochongminh@gmail.com}")
    private String fromEmail;

    @org.springframework.beans.factory.annotation.Value("${app.frontend.url:http://localhost:3000}")
    private String frontendUrl;

    @Async
    @Override
    public void sendVerificationEmail(String toEmail, String fullName, String verificationToken) {
        String subject = "[devReady] Mã xác thực OTP tài khoản của bạn: " + verificationToken;
        String verificationUrl = frontendUrl + "/verify-email?token=" + verificationToken;
        String displayName = (fullName != null && !fullName.isBlank()) ? fullName : "bạn";

        String htmlContent = """
                <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 580px; margin: 0 auto; padding: 32px 24px; border: 1px solid #E2E8F0; border-radius: 16px; background-color: #FFFFFF; color: #0F172A;">
                    <div style="text-align: center; margin-bottom: 28px;">
                        <span style="font-size: 26px; font-weight: 800; letter-spacing: -0.5px; color: #0F172A;">dev<span style="color: #2563EB;">Ready</span></span>
                        <div style="font-size: 13px; color: #64748B; margin-top: 4px;">Nền tảng AI Luyện Phỏng Vấn & Đánh Giá CV</div>
                    </div>
                    
                    <h2 style="font-size: 20px; font-weight: 700; color: #0F172A; margin: 0 0 12px 0;">Chào mừng %s đến với devReady! 🚀</h2>
                    <p style="font-size: 14px; line-height: 1.6; color: #475569; margin: 0 0 20px 0;">
                        Cảm ơn bạn đã đăng ký tài khoản. Để kích hoạt và bắt đầu luyện tập phỏng vấn ngay, vui lòng xác thực địa chỉ email bằng một trong hai cách dưới đây:
                    </p>
                    
                    <!-- Cách 1: Mã OTP 6 chữ số -->
                    <div style="background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 14px; padding: 20px; text-align: center; margin-bottom: 24px;">
                        <div style="font-size: 12px; font-weight: 600; text-transform: uppercase; color: #64748B; letter-spacing: 0.5px; margin-bottom: 10px;">
                            Mã OTP xác thực 6 chữ số
                        </div>
                        <div style="display: inline-block; background-color: #EFF6FF; border: 2px dashed #3B82F6; color: #1D4ED8; font-size: 32px; font-weight: 800; letter-spacing: 8px; padding: 10px 24px; border-radius: 12px; font-family: monospace;">
                            %s
                        </div>
                        <div style="font-size: 12px; color: #94A3B8; margin-top: 10px;">
                            (Mã OTP có hiệu lực trong vòng 15 phút)
                        </div>
                    </div>
                    
                    <!-- Cách 2: Nút xác thực trực tiếp -->
                    <div style="text-align: center; margin-bottom: 28px;">
                        <div style="font-size: 13px; color: #64748B; margin-bottom: 12px;">Hoặc nhấn trực tiếp vào liên kết bên dưới để kích hoạt nhanh:</div>
                        <a href="%s" style="background-color: #2563EB; color: #FFFFFF; padding: 13px 28px; text-decoration: none; border-radius: 10px; font-weight: 600; font-size: 14px; display: inline-block; box-shadow: 0 2px 4px rgba(37, 99, 235, 0.2);">
                            Kích hoạt tài khoản ngay →
                        </a>
                    </div>
                    
                    <hr style="border: none; border-top: 1px solid #F1F5F9; margin: 24px 0;" />
                    <p style="font-size: 12px; line-height: 1.5; color: #94A3B8; text-align: center; margin: 0;">
                        Nếu bạn không thực hiện đăng ký tài khoản trên devReady, vui lòng bỏ qua email này.<br/>
                        devReady Platform • Hệ thống tự động gửi, vui lòng không phản hồi email này.
                    </p>
                </div>
                """.formatted(displayName, verificationToken, verificationUrl);

        log.info("\n================ [EMAIL VERIFICATION OTP CODE] ================\nTo: {}\nOTP Code: {}\nLink: {}\n===============================================================", toEmail, verificationToken, verificationUrl);

        sendHtmlEmail(toEmail, subject, htmlContent);
    }

    @Async
    @Override
    public void sendPasswordResetEmail(String toEmail, String fullName, String resetToken) {
        String subject = "[devReady] Yêu cầu khôi phục mật khẩu";
        String resetUrl = frontendUrl + "/reset-password?token=" + resetToken;
        String displayName = (fullName != null && !fullName.isBlank()) ? fullName : "bạn";

        String htmlContent = """
                <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 580px; margin: 0 auto; padding: 32px 24px; border: 1px solid #E2E8F0; border-radius: 16px; background-color: #FFFFFF; color: #0F172A;">
                    <div style="text-align: center; margin-bottom: 28px;">
                        <span style="font-size: 26px; font-weight: 800; letter-spacing: -0.5px; color: #0F172A;">dev<span style="color: #2563EB;">Ready</span></span>
                    </div>
                    
                    <h2 style="font-size: 20px; font-weight: 700; color: #0F172A; margin: 0 0 12px 0;">Yêu cầu đặt lại mật khẩu 🔒</h2>
                    <p style="font-size: 14px; line-height: 1.6; color: #475569; margin: 0 0 20px 0;">
                        Xin chào %s, chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản devReady của bạn.
                    </p>
                    <p style="font-size: 14px; line-height: 1.6; color: #475569; margin: 0 0 24px 0;">
                        Vui lòng nhấn vào nút bên dưới để tạo mật khẩu mới (liên kết có hiệu lực trong 15 phút):
                    </p>
                    
                    <div style="text-align: center; margin-bottom: 28px;">
                        <a href="%s" style="background-color: #2563EB; color: #FFFFFF; padding: 13px 28px; text-decoration: none; border-radius: 10px; font-weight: 600; font-size: 14px; display: inline-block; box-shadow: 0 2px 4px rgba(37, 99, 235, 0.2);">
                            Đặt lại mật khẩu
                        </a>
                    </div>
                    
                    <p style="font-size: 12px; color: #94A3B8; text-align: center;">
                        Nếu nút bấm không hoạt động, bạn có thể sao chép liên kết sau vào trình duyệt:<br/>
                        <a href="%s" style="color: #2563EB; word-break: break-all;">%s</a>
                    </p>
                    
                    <hr style="border: none; border-top: 1px solid #F1F5F9; margin: 24px 0;" />
                    <p style="font-size: 12px; line-height: 1.5; color: #94A3B8; text-align: center; margin: 0;">
                        Nếu bạn không yêu cầu đặt lại mật khẩu, bạn có thể an tâm bỏ qua email này.<br/>
                        devReady Platform • Hệ thống tự động gửi, vui lòng không phản hồi email này.
                    </p>
                </div>
                """.formatted(displayName, resetUrl, resetUrl, resetUrl);

        log.info("\n================ [PASSWORD RESET LINK] ================\nTo: {}\nLink: {}\n=======================================================", toEmail, resetUrl);

        sendHtmlEmail(toEmail, subject, htmlContent);
    }

    @Async
    @Override
    public void sendReengagementEmail(String toEmail, String fullName, String subject, String messageContent) {
        String greetingName = (fullName != null && !fullName.isBlank()) ? fullName : "bạn";
        String actionUrl = frontendUrl + "/dashboard";

        String formattedBody = messageContent != null
                ? messageContent.replace("\n", "<br/>")
                : "";

        String htmlContent = """
                <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 580px; margin: 0 auto; padding: 32px 24px; border: 1px solid #E2E8F0; border-radius: 16px; background-color: #FFFFFF; color: #0F172A;">
                    <div style="text-align: center; margin-bottom: 24px;">
                        <span style="font-size: 26px; font-weight: 800; letter-spacing: -0.5px; color: #0F172A;">dev<span style="color: #2563EB;">Ready</span></span>
                        <p style="color: #64748B; font-size: 13px; margin-top: 4px;">Nền tảng Luyện Phỏng Vấn AI & Đánh Giá CV ATS Công Nghệ</p>
                    </div>
                    
                    <h2 style="color: #0F172A; font-size: 18px; margin-bottom: 12px;">Xin chào %s! 👋</h2>
                    
                    <div style="color: #334155; font-size: 14px; line-height: 1.7; background-color: #F8FAFC; padding: 18px; border-radius: 12px; border: 1px solid #F1F5F9; margin-bottom: 24px;">
                        %s
                    </div>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="%s" style="background-color: #2563EB; color: #FFFFFF; padding: 13px 28px; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 14px; display: inline-block; box-shadow: 0 4px 6px -1px rgba(37, 99, 235, 0.2);">
                            Bắt đầu trải nghiệm ngay →
                        </a>
                    </div>
                    
                    <hr style="border: none; border-top: 1px solid #F1F5F9; margin: 24px 0;" />
                    <p style="color: #94A3B8; font-size: 12px; text-align: center; margin: 0;">
                        Bạn nhận được email này vì đã đăng ký tài khoản trên nền tảng devReady.<br/>
                        Nếu bạn không có nhu cầu nhận email này, vui lòng bỏ qua.
                    </p>
                </div>
                """.formatted(greetingName, formattedBody, actionUrl);

        log.info("\n================ [RE-ENGAGEMENT EMAIL] ================\nTo: {}\nSubject: {}\n=======================================================", toEmail, subject);

        sendHtmlEmail(toEmail, subject, htmlContent);
    }

    private void sendHtmlEmail(String toEmail, String subject, String htmlContent) {
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null) {
            log.info("No SMTP server configured. Email content simulated in console for development.");
            return;
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            String senderAddress = (fromEmail != null && !fromEmail.isBlank()) ? fromEmail : "nguyengochongminh@gmail.com";
            helper.setFrom(senderAddress, "devReady Platform");
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(htmlContent, true);

            mailSender.send(message);
            log.info(">>> [SMTP SUCCESS] Đã gửi email thành công qua SMTP tới: {}", toEmail);
        } catch (Exception ex) {
            log.warn(">>> [SMTP ERROR] Không thể gửi email qua SMTP tới: {}. Lỗi chi tiết: {}", toEmail, ex.getMessage());
        }
    }
}
