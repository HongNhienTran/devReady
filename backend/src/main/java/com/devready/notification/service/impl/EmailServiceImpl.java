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

    @Async
    @Override
    public void sendVerificationEmail(String toEmail, String fullName, String verificationToken) {
        String subject = "[devReady] Xác thực tài khoản của bạn";
        String verificationUrl = "http://localhost:3000/verify-email?token=" + verificationToken;

        String htmlContent = """
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; rounded: 12px;">
                    <h2 style="color: #0284c7;">Chào mừng %s đến với devReady! 🚀</h2>
                    <p style="color: #475569; font-size: 14px;">Cảm ơn bạn đã đăng ký tài khoản trên nền tảng AI Luyện Phỏng Vấn CNTT devReady.</p>
                    <p style="color: #475569; font-size: 14px;">Vui lòng nhấn vào nút bên dưới để kích hoạt tài khoản của bạn (mã có hiệu lực trong 24 giờ):</p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="%s" style="background: linear-gradient(to right, #0ea5e9, #6366f1); color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px;">Kích Hoạt Tài Khoản</a>
                    </div>
                    <p style="color: #94a3b8; font-size: 12px;">Hoặc copy đường link sau vào trình duyệt: <br/><code>%s</code></p>
                </div>
                """.formatted(fullName, verificationUrl, verificationUrl);

        log.info("\n================ [EMAIL VERIFICATION LINK] ================\nTo: {}\nLink: {}\n===========================================================", toEmail, verificationUrl);

        sendHtmlEmail(toEmail, subject, htmlContent);
    }

    @Async
    @Override
    public void sendPasswordResetEmail(String toEmail, String fullName, String resetToken) {
        String subject = "[devReady] Yêu cầu khôi phục mật khẩu";
        String resetUrl = "http://localhost:3000/reset-password?token=" + resetToken;

        String htmlContent = """
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; rounded: 12px;">
                    <h2 style="color: #0284c7;">Yêu cầu đặt lại mật khẩu devReady 🔒</h2>
                    <p style="color: #475569; font-size: 14px;">Xin chào %s, chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn.</p>
                    <p style="color: #475569; font-size: 14px;">Vui lòng nhấn vào nút bên dưới để tạo mật khẩu mới (mã có hiệu lực trong 15 phút):</p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="%s" style="background: linear-gradient(to right, #0ea5e9, #6366f1); color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px;">Đặt Lại Mật Khẩu</a>
                    </div>
                    <p style="color: #94a3b8; font-size: 12px;">Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email này.</p>
                </div>
                """.formatted(fullName, resetUrl);

        log.info("\n================ [PASSWORD RESET LINK] ================\nTo: {}\nLink: {}\n=======================================================", toEmail, resetUrl);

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
            helper.setFrom("noreply@devready.vn");
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(htmlContent, true);

            mailSender.send(message);
            log.info("Email sent successfully via SMTP to: {}", toEmail);
        } catch (Exception ex) {
            log.warn("Could not send email via SMTP. Email to: {}, Subject: {}, Error: {}", toEmail, subject, ex.getMessage());
        }
    }
}
