package com.tourbooking.presentation.user;

import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.tourbooking.application.user.UserService;
import com.tourbooking.infrastructure.security.JwtUtil;
import com.tourbooking.presentation.auth.AuthController;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(AuthController.class)
@AutoConfigureMockMvc(addFilters = false)
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserService userService;

    @MockitoBean
    private JwtUtil jwtUtil;

    @Test
    void forgotPasswordShouldReturn200WhenRequestIsValid() throws Exception {
        String requestBody = """
                {
                    "email": "test@example.com"
                }
                """;

        mockMvc.perform(
                post("/api/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isOk())
                .andExpect(
                        jsonPath("$.message")
                                .value(
                                        "If the email is registered, a password reset link has been sent."));

        verify(userService).forgotPassword("test@example.com");
    }

    @Test
    void forgotPasswordShouldReturn400WhenEmailIsInvalid() throws Exception {
        String requestBody = """
                {
                    "email": "invalid-email"
                }
                """;

        mockMvc.perform(
                post("/api/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isBadRequest());
    }

    @Test
    void forgotPasswordShouldReturn400WhenEmailIsEmpty() throws Exception {
        String requestBody = """
                {
                    "email": ""
                }
                """;

        mockMvc.perform(
                post("/api/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isBadRequest());
    }

    @Test
    void resetPasswordShouldReturn200WhenRequestIsValid() throws Exception {
        String requestBody = """
                {
                    "token": "valid-reset-token",
                    "newPassword": "NewPassword123"
                }
                """;

        mockMvc.perform(
                post("/api/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isOk())
                .andExpect(
                        jsonPath("$.message")
                                .value("Password has been reset successfully."));

        verify(userService)
                .resetPassword("valid-reset-token", "NewPassword123");
    }

    @Test
    void resetPasswordShouldReturn400WhenTokenIsEmpty() throws Exception {
        String requestBody = """
                {
                    "token": "",
                    "newPassword": "NewPassword123"
                }
                """;

        mockMvc.perform(
                post("/api/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isBadRequest());
    }

    @Test
    void resetPasswordShouldReturn400WhenPasswordIsTooShort() throws Exception {
        String requestBody = """
                {
                    "token": "valid-reset-token",
                    "newPassword": "123"
                }
                """;

        mockMvc.perform(
                post("/api/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isBadRequest());
    }

    @Test
    void verifyEmailShouldReturn200AndLoginResponseWhenTokenIsValid() throws Exception {
        com.tourbooking.presentation.auth.dto.response.UserSummaryResponse userSummary =
                com.tourbooking.presentation.auth.dto.response.UserSummaryResponse.builder()
                        .id(1)
                        .email("john@example.com")
                        .fullName("John Doe")
                        .role(com.tourbooking.domain.role.RoleType.CUSTOMER)
                        .build();

        com.tourbooking.presentation.auth.dto.response.LoginResponse loginResponse =
                com.tourbooking.presentation.auth.dto.response.LoginResponse.builder()
                        .accessToken("mock-access-token")
                        .refreshToken("mock-refresh-token")
                        .user(userSummary)
                        .build();

        org.mockito.Mockito.when(userService.verifyEmail("valid-token")).thenReturn(loginResponse);

        mockMvc.perform(
                org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get("/api/auth/verify-email")
                        .param("token", "valid-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.code").value("EMAIL_VERIFIED"))
                .andExpect(jsonPath("$.data.accessToken").value("mock-access-token"))
                .andExpect(jsonPath("$.data.refreshToken").value("mock-refresh-token"))
                .andExpect(jsonPath("$.data.user.email").value("john@example.com"))
                .andExpect(jsonPath("$.data.user.role").value("CUSTOMER"));

        verify(userService).verifyEmail("valid-token");
    }

    @Test
    void verifyEmailShouldReturn400WhenTokenParamIsMissing() throws Exception {
        mockMvc.perform(
                org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get("/api/auth/verify-email"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void logoutShouldReturn200WhenRequestIsValid() throws Exception {
        String requestBody = """
                {
                    "refreshToken": "some-refresh-token"
                }
                """;

        mockMvc.perform(
                post("/api/auth/logout")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("LOGOUT_SUCCESS"));

        verify(userService).logout("some-refresh-token");
    }

    @Test
    void logoutShouldReturn400WhenRefreshTokenIsEmpty() throws Exception {
        String requestBody = """
                {
                    "refreshToken": ""
                }
                """;

        mockMvc.perform(
                post("/api/auth/logout")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isBadRequest());
    }
}
