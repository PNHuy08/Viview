package com.tourbooking.infrastructure.config;

import java.util.Arrays;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.expression.WebExpressionAuthorizationManager;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.tourbooking.infrastructure.security.CustomAccessDeniedHandler;
import com.tourbooking.infrastructure.security.CustomAuthenticationEntryPoint;
import com.tourbooking.infrastructure.security.JwtFilter;

import lombok.RequiredArgsConstructor;

@EnableWebSecurity
@EnableMethodSecurity
@Configuration
@RequiredArgsConstructor
public class SecurityConfig {

    private final CustomAccessDeniedHandler customAccessDeniedHandler;
    private final CustomAuthenticationEntryPoint customAuthenticationEntryPoint;
    private final JwtFilter jwtFilter;

    @Value("${spring.app.cors.allowed-origins}")
    private String allowedOrigin;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity security) throws Exception {
        System.out.println(">>> SecurityConfig loaded");

        security
                .cors(cors -> cors.configurationSource(configurationSource()))
                .authorizeHttpRequests(config -> config

                        // ===== SWAGGER / OPENAPI =====
                        .requestMatchers(
                                "/swagger-ui/**",
                                "/swagger-ui.html",
                                "/v3/api-docs/**")
                        .permitAll()

                        // ===== PUBLIC AUTH =====
                        .requestMatchers("/api/auth/register").permitAll()
                        .requestMatchers("/api/auth/**").permitAll()

                        // ===== STRIPE WEBHOOK =====
                        .requestMatchers(HttpMethod.POST, "/api/stripe/webhook").permitAll()

                        // ===== TOUR =====
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/tours/manager")
                        .hasAnyRole("ADMIN", "TOUR_MANAGER")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/tours",
                                "/api/tours/**")
                        .permitAll()

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/tours",
                                "/api/tours/**")
                        .hasAnyRole("ADMIN", "TOUR_MANAGER")

                        .requestMatchers(HttpMethod.PUT, "/api/tours/**")
                        .hasAnyRole("ADMIN", "TOUR_MANAGER")

                        .requestMatchers(HttpMethod.DELETE, "/api/tours/**")
                        .hasAnyRole("ADMIN", "TOUR_MANAGER")

                        // ===== DEPARTURE =====
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/tours/*/departures",
                                "/api/departures/**")
                        .permitAll()

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/tours/*/departures")
                        .hasAnyRole("ADMIN", "TOUR_MANAGER")

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/departures/**")
                        .hasAnyRole("ADMIN", "TOUR_MANAGER")

                        // ===== CATEGORY =====
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/categories/manager")
                        .hasAnyRole("ADMIN", "TOUR_MANAGER")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/categories",
                                "/api/categories/**")
                        .permitAll()

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/categories")
                        .hasAnyRole("ADMIN", "TOUR_MANAGER")

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/categories/**")
                        .hasAnyRole("ADMIN", "TOUR_MANAGER")

                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/categories/**")
                        .hasAnyRole("ADMIN", "TOUR_MANAGER")

                        // ===== PLACE =====
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/places/manager")
                        .hasAnyRole("ADMIN", "TOUR_MANAGER")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/places",
                                "/api/places/**")
                        .permitAll()

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/places")
                        .hasAnyRole("ADMIN", "TOUR_MANAGER")

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/places/**")
                        .hasAnyRole("ADMIN", "TOUR_MANAGER")

                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/places/**")
                        .hasAnyRole("ADMIN", "TOUR_MANAGER")

                        // ===== ITINERARY =====
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/tours/*/itinerary")
                        .permitAll()

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/tours/*/itinerary")
                        .hasAnyRole("ADMIN", "TOUR_MANAGER")

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/tours/*/itinerary/**")
                        .hasAnyRole("ADMIN", "TOUR_MANAGER")

                        // ===== TOUR IMAGE =====
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/tours/*/images",
                                "/api/tours/*/images/**")
                        .permitAll()

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/tours/*/images")
                        .hasAnyRole("ADMIN", "TOUR_MANAGER")

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/tours/*/images/**")
                        .hasAnyRole("ADMIN", "TOUR_MANAGER")

                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/tours/*/images/**")
                        .hasAnyRole("ADMIN", "TOUR_MANAGER")

                        // ===== REVIEW =====
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/tours/*/reviews",
                                "/api/tours/*/review-eligibility")
                        .permitAll()

                        .requestMatchers(HttpMethod.POST, "/api/reviews")
                        .access(new WebExpressionAuthorizationManager(
                                "(hasRole('CUSTOMER') and hasAuthority('REVIEW_CREATE_OWN'))"
                                        + " or (hasRole('TOUR_MANAGER') and hasAuthority('REVIEW_CREATE'))"))

                        .requestMatchers(
                                HttpMethod.PATCH,
                                "/api/manager/reviews/**")
                        .access(new WebExpressionAuthorizationManager(
                                "hasRole('TOUR_MANAGER') and hasAuthority('REVIEW_MODERATE')"))

                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/manager/reviews/**")
                        .access(new WebExpressionAuthorizationManager(
                                "hasRole('TOUR_MANAGER') and hasAuthority('REVIEW_DELETE')"))

                        .requestMatchers(
                                "/api/manager/reviews",
                                "/api/manager/reviews/**")
                        .access(new WebExpressionAuthorizationManager(
                                "hasRole('TOUR_MANAGER') and hasAuthority('REVIEW_VIEW')"))

                        // ===== SEASON / PROMOTION =====
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/seasons",
                                "/api/seasons/**",
                                "/api/promotions",
                                "/api/promotions/**")
                        .permitAll()

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/seasons",
                                "/api/promotions")
                        .hasAnyRole("ADMIN", "TOUR_MANAGER")

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/seasons/**",
                                "/api/promotions/**")
                        .hasAnyRole("ADMIN", "TOUR_MANAGER")

                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/seasons/**",
                                "/api/promotions/**")
                        .hasAnyRole("ADMIN", "TOUR_MANAGER")

                        // ===== ADMIN =====
                        .requestMatchers("/api/admin/**")
                        .hasRole("ADMIN")

                        // ===== CUSTOMER BOOKING / PAYMENT PERMISSIONS =====
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/bookings")
                        .hasAuthority("BOOKING_CREATE")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/bookings/*")
                        .hasAuthority("BOOKING_VIEW_OWN")

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/bookings/*/cancel")
                        .hasAuthority("BOOKING_CANCEL_OWN")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/users/me/bookings")
                        .hasAuthority("BOOKING_VIEW_OWN")

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/payments")
                        .hasAuthority("PAYMENT_CREATE_OWN")

//                        .requestMatchers(
//                                HttpMethod.POST,
//                                "/api/payments/*/refund")
//                        .hasAuthority("PAYMENT_REFUND_OWN")

                        // ===== AUTHENTICATED USER =====
                        .requestMatchers("/api/bookings/**").authenticated()
                        .requestMatchers("/api/payments/**").authenticated()
                        .requestMatchers("/api/bills/**").authenticated()
                        .requestMatchers("/api/notifications/**").authenticated()
                        .requestMatchers(
                                "/api/users/me/**",
                                "/api/users/me")
                        .authenticated()
                        .requestMatchers("/api/media/**").authenticated()

                        // ===== DEFAULT =====
                        .anyRequest().authenticated())

                .addFilterBefore(
                        jwtFilter,
                        UsernamePasswordAuthenticationFilter.class)

                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                .csrf(csrf -> csrf.disable())

                .exceptionHandling(config ->
                        config
                                .accessDeniedHandler(customAccessDeniedHandler)
                                .authenticationEntryPoint(customAuthenticationEntryPoint));

        return security.build();
    }

    @Bean
    public FilterRegistrationBean<JwtFilter> jwtFilterRegistration(JwtFilter jwtFilter) {
        FilterRegistrationBean<JwtFilter> registration =
                new FilterRegistrationBean<>(jwtFilter);
        registration.setEnabled(false);
        return registration;
    }

    @Bean
    public AuthenticationManager getAuthenticationManager(
            AuthenticationConfiguration configuration) throws Exception {
        return configuration.getAuthenticationManager();
    }

    @Bean
    public CorsConfigurationSource configurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOriginPatterns(List.of(this.allowedOrigin));
        configuration.setAllowCredentials(true);

        configuration.setAllowedMethods(
                Arrays.asList(
                        "GET",
                        "POST",
                        "PATCH",
                        "PUT",
                        "DELETE",
                        "OPTIONS"));

        configuration.setAllowedHeaders(
                Arrays.asList(
                        "Authorization",
                        "Content-Type",
                        "Accept",
                        "Origin",
                        "X-Requested-With"));

        configuration.setExposedHeaders(List.of("Authorization"));

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
