package com.tourbooking.application.booking;

import com.tourbooking.domain.booking.Booking;
import com.tourbooking.presentation.booking.dto.request.CreateBookingRequest;
import com.tourbooking.presentation.booking.dto.response.BookingResponse;
import java.util.List;

public interface BookingService {
    BookingResponse create(Integer userId, CreateBookingRequest request);

    Booking getOwned(Integer id, Integer userId);

    List<BookingResponse> listOwned(Integer userId);

    BookingResponse cancel(Integer id, Integer userId);

    BookingResponse confirm(Integer id, Integer userId);

    BookingResponse confirmBySystem(Integer id);

    int occupiedCapacity(Integer departureId);
}
