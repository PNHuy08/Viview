package com.tourbooking.presentation.auth.dto.response;

import lombok.Builder;
import lombok.Data;

@Builder
@Data
public class LoginResponse {
    private String refreshToken;
    private String accessToken;
    private UserSummaryResponse user;
}
