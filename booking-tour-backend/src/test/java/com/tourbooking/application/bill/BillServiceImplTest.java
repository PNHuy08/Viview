package com.tourbooking.application.bill;

import com.tourbooking.application.bill.impl.BillServiceImpl;
import com.tourbooking.domain.bill.Bill;
import com.tourbooking.infrastructure.persistence.jpa.JpaBillRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.math.BigDecimal;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BillServiceImplTest {
    @Mock JpaBillRepository repository;
    @InjectMocks BillServiceImpl service;

    @Test
    void createsBillWithBookingAndCalculatedAmount() {
        when(repository.save(any(Bill.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Bill bill = service.create(7, new BigDecimal("500.00"));

        assertEquals(7, bill.getBookingId());
        assertEquals(new BigDecimal("500.00"), bill.getAmount());
        verify(repository).save(any(Bill.class));
    }

    @Test
    void retrievesTheSingleBillLinkedToBooking() {
        Bill bill = new Bill();
        bill.setBookingId(7);
        when(repository.findByBookingId(7)).thenReturn(Optional.of(bill));

        assertEquals(bill, service.getByBooking(7));
    }
}
