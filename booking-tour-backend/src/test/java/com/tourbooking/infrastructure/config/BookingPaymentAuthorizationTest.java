package com.tourbooking.infrastructure.config;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.tourbooking.application.booking.BookingService;
import com.tourbooking.application.payment.PaymentService;
import com.tourbooking.domain.role.Role;
import com.tourbooking.domain.role.RoleType;
import com.tourbooking.domain.user.User;
import com.tourbooking.infrastructure.security.CustomAccessDeniedHandler;
import com.tourbooking.infrastructure.security.CustomAuthenticationEntryPoint;
import com.tourbooking.infrastructure.security.CustomUserDetail;
import com.tourbooking.infrastructure.security.JwtFilter;
import com.tourbooking.presentation.booking.BookingController;
import com.tourbooking.presentation.booking.CustomerBookingController;
import com.tourbooking.presentation.booking.dto.response.BookingResponse;
import com.tourbooking.presentation.payment.PaymentController;
import com.tourbooking.presentation.payment.dto.response.PaymentResponse;
import com.tourbooking.presentation.payment.dto.response.RefundResponse;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeEach;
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

@WebMvcTest({BookingController.class, CustomerBookingController.class, PaymentController.class})
@AutoConfigureMockMvc
@Import({SecurityConfig.class, CustomAccessDeniedHandler.class, CustomAuthenticationEntryPoint.class})
class BookingPaymentAuthorizationTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private BookingService bookingService;

    @MockitoBean
    private PaymentService paymentService;

    @MockitoBean
    private JwtFilter jwtFilter;

    @BeforeEach
    void allowMockJwtFilterToContinueTheChain() throws Exception {
        org.mockito.Mockito.doAnswer(invocation -> {
            jakarta.servlet.FilterChain chain = invocation.getArgument(2);
            chain.doFilter(invocation.getArgument(0), invocation.getArgument(1));
            return null;
        }).when(jwtFilter).doFilter(any(), any(), any());
    }

    @Test
    void customerWithBookingCreatePermissionCanCreateBooking() throws Exception {
        when(bookingService.create(anyInt(), any())).thenReturn(bookingResponse());

        mockMvc.perform(post("/api/bookings")
                        .with(asUser(RoleType.CUSTOMER, "BOOKING_CREATE"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tourDepartureId\":1,\"childQuantity\":0,\"ticketQuantity\":1}"))
                .andExpect(status().isCreated());
    }

    @Test
    void authenticatedUserWithoutBookingCreatePermissionIsForbidden() throws Exception {
        mockMvc.perform(post("/api/bookings")
                        .with(asUser(RoleType.TOUR_MANAGER))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tourDepartureId\":1,\"childQuantity\":0,\"ticketQuantity\":1}"))
                .andExpect(status().isForbidden());

        verifyNoInteractions(bookingService);
    }

    @Test
    void unauthenticatedBookingCreateIsUnauthorized() throws Exception {
        mockMvc.perform(post("/api/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tourDepartureId\":1,\"childQuantity\":0,\"ticketQuantity\":1}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void customerWithBookingViewPermissionCanListOwnBookings() throws Exception {
        when(bookingService.listOwned(anyInt())).thenReturn(List.of(bookingResponse()));

        mockMvc.perform(get("/api/users/me/bookings")
                        .with(asUser(RoleType.CUSTOMER, "BOOKING_VIEW_OWN")))
                .andExpect(status().isOk());
    }

    @Test
    void customerWithBookingCancelPermissionCanCancelBooking() throws Exception {
        when(bookingService.cancel(anyInt(), anyInt())).thenReturn(bookingResponse());

        mockMvc.perform(post("/api/bookings/1/cancel")
                        .with(asUser(RoleType.CUSTOMER, "BOOKING_CANCEL_OWN")))
                .andExpect(status().isOk());
    }

    @Test
    void authenticatedUserWithoutBookingViewPermissionIsForbidden() throws Exception {
        mockMvc.perform(get("/api/bookings/1")
                        .with(asUser(RoleType.TOUR_GUIDE)))
                .andExpect(status().isForbidden());

        verifyNoInteractions(bookingService);
    }

    @Test
    void customerWithPaymentCreatePermissionCanCreatePayment() throws Exception {
        when(paymentService.create(anyInt(), any())).thenReturn(paymentResponse());

        mockMvc.perform(post("/api/payments")
                        .with(asUser(RoleType.CUSTOMER, "PAYMENT_CREATE_OWN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"bookingId\":1,\"paymentMethod\":\"STRIPE\"}"))
                .andExpect(status().isCreated());
    }

    @Test
    void authenticatedUserWithoutPaymentCreatePermissionIsForbidden() throws Exception {
        mockMvc.perform(post("/api/payments")
                        .with(asUser(RoleType.ADMIN))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"bookingId\":1,\"paymentMethod\":\"STRIPE\"}"))
                .andExpect(status().isForbidden());

        verifyNoInteractions(paymentService);
    }

    @Test
    void customerWithPaymentRefundPermissionCanReachRefund() throws Exception {
        when(paymentService.refund(anyInt(), anyInt())).thenReturn(refundResponse());

        mockMvc.perform(post("/api/payments/1/refund")
                        .with(asUser(RoleType.CUSTOMER, "PAYMENT_REFUND_OWN")))
                .andExpect(status().isOk());
    }

    @Test
    void authenticatedUserWithoutPaymentRefundPermissionIsForbidden() throws Exception {
        mockMvc.perform(post("/api/payments/1/refund")
                        .with(asUser(RoleType.TOUR_MANAGER)))
                .andExpect(status().isForbidden());

        verifyNoInteractions(paymentService);
    }

    private RequestPostProcessor asUser(RoleType role, String... permissions) {
        Role userRole = new Role(role);
        User user = User.createByAdministrator("Test User", "test@example.com", "hashed-password", userRole);
        user.setId(1);
        CustomUserDetail userDetail = new CustomUserDetail(user, List.of(permissions));
        Collection<? extends GrantedAuthority> authorities = userDetail.getAuthorities();
        Authentication authentication = new UsernamePasswordAuthenticationToken(userDetail, null, authorities);
        return authentication(authentication);
    }

    private BookingResponse bookingResponse() {
        return new BookingResponse(1, 1, 1, Instant.now(), 0, 1, BigDecimal.TEN, "PENDING_PAYMENT");
    }

    private PaymentResponse paymentResponse() {
        return new PaymentResponse(1, 1, BigDecimal.TEN, "transaction", "PENDING", "STRIPE",
                Instant.now(), null, "checkout", 123L);
    }

    private RefundResponse refundResponse() {
        return new RefundResponse(1, "REFUNDED", BigDecimal.TEN, Instant.now());
    }
}
