package com.tourbooking.application.bill.impl;

import com.tourbooking.application.bill.BillService;
import com.tourbooking.domain.bill.Bill;
import com.tourbooking.infrastructure.persistence.jpa.JpaBillRepository;
import com.tourbooking.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.Instant;

@Service
@RequiredArgsConstructor
public class BillServiceImpl implements BillService {
    private final JpaBillRepository repo;

    public Bill create(Integer bookingId, BigDecimal amount) {
        Bill b = new Bill();
        b.setBookingId(bookingId);
        b.setAmount(amount);
        b.setCreatedAt(Instant.now());
        return repo.save(b);
    }

    @Transactional(readOnly = true)
    public Bill getByBooking(Integer id) {
        return repo.findByBookingId(id).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hóa đơn"));
    }

    @Transactional(readOnly = true)
    public Bill getById(Integer id) {
        return repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hóa đơn"));
    }

    @Override
    public Integer findBillIdByBookingId(Integer bookingId) {
        return repo.findByBookingId(bookingId)
                .map(Bill::getId)
                .orElse(null);
    }
}
