package com.tourbooking.infrastructure.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class CustomAccessDeniedHandler implements AccessDeniedHandler {

    private final ObjectMapper objectMapper;

    @Override
    public void handle(HttpServletRequest request, HttpServletResponse response,
                       AccessDeniedException accessDeniedException) throws IOException {

        response.setStatus(HttpStatus.FORBIDDEN.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("success", false);
        body.put("status", HttpStatus.FORBIDDEN.value());
        body.put("code", "ACCESS_DENIED");
        body.put("message", "Bạn không có quyền truy cập chức năng này");
        body.put("requestId", UUID.randomUUID().toString());
        body.put("timestamp", LocalDateTime.now().toString());
        body.put("data", null);
        body.put("errors", null);

        System.out.println(">>> ACCESS DENIED: " + request.getMethod() + " " + request.getRequestURI()
                + " | " + accessDeniedException.getMessage());
        accessDeniedException.printStackTrace();
        response.getWriter().write(objectMapper.writeValueAsString(body));
    }
}