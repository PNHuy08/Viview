package com.tourbooking.infrastructure.persistence.jpa;

import com.tourbooking.domain.bill.Bill;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;

public interface JpaBillRepository extends JpaRepository<Bill, Integer> {
    Optional<Bill> findByBookingId(Integer bookingId);
}
