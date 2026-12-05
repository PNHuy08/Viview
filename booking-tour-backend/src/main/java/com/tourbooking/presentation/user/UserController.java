package com.tourbooking.presentation.user;

import com.tourbooking.application.user.UserService;
import com.tourbooking.infrastructure.security.CustomUserDetail;
import com.tourbooking.presentation.auth.dto.response.LoginResponse;
import com.tourbooking.presentation.user.dto.request.ChangeEmailRequest;
import com.tourbooking.presentation.user.dto.request.ChangePasswordRequest;
import com.tourbooking.presentation.user.dto.request.UpdateAccountRequest;
import com.tourbooking.presentation.user.dto.response.AccountInfoResponse;
import com.tourbooking.presentation.user.dto.response.PasswordCodeSentResponse;
import com.tourbooking.shared.api.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/users/me")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping
    public ResponseEntity<ApiResponse<AccountInfoResponse>> getAccountInfo(
            @AuthenticationPrincipal CustomUserDetail user) {
        AccountInfoResponse response = userService.getAccountInfo(user.getId());

        return ResponseEntity.ok(ApiResponse.success(
                200,
                "USER_FETCHED",
                "Account information retrieved successfully",
                response));
    }

    @PutMapping
    public ResponseEntity<ApiResponse<AccountInfoResponse>> updateAccount(
            @AuthenticationPrincipal CustomUserDetail user,
            @Valid @RequestBody UpdateAccountRequest request) {
        AccountInfoResponse response = userService.updateAccount(user.getId(), request);

        return ResponseEntity.ok(ApiResponse.success(
                200,
                "USER_UPDATED",
                "Account information updated successfully",
                response));
    }

    @PutMapping(value = "/picture", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<AccountInfoResponse>> updatePicture(
            @AuthenticationPrincipal CustomUserDetail user,
            @RequestPart("file") MultipartFile file) {
        AccountInfoResponse response = userService.updatePicture(user.getId(), file);

        return ResponseEntity.ok(ApiResponse.success(
                200,
                "PICTURE_UPDATED",
                "Profile picture updated successfully",
                response));
    }

    @PutMapping("/email")
    public ResponseEntity<ApiResponse<LoginResponse>> changeEmail(
            @AuthenticationPrincipal CustomUserDetail user,
            @Valid @RequestBody ChangeEmailRequest request) {
        LoginResponse response = userService.changeEmail(user.getId(), request);

        return ResponseEntity.ok(ApiResponse.success(
                200,
                "EMAIL_UPDATED",
                "Email updated successfully",
                response));
    }

    @PostMapping("/password/verification-code")
    public ResponseEntity<ApiResponse<PasswordCodeSentResponse>> sendPasswordChangeCode(
            @AuthenticationPrincipal CustomUserDetail user) {
        PasswordCodeSentResponse response =
                userService.sendPasswordChangeCode(user.getId());

        return ResponseEntity.ok(ApiResponse.success(
                200,
                "PASSWORD_CODE_SENT",
                "Verification code sent to your email",
                response));
    }

    @PutMapping("/password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @AuthenticationPrincipal CustomUserDetail user,
            @Valid @RequestBody ChangePasswordRequest request) {
        userService.changePassword(user.getId(), request);

        return ResponseEntity.ok(ApiResponse.success(
                200,
                "PASSWORD_CHANGED_RELOGIN_REQUIRED",
                "Password changed successfully. Please login again.",
                null));
    }
}