package com.tourbooking.presentation.auth.dto.response;

import com.tourbooking.domain.role.RoleType;
import java.util.List;
import lombok.Builder;
import lombok.Data;

@Builder
@Data
public class UserSummaryResponse {
    private Integer id;
    private String fullName;
    private String email;
    private String picture;
    private RoleType role;
    private List<String> permissions;
}
