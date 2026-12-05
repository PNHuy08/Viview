package com.tourbooking.presentation.auth;

import com.tourbooking.application.user.UserService;
import com.tourbooking.presentation.auth.dto.request.ForgotPasswordRequest;
import com.tourbooking.presentation.auth.dto.request.LoginRequest;
import com.tourbooking.presentation.auth.dto.request.LogoutRequest;
import com.tourbooking.presentation.auth.dto.request.RefreshTokenRequest;
import com.tourbooking.presentation.auth.dto.request.RegisterRequest;
import com.tourbooking.presentation.auth.dto.request.ResendVerificationRequest;
import com.tourbooking.presentation.auth.dto.request.ResetPasswordRequest;
import com.tourbooking.presentation.auth.dto.response.LoginResponse;
import com.tourbooking.presentation.auth.dto.response.RegisterResponse;
import com.tourbooking.presentation.user.dto.response.AuthenticationResponse;
import com.tourbooking.shared.api.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<RegisterResponse>> register(
            @Valid @RequestBody RegisterRequest request) {

        RegisterResponse response = userService.register(request);

        return ResponseEntity.created(URI.create("/api/users/" + response.id()))
                .body(ApiResponse.success(
                        201,
                        "USER_CREATED",
                        "User registered successfully",
                        response
                ));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(
            @Valid @RequestBody LoginRequest request) {

        LoginResponse response = userService.login(request);

        return ResponseEntity.ok(
                ApiResponse.success(
                        200,
                        "LOGIN_SUCCESS",
                        "Login successfully",
                        response
                )
        );
    }

    @PostMapping("/refresh-token")
    public ResponseEntity<ApiResponse<LoginResponse>> refreshToken(
            @Valid @RequestBody RefreshTokenRequest request) {

        LoginResponse response = userService.refreshToken(request.refreshToken());

        return ResponseEntity.ok(
                ApiResponse.success(
                        200,
                        "TOKEN_REFRESHED",
                        "Token refreshed successfully",
                        response
                )
        );
    }

    @GetMapping("/verify-email")
    public ResponseEntity<ApiResponse<LoginResponse>> verifyEmail(
            @RequestParam("token") String token) {

        LoginResponse response = userService.verifyEmail(token);

        return ResponseEntity.ok(
                ApiResponse.success(
                        200,
                        "EMAIL_VERIFIED",
                        "Kích hoạt tài khoản thành công!",
                        response
                )
        );
    }

    @PostMapping("/resend-verification")
    public ResponseEntity<ApiResponse<Void>> resendVerification(
            @Valid @RequestBody ResendVerificationRequest request) {

        userService.resendVerificationEmail(request.email());

        return ResponseEntity.ok(
                ApiResponse.success(
                        200,
                        "VERIFICATION_EMAIL_RESENT",
                        "Email xác thực đã được gửi lại thành công.",
                        null
                )
        );
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(
            @Valid @RequestBody LogoutRequest request) {

        userService.logout(request.refreshToken());

        return ResponseEntity.ok(
                ApiResponse.success(
                        200,
                        "LOGOUT_SUCCESS",
                        "Logged out successfully",
                        null
                )
        );
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<AuthenticationResponse> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {

        userService.forgotPassword(request.getEmail());

        return ResponseEntity.ok(
                new AuthenticationResponse(
                        "If the email is registered, a password reset link has been sent."
                )
        );
    }

    @PostMapping("/reset-password")
    public ResponseEntity<AuthenticationResponse> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request) {

        userService.resetPassword(
                request.getToken(),
                request.getNewPassword()
        );

        return ResponseEntity.ok(
                new AuthenticationResponse(
                        "Password has been reset successfully."
                )
        );
    }
}