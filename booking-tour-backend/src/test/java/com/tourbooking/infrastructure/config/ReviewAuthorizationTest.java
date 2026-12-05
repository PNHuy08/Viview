package com.tourbooking.infrastructure.config;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.tourbooking.application.review.ReviewService;
import com.tourbooking.domain.role.Role;
import com.tourbooking.domain.role.RoleType;
import com.tourbooking.domain.user.User;
import com.tourbooking.infrastructure.security.CustomAccessDeniedHandler;
import com.tourbooking.infrastructure.security.CustomAuthenticationEntryPoint;
import com.tourbooking.infrastructure.security.CustomUserDetail;
import com.tourbooking.infrastructure.security.JwtFilter;
import com.tourbooking.domain.review.ReviewStatus;
import com.tourbooking.presentation.review.ReviewController;
import com.tourbooking.presentation.review.dto.response.ReviewEligibilityResponse;
import com.tourbooking.presentation.review.dto.response.ReviewResponse;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

@WebMvcTest(ReviewController.class)
@AutoConfigureMockMvc
@Import({SecurityConfig.class, CustomAccessDeniedHandler.class, CustomAuthenticationEntryPoint.class})
class ReviewAuthorizationTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ReviewService reviewService;

    @MockitoBean
    private JwtFilter jwtFilter;

    @BeforeEach
    void allowMockJwtFilterToContinueTheChain() throws Exception {
        doAnswer(invocation -> {
            jakarta.servlet.FilterChain chain = invocation.getArgument(2);
            chain.doFilter(invocation.getArgument(0), invocation.getArgument(1));
            return null;
        }).when(jwtFilter).doFilter(any(), any(), any());

        when(reviewService.getApprovedReviewsByTourId(anyInt())).thenReturn(List.of());
        when(reviewService.checkReviewEligibility(anyInt(), any()))
                .thenReturn(ReviewEligibilityResponse.builder().canReview(false).build());
    }

    @Test
    void customerWithOwnCreatePermissionCanCreateReview() throws Exception {
        mockMvc.perform(post("/api/reviews")
                        .with(asUser(RoleType.CUSTOMER, "REVIEW_CREATE_OWN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tourId\":1,\"rating\":5,\"content\":\"Great tour\"}"))
                .andExpect(status().isCreated());
    }

    @Test
    void customerWithoutOwnCreatePermissionIsForbidden() throws Exception {
        mockMvc.perform(post("/api/reviews")
                        .with(asUser(RoleType.CUSTOMER, "REVIEW_VIEW"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tourId\":1,\"rating\":5,\"content\":\"Great tour\"}"))
                .andExpect(status().isForbidden());

        verifyNoInteractions(reviewService);
    }

    @Test
    void customerDoesNotUseManagerCreatePermission() throws Exception {
        mockMvc.perform(post("/api/reviews")
                        .with(asUser(RoleType.CUSTOMER, "REVIEW_CREATE"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tourId\":1,\"rating\":5,\"content\":\"Great tour\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void managerWithCreatePermissionCanCreateReview() throws Exception {
        mockMvc.perform(post("/api/reviews")
                        .with(asUser(RoleType.TOUR_MANAGER, "REVIEW_CREATE"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tourId\":1,\"rating\":5,\"content\":\"Management review\"}"))
                .andExpect(status().isCreated());
    }

    @Test
    void managerCanViewAndReportReviews() throws Exception {
        when(reviewService.reportReview(any(), any(), any())).thenReturn(reviewResponse());

        mockMvc.perform(get("/api/manager/reviews")
                        .with(asUser(RoleType.TOUR_MANAGER, "REVIEW_VIEW")))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/manager/reviews/1/report")
                        .with(asUser(RoleType.TOUR_MANAGER, "REVIEW_REPORT"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"Spam content\"}"))
                .andExpect(status().isOk());
    }

    @Test
    void managerCannotModerateOrDeleteReviews() throws Exception {
        mockMvc.perform(patch("/api/manager/reviews/1/status")
                        .with(asUser(RoleType.TOUR_MANAGER, "REVIEW_VIEW", "REVIEW_REPORT"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"HIDDEN\"}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/manager/reviews/1")
                        .with(asUser(RoleType.TOUR_MANAGER, "REVIEW_VIEW", "REVIEW_REPORT")))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminCanAccessReviewManagement() throws Exception {
        when(reviewService.dismissReport(anyInt())).thenReturn(reviewResponse());

        mockMvc.perform(get("/api/manager/reviews")
                        .with(asUser(RoleType.ADMIN)))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/manager/reviews/1/status")
                        .with(asUser(RoleType.ADMIN))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"HIDDEN\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/manager/reviews/1/dismiss-report")
                        .with(asUser(RoleType.ADMIN)))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/manager/reviews/1")
                        .with(asUser(RoleType.ADMIN)))
                .andExpect(status().isOk());
    }

    @Test
    void guideCannotAccessReviewManagement() throws Exception {
        mockMvc.perform(get("/api/manager/reviews")
                        .with(asUser(RoleType.TOUR_GUIDE)))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/manager/reviews/1/status")
                        .with(asUser(RoleType.TOUR_GUIDE))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"HIDDEN\"}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/manager/reviews/1")
                        .with(asUser(RoleType.TOUR_GUIDE)))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminAndGuideCanPostReviews() throws Exception {
        when(reviewService.createReview(any(), any())).thenReturn(reviewResponse());

        for (RoleType role : List.of(RoleType.ADMIN, RoleType.TOUR_GUIDE)) {
            mockMvc.perform(post("/api/reviews")
                            .with(asUser(role))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"tourId\":1,\"rating\":5,\"content\":\"Review\"}"))
                    .andExpect(status().isCreated());
        }
    }

    @Test
    void legacyAdminReviewRoutesDoNotAuthorizeAdmin() throws Exception {
        mockMvc.perform(get("/api/admin/reviews")
                        .with(asUser(RoleType.ADMIN)))
                .andExpect(status().is5xxServerError());

        mockMvc.perform(patch("/api/admin/reviews/1/status")
                        .with(asUser(RoleType.ADMIN))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"HIDDEN\"}"))
                .andExpect(status().is5xxServerError());

        mockMvc.perform(delete("/api/admin/reviews/1")
                        .with(asUser(RoleType.ADMIN)))
                .andExpect(status().is5xxServerError());
    }

    @Test
    void unauthenticatedUserCannotCreateReview() throws Exception {
        mockMvc.perform(post("/api/reviews")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tourId\":1,\"rating\":5,\"content\":\"Review\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void publicReviewEndpointsRemainAccessibleAnonymously() throws Exception {
        mockMvc.perform(get("/api/tours/1/reviews"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/tours/1/review-eligibility"))
                .andExpect(status().isOk());
    }

    private RequestPostProcessor asUser(RoleType role, String... permissions) {
        Role userRole = new Role(role);
        User user = User.createByAdministrator("Review User", "review@example.com", "hashed-password", userRole);
        user.setId(1);
        CustomUserDetail userDetail = new CustomUserDetail(user, List.of(permissions));
        Collection<? extends GrantedAuthority> authorities = userDetail.getAuthorities();
        Authentication authentication = new UsernamePasswordAuthenticationToken(userDetail, null, authorities);
        return authentication(authentication);
    }

    private ReviewResponse reviewResponse() {
        return ReviewResponse.builder()
                .id(1)
                .tourId(1)
                .rating(5)
                .content("Review")
                .status(ReviewStatus.APPROVED)
                .createdAt(Instant.now())
                .build();
    }
}
