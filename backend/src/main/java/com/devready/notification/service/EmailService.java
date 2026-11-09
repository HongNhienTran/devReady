package com.devready.notification.service;

public interface EmailService {

    void sendVerificationEmail(String toEmail, String fullName, String verificationToken);

    void sendPasswordResetEmail(String toEmail, String fullName, String resetToken);

    void sendReengagementEmail(String toEmail, String fullName, String subject, String messageContent);
}
