package com.tourbooking.presentation.booking;

import com.tourbooking.application.booking.BookingService;
import com.tourbooking.infrastructure.security.CustomUserDetail;
import com.tourbooking.presentation.booking.dto.request.CreateBookingRequest;
import com.tourbooking.presentation.booking.dto.response.BookingResponse;
import com.tourbooking.shared.api.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {
    private final BookingService service;

    @PostMapping
    public ResponseEntity<ApiResponse<BookingResponse>> create(@AuthenticationPrincipal CustomUserDetail user,
            @Valid @RequestBody CreateBookingRequest request) {
        System.out.println(">>>Booking");
        BookingResponse r = service.create(user.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(201, "BOOKING_CREATED", "Booking and bill created successfully", r));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<BookingResponse>> get(@AuthenticationPrincipal CustomUserDetail user,
            @PathVariable Integer id) {
        var b = service.getOwned(id, user.getId());
        return ResponseEntity.ok(ApiResponse.success(200, "BOOKING_FOUND", "Booking retrieved successfully",
                BookingResponse.from(b, b.getDepartureId())));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<BookingResponse>> cancel(@AuthenticationPrincipal CustomUserDetail user,
            @PathVariable Integer id) {
        return ResponseEntity.ok(ApiResponse.success(200, "BOOKING_CANCELLED", "Booking cancelled successfully",
                service.cancel(id, user.getId())));
    }
}
