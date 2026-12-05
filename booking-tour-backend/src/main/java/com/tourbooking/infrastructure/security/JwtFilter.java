package com.tourbooking.infrastructure.security;

import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class JwtFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final UserDetailsService userDetailsService;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        System.out.println(
            ">>> JwtFilter: " +
            request.getMethod() +
            " " +
            request.getRequestURI()
        );
        String auth = request.getHeader("Authorization");

        if (auth != null && auth.startsWith("Bearer ")) {
            String token = auth.substring(7);

            try {
                String username = this.jwtUtil.extractUsername(token);

                if (username != null
                        && SecurityContextHolder.getContext().getAuthentication() == null
                        && this.jwtUtil.isAccessToken(token)) {

                    CustomUserDetail userDetail =
                            (CustomUserDetail) this.userDetailsService
                                    .loadUserByUsername(username);

                    if (userDetail.isEnabled()) {
                        Authentication authentication =
                                new UsernamePasswordAuthenticationToken(
                                        userDetail,
                                        null,
                                        userDetail.getAuthorities());

                        SecurityContext context =
                                SecurityContextHolder.createEmptyContext();

                        context.setAuthentication(authentication);
                        SecurityContextHolder.setContext(context);
                    }
                }

            } catch (JwtException | IllegalArgumentException e) {
                SecurityContextHolder.clearContext();
                // để request đi tiếp không xác thực
                // Spring Security sẽ tự trả 401 ở bước sau nếu endpoint yêu cầu đăng nhập
            }
        }
        filterChain.doFilter(request,response);
    }
}
