package com.tourbooking.presentation.user.dto.request;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.tourbooking.domain.user.Gender;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

@JsonIgnoreProperties(ignoreUnknown = false)
public record UpdateAccountRequest(
        @NotBlank(message = "Vui lòng nhập họ và tên")
        @Size(max = 255, message = "Họ và tên không được vượt quá 255 ký tự")
        String fullName,

        @NotBlank(message = "Vui lòng nhập số điện thoại")
        @Pattern(regexp = "^\\+?[0-9 ]{9,20}$", message = "Số điện thoại không hợp lệ")
        String phone,

        @Past(message = "Ngày sinh phải trước ngày hiện tại")
        LocalDate dateOfBirth,

        Gender gender,

        @Pattern(regexp = "^$|^[A-Za-z0-9]{6,20}$", message = "Số CCCD / Hộ chiếu không hợp lệ")
        String personalId,

        @Size(max = 255, message = "Địa chỉ không được vượt quá 255 ký tự")
        String address
) {
}
