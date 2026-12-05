package com.tourbooking.infrastructure.integration.email;

import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import com.tourbooking.application.notification.NotificationService;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.web.util.HtmlUtils;

@Service
public class SmtpEmailService implements NotificationService {

    private final JavaMailSender mailSender;
    private static final String VERIFY_TEMPLATE = """
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Xác thực tài khoản</title>
</head>
<body style="margin:0;padding:0;background-color:#f3f4f6;font-family:Arial,Helvetica,sans-serif;">

  <!-- Dòng xem trước hiện cạnh tiêu đề trong hộp thư -->
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
    Xác thực tài khoản Tour Booking của bạn (hạn dùng 24 giờ).
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f3f4f6;padding:32px 12px;">
    <tr>
      <td align="center">

        <table role="presentation" width="560" cellpadding="0" cellspacing="0"
               style="max-width:560px;width:100%;background-color:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">

          <!-- Header -->
          <tr>
            <td align="center" style="background-color:#0f766e;padding:28px 24px;">
              <div style="font-size:22px;font-weight:bold;color:#ffffff;letter-spacing:0.5px;">
                ✈ Tour Booking
              </div>
            </td>
          </tr>

          <!-- Nội dung -->
          <tr>
            <td style="padding:36px 32px 12px 32px;">
              <h2 style="margin:0 0 16px 0;font-size:20px;color:#111827;">
                Xin chào {{name}},
              </h2>
              <p style="margin:0 0 12px 0;font-size:15px;line-height:24px;color:#4b5563;">
                Cảm ơn bạn đã đăng ký tài khoản tại <strong>Tour Booking</strong>.
                Chỉ còn một bước nữa là bạn có thể bắt đầu khám phá và đặt tour.
              </p>
              <p style="margin:0 0 24px 0;font-size:15px;line-height:24px;color:#4b5563;">
                Vui lòng bấm nút bên dưới để xác thực tài khoản.
              </p>
            </td>
          </tr>

          <!-- Nút -->
          <tr>
            <td align="center" style="padding:0 32px 8px 32px;">
              <a href="{{link}}"
                 style="display:inline-block;padding:14px 36px;background-color:#0f766e;color:#ffffff;
                        font-size:16px;font-weight:bold;text-decoration:none;border-radius:8px;">
                Xác thực tài khoản
              </a>
            </td>
          </tr>

          <!-- Hạn dùng -->
          <tr>
            <td align="center" style="padding:16px 32px 8px 32px;">
              <p style="margin:0;font-size:13px;color:#b45309;">
                ⏰ Liên kết có hiệu lực trong 24 giờ.
              </p>
            </td>
          </tr>

          <!-- Link dự phòng -->
          <tr>
            <td style="padding:24px 32px 8px 32px;">
              <p style="margin:0 0 6px 0;font-size:13px;color:#6b7280;">
                Nếu nút không hoạt động, hãy sao chép liên kết sau vào trình duyệt:
              </p>
              <p style="margin:0;font-size:12px;line-height:18px;word-break:break-all;color:#0f766e;">
                {{link}}
              </p>
            </td>
          </tr>

          <!-- Lưu ý -->
          <tr>
            <td style="padding:20px 32px 32px 32px;">
              <div style="border-top:1px solid #e5e7eb;padding-top:16px;font-size:13px;line-height:20px;color:#9ca3af;">
                Nếu bạn không thực hiện đăng ký này, vui lòng bỏ qua email. Tài khoản sẽ không được kích hoạt.
              </div>
            </td>
          </tr>

        </table>

        <!-- Footer -->
        <p style="margin:20px 0 0 0;font-size:12px;color:#9ca3af;text-align:center;">
          © Tour Booking. Đây là email tự động, vui lòng không trả lời.
        </p>

      </td>
    </tr>
  </table>
</body>
</html>
""";

    public SmtpEmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Override
    @Async
    public void sendVerificationEmail(String toEmail, String recipientName, String verificationLink) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(toEmail);
            helper.setSubject("Kích hoạt tài khoản - Tour Booking");

            String htmlContent = VERIFY_TEMPLATE
                    .replace("{{name}}", HtmlUtils.htmlEscape(recipientName))
                    .replace("{{link}}", verificationLink);

            helper.setText(htmlContent, true);
            mailSender.send(message);
        } catch (MessagingException e) {
            throw new RuntimeException("Gửi email thất bại", e);
        }
    }

    @Override
    @Async
    public void sendPasswordChangeCode(String toEmail, String recipientName, String code, int expiryMinutes) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(toEmail);
            helper.setSubject("Mã xác minh đổi mật khẩu - Tour Booking");

            String htmlContent = "<h3>Xin chào " + recipientName + ",</h3>"
                    + "<p>Bạn (hoặc ai đó) vừa yêu cầu đổi mật khẩu cho tài khoản Tour Booking của bạn.</p>"
                    + "<p>Mã xác minh của bạn là:</p>"
                    + "<p style=\"font-size:28px;font-weight:bold;letter-spacing:6px;color:#007bff;\">" + code + "</p>"
                    + "<p>Mã này có hiệu lực trong " + expiryMinutes + " phút.</p>"
                    + "<p>Nếu bạn không yêu cầu đổi mật khẩu, vui lòng bỏ qua email này.</p>";

            helper.setText(htmlContent, true);
            mailSender.send(message);
        } catch (MessagingException e) {
            throw new RuntimeException("Gửi email thất bại", e);
        }
    }

}
