package com.tourbooking.presentation.user.dto.request;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

@JsonIgnoreProperties(ignoreUnknown = false)
public record ChangePasswordRequest(
        @NotBlank(message = "Vui lòng nhập mã xác thực")
        @Pattern(regexp = "^\\d{6}$", message = "Mã xác thực gồm 6 chữ số")
        String verificationCode,

        @NotBlank(message = "Vui lòng nhập mật khẩu hiện tại")
        String currentPassword,

        @NotBlank(message = "Vui lòng nhập mật khẩu mới")
        @Size(
                min = 8,
                max = 255,
                message = "Mật khẩu mới phải từ 8 đến 255 ký tự"
        )
        String newPassword,

        @NotBlank(message = "Vui lòng xác nhận mật khẩu mới")
        String confirmNewPassword
) {
    @AssertTrue(message = "Mật khẩu xác nhận không khớp")
    public boolean isConfirmationMatching() {
        return newPassword == null || newPassword.equals(confirmNewPassword);
    }
}