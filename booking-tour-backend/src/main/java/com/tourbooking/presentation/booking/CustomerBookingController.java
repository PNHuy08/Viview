package com.tourbooking.presentation.booking;

import com.tourbooking.application.booking.BookingService;
import com.tourbooking.infrastructure.security.CustomUserDetail;
import com.tourbooking.presentation.booking.dto.response.BookingResponse;
import com.tourbooking.shared.api.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
@RequestMapping("/api/users/me/bookings")
@RequiredArgsConstructor
public class CustomerBookingController {
    private final BookingService service;

    @GetMapping
    public ResponseEntity<ApiResponse<List<BookingResponse>>> list(
            @AuthenticationPrincipal CustomUserDetail user) {
        return ResponseEntity.ok(ApiResponse.success(200, "BOOKINGS_FOUND",
                "Bookings retrieved successfully", service.listOwned(user.getId())));
    }
}
