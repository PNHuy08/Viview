package com.tourbooking.infrastructure.persistence.jpa;

import com.tourbooking.domain.vourcher.Voucher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Repository
public interface JpaVoucherRepository extends JpaRepository<Voucher,Integer> {
    Optional<Voucher> findByVoucherCodeIgnoreCase(String voucherCode);
    boolean existsByVoucherCodeIgnoreCase(String voucherCode);
    List<Voucher> findAllByOrderByIdDesc();
    @Query("""
    select v from Voucher v
    where v.tourId = :tourId
      and v.isActive = true
      and v.validFrom <= :now
      and v.validTo >= :now
      and (v.usageLimit is null or v.usedCount < v.usageLimit)
    order by v.validTo asc
    """)
    List<Voucher> findAvailableByTourId(@Param("tourId") Integer tourId, @Param("now") Instant now);

    List<Voucher> findByTourIdOrderByIdDesc(Integer tourId);


    @Modifying
    @Query("""
    update Voucher v set v.usedCount = v.usedCount + 1
    where v.id = :id and (v.usageLimit is null or v.usedCount < v.usageLimit)
    """)
    int increaseUsedCount(@Param("id") Integer id);

    @Modifying
    @Query("update Voucher v set v.usedCount = v.usedCount - 1 where v.id = :id and v.usedCount > 0")
    int decreaseUsedCount(@Param("id") Integer id);

}
