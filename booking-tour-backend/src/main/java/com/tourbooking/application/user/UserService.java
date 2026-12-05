package com.tourbooking.application.user;

import com.tourbooking.presentation.auth.dto.request.LoginRequest;
import com.tourbooking.presentation.auth.dto.request.RegisterRequest;
import com.tourbooking.presentation.auth.dto.response.LoginResponse;
import com.tourbooking.presentation.auth.dto.response.RegisterResponse;
import com.tourbooking.presentation.user.dto.request.ChangeEmailRequest;
import com.tourbooking.presentation.user.dto.request.ChangePasswordRequest;
import com.tourbooking.presentation.user.dto.request.UpdateAccountRequest;
import com.tourbooking.presentation.user.dto.response.AccountInfoResponse;
import com.tourbooking.presentation.user.dto.response.ChangeEmailResponse;
import com.tourbooking.presentation.user.dto.response.PasswordCodeSentResponse;
import org.springframework.web.multipart.MultipartFile;

public interface UserService {

    RegisterResponse register(RegisterRequest request);

    LoginResponse login(LoginRequest request);

    void forgotPassword(String email);

    void resetPassword(String token, String newPassword);

    // void verifyEmail(String token);

    LoginResponse verifyEmail(String token);

    void resendVerificationEmail(String email);

    ChangeEmailResponse changeEmail(String currentEmail, ChangeEmailRequest request);

    AccountInfoResponse getAccountInfo(String authenticationEmail);

    void changePassword(String authenticatedEmail, ChangePasswordRequest request);

    LoginResponse refreshToken(String refreshToken);

    AccountInfoResponse getAccountInfo(Integer userId);

    AccountInfoResponse updateAccount(Integer userId, UpdateAccountRequest request);

    AccountInfoResponse updatePicture(Integer userId, MultipartFile file);

    LoginResponse changeEmail(Integer userId, ChangeEmailRequest request);

    PasswordCodeSentResponse sendPasswordChangeCode(Integer userId);

    void changePassword(Integer userId, ChangePasswordRequest request);

    void logout(String refreshToken);
}