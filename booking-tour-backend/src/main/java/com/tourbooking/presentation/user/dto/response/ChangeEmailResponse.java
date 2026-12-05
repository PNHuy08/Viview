package com.tourbooking.presentation.user.dto.response;

import lombok.Builder;
import lombok.Data;

@Builder
@Data
public class ChangeEmailResponse {
    private Integer id;
    private String email;
}
