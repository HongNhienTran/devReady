package com.devready.notification.listener;

import com.devready.auth.event.PasswordResetRequestedEvent;
import com.devready.auth.event.UserRegisteredEvent;
import com.devready.notification.service.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class AuthEventListener {

    private final EmailService emailService;

    @Async
    @EventListener
    public void handleUserRegistered(UserRegisteredEvent event) {
        if (event.verificationToken() == null || event.verificationToken().isBlank()) {
            log.info("Bỏ qua gửi email xác thực do tài khoản không yêu cầu OTP (VD: OAuth/Google): {}", event.email());
            return;
        }
        log.info("Handling UserRegisteredEvent for email: {}", event.email());
        emailService.sendVerificationEmail(event.email(), event.fullName(), event.verificationToken());
    }

    @Async
    @EventListener
    public void handlePasswordResetRequested(PasswordResetRequestedEvent event) {
        log.info("Handling PasswordResetRequestedEvent for email: {}", event.email());
        emailService.sendPasswordResetEmail(event.email(), event.fullName(), event.resetToken());
    }
}
