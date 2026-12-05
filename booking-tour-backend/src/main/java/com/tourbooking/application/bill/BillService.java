package com.tourbooking.application.bill;

import com.tourbooking.domain.bill.Bill;
import java.math.BigDecimal;

public interface BillService {
    Bill create(Integer bookingId, BigDecimal amount);

    Bill getByBooking(Integer bookingId);

    Bill getById(Integer id);

    Integer findBillIdByBookingId(Integer bookingId);
}
