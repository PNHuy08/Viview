package com.tourbooking.application.notification;

public interface NotificationService {

    void sendVerificationEmail(String toEmail, String recipientName, String verificationLink);

    void sendPasswordChangeCode(String toEmail, String recipientName, String code, int expiryMinutes);

}
