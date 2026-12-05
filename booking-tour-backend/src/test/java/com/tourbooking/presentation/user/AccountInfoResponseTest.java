package com.tourbooking.presentation.user;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tourbooking.domain.role.Role;
import com.tourbooking.domain.role.RoleType;
import com.tourbooking.domain.user.User;
import com.tourbooking.presentation.user.dto.response.AccountInfoResponse;

class AccountInfoResponseTest {

    @Test
    void doesNotExposeSensitiveFields() throws Exception {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "hash",
                new Role(RoleType.CUSTOMER));

        String json = new ObjectMapper().writeValueAsString(
                AccountInfoResponse.from(user));

        assertFalse(json.contains("password"));
        assertFalse(json.contains("hash"));

        // role and verified are intentionally part of the account info contract.
        assertTrue(json.contains("\"role\""));
        assertTrue(json.contains("\"verified\""));
    }
}