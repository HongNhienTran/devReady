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

    @org.springframework.beans.factory.annotation.Value("${spring.mail.username:}")
    private String fromEmail;

    @org.springframework.beans.factory.annotation.Value("${app.frontend.url:http://localhost:3000}")
    private String frontendUrl;

    @Async
    @Override
    public void sendVerificationEmail(String toEmail, String fullName, String verificationToken) {
        String subject = "[devReady] Mã OTP xác thực tài khoản của bạn: " + verificationToken;
        String verificationUrl = frontendUrl + "/verify-email?token=" + verificationToken;

        String htmlContent = """
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff;">
                    <div style="text-align: center; margin-bottom: 20px;">
                        <h1 style="color: #111827; font-size: 24px; margin: 0;">dev<span style="color: #1D4ED8;">Ready</span></h1>
                    </div>
                    <h2 style="color: #0f172a; font-size: 18px;">Chào mừng %s đến với devReady! 🚀</h2>
                    <p style="color: #475569; font-size: 14px; line-height: 1.6;">Cảm ơn bạn đã đăng ký tài khoản trên nền tảng AI Luyện Phỏng Vấn CNTT devReady.</p>
                    <p style="color: #475569; font-size: 14px; line-height: 1.6;">Vui lòng nhập mã OTP gồm 6 chữ số dưới đây để kích hoạt tài khoản của bạn (mã có hiệu lực trong 15 phút):</p>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <div style="display: inline-block; background-color: #eff6ff; border: 2px dashed #3b82f6; color: #1d4ed8; font-size: 32px; font-weight: 800; letter-spacing: 8px; padding: 12px 28px; border-radius: 12px;">
                            %s
                        </div>
                    </div>
                    
                    <p style="color: #94a3b8; font-size: 12px; text-align: center;">Hoặc bấm vào đường link để xác thực nhanh: <br/><a href="%s" style="color: #2563eb;">%s</a></p>
                </div>
                """.formatted(fullName, verificationToken, verificationUrl, verificationUrl);

        log.info("\n================ [EMAIL VERIFICATION OTP CODE] ================\nTo: {}\nOTP Code: {}\nLink: {}\n===============================================================", toEmail, verificationToken, verificationUrl);

        sendHtmlEmail(toEmail, subject, htmlContent);
    }

    @Async
    @Override
    public void sendPasswordResetEmail(String toEmail, String fullName, String resetToken) {
        String subject = "[devReady] Yêu cầu khôi phục mật khẩu";
        String resetUrl = frontendUrl + "/reset-password?token=" + resetToken;

        String htmlContent = """
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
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

    @Async
    @Override
    public void sendReengagementEmail(String toEmail, String fullName, String subject, String messageContent) {
        String greetingName = (fullName != null && !fullName.isBlank()) ? fullName : "bạn";
        String actionUrl = frontendUrl + "/dashboard";

        String formattedBody = messageContent != null
                ? messageContent.replace("\n", "<br/>")
                : "";

        String htmlContent = """
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff;">
                    <div style="text-align: center; margin-bottom: 24px;">
                        <h1 style="color: #111827; font-size: 24px; margin: 0;">dev<span style="color: #1D4ED8;">Ready</span></h1>
                        <p style="color: #64748B; font-size: 13px; margin-top: 4px;">Nền tảng Luyện Phỏng Vấn AI & Đánh Giá CV ATS Công Nghệ</p>
                    </div>
                    
                    <h2 style="color: #0f172a; font-size: 18px; margin-bottom: 12px;">Xin chào %s! 👋</h2>
                    
                    <div style="color: #334155; font-size: 14px; line-height: 1.7; background-color: #f8fafc; padding: 18px; border-radius: 12px; border: 1px solid #f1f5f9; margin-bottom: 24px;">
                        %s
                    </div>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="%s" style="background-color: #2563EB; color: #ffffff; padding: 13px 28px; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 14px; display: inline-block; box-shadow: 0 4px 6px -1px rgba(37, 99, 235, 0.2);">
                            Bắt đầu trải nghiệm ngay →
                        </a>
                    </div>
                    
                    <hr style="border: none; border-top: 1px solid #f1f5f9; margin: 24px 0;" />
                    <p style="color: #94a3b8; font-size: 12px; text-align: center; margin: 0;">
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

            String senderAddress = (fromEmail != null && !fromEmail.isBlank()) ? fromEmail : "devready.contact@gmail.com";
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
