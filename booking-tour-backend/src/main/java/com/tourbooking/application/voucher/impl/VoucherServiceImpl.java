package com.tourbooking.application.voucher.impl;

import com.tourbooking.application.tour.TourService;
import com.tourbooking.application.voucher.VoucherService;
import com.tourbooking.application.voucherusage.VoucherUsageService;
import com.tourbooking.domain.tour.Tour;
import com.tourbooking.domain.voucherusage.VoucherUsage;
import com.tourbooking.domain.vourcher.Voucher;
import com.tourbooking.infrastructure.persistence.jpa.JpaVoucherRepository;
import com.tourbooking.presentation.tour.dto.response.TourResponse;
import com.tourbooking.presentation.voucher.dto.request.VoucherApplyRequest;
import com.tourbooking.presentation.voucher.dto.request.VoucherCreateRequest;
import com.tourbooking.presentation.voucher.dto.response.CustomerVoucherResponse;
import com.tourbooking.presentation.voucher.dto.response.VoucherApplyResponse;
import com.tourbooking.presentation.voucher.dto.response.VoucherResponse;
import com.tourbooking.shared.exception.BusinessConflictException;
import com.tourbooking.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VoucherServiceImpl implements VoucherService {
    private final JpaVoucherRepository voucherRepository;
    private final TourService tourService;
    private final VoucherUsageService voucherUsageService;
//    @Override
//    @Transactional(readOnly = true)
//    public VoucherApplyResponse apply(VoucherApplyRequest req, Integer userId) {
//        Voucher v = voucherRepository.findByVoucherCodeIgnoreCase(req.voucherCode().trim())
//                .orElseThrow(() -> new ResourceNotFoundException("Voucher not found"));
//        System.out.println("V GET TOUR: "+v.getTourId());
//        System.out.println("R GET TOUR: "+req.tourId());
//
//        Instant now = Instant.now();
//
//        if (!v.getTourId().equals(req.tourId())) {
//            System.out.println(">>>APPLY TOURID: "+req.tourId());
//            throw new BusinessConflictException("VOUCHER_NOT_FOR_TOUR", "Voucher does not apply to this tour");
//        }
//        if (!Boolean.TRUE.equals(v.getIsActive())) {
//            throw new BusinessConflictException("VOUCHER_INACTIVE", "Voucher is not active");
//        }
//        if (now.isBefore(v.getValidFrom()) || now.isAfter(v.getValidTo())) {
//            throw new BusinessConflictException("VOUCHER_EXPIRED", "Voucher is not valid at this time");
//        }
//        if (v.getUsageLimit() != null && v.getUsedCount() >= v.getUsageLimit()) {
//            throw new BusinessConflictException("VOUCHER_USED_UP", "Voucher has no remaining uses");
//        }
//        if (this.voucherUsageService.existsByVoucherIdAndUserId(v.getId(), userId)) {
//            throw new BusinessConflictException("VOUCHER_ALREADY_USED", "You have already used this voucher");
//        }
//        if (v.getMinOrderAmount() != null && req.amount().compareTo(v.getMinOrderAmount()) < 0) {
//            throw new BusinessConflictException("VOUCHER_MIN_ORDER",
//                    "Order must be at least " + v.getMinOrderAmount());
//        }
//
//        BigDecimal discount = switch (v.getVoucherType()) {
//            case PERCENTAGE -> req.amount()
//                    .multiply(v.getDiscountValue())
//                    .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);
//            case FIXED_AMOUNT -> v.getDiscountValue();
//        };
//
//        if (v.getMaxDiscount() != null) {
//            discount = discount.min(v.getMaxDiscount());
//        }
//        discount = discount.min(req.amount());
//
//        return new VoucherApplyResponse(req.amount().subtract(discount));
//    }
    // Service (implementation)
    @Override
    @Transactional
    public VoucherResponse create(VoucherCreateRequest req) {
        String code = req.voucherCode().trim().toUpperCase();

        if (!req.validTo().isAfter(req.validFrom())) {
            throw new BusinessConflictException("VOUCHER_INVALID_DATES",
                    "validTo must be after validFrom");
        }
        if (voucherRepository.existsByVoucherCodeIgnoreCase(code)) {
            throw new BusinessConflictException("VOUCHER_CODE_EXISTS",
                    "Voucher code already exists: " + code);
        }

        TourResponse tour = this.tourService.searchTourById(req.tourId());

        Voucher voucher = Voucher.builder()
                .voucherCode(code)
                .tourId(tour.id())
                .discountValue(req.discountValue())
                .voucherType(req.voucherType())
                .maxDiscount(req.maxDiscount())
                .minOrderAmount(req.minOrderAmount())
                .validFrom(req.validFrom())
                .validTo(req.validTo())
                .usageLimit(req.usageLimit())
                .build(); // usedCount = 0, isActive = true là mặc định

        Voucher saved = voucherRepository.save(voucher);
        return VoucherResponse.from(saved, tour.title());
    }

    @Override
    @Transactional
    public VoucherResponse toggleActive(Integer id) {
        Voucher v = voucherRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Voucher not found"));

        v.setIsActive(!Boolean.TRUE.equals(v.getIsActive()));

        Voucher saved = voucherRepository.save(v);
        String tourName = this.tourService.searchTourById(saved.getTourId()).title();

        return VoucherResponse.from(saved, tourName);
    }


    @Override
    @Transactional(readOnly = true)
    public List<VoucherResponse> getAll() {
        List<Voucher> vouchers = voucherRepository.findAllByOrderByIdDesc();

        Set<Integer> tourIds = vouchers.stream()
                .map(Voucher::getTourId)
                .collect(Collectors.toSet());

        Map<Integer, String> tourNames = tourService.getTitlesByIds(tourIds);

        return vouchers.stream()
                .map(v -> VoucherResponse.from(v, tourNames.get(v.getTourId())))
                .toList();
    }

    @Override
    @Transactional
    public void delete(Integer id) {
        Voucher v = voucherRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Voucher not found"));

        // Voucher đã có người dùng thì giữ lại để đối soát, chỉ cho tắt (toggle-active)
        if (v.getUsedCount() > 0 || voucherUsageService.existsByVoucherId(id)) {
            throw new BusinessConflictException("VOUCHER_ALREADY_USED",
                    "Voucher has been used and cannot be deleted. Disable it instead.");
        }

        voucherRepository.delete(v);
    }


    @Override
    @Transactional(readOnly = true)
    public VoucherResponse getById(Integer id) {
        Voucher v = voucherRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Voucher not found"));

        String tourName = tourService.getTitleById(v.getTourId());
        return VoucherResponse.from(v, tourName);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CustomerVoucherResponse> getAvailableByTourId(Integer tourId, Integer userId) {
        return voucherRepository.findAvailableByTourId(tourId, Instant.now()).stream()
                .map(v -> new CustomerVoucherResponse(
                        v.getId(),
                        v.getVoucherCode(),
                        v.getVoucherType(),
                        v.getDiscountValue(),
                        v.getMaxDiscount(),
                        v.getMinOrderAmount(),
                        v.getValidFrom(),
                        v.getValidTo(),
                        v.getUsageLimit(),
                        v.getUsedCount(),
                        1,
                        userId == null
                                ? null
                                : (voucherUsageService.existsByVoucherIdAndUserId(v.getId(), userId) ? 1 : 0)))
                .toList();
    }


    @Override
    @Transactional(readOnly = true)
    public VoucherApplyResponse apply(VoucherApplyRequest req, Integer userId) {
        return calculate(req.voucherCode(), req.tourId(), req.amount(), userId);
    }


    @Override
    @Transactional(readOnly = true)
    public VoucherApplyResponse calculate(String voucherCode, Integer tourId, BigDecimal amount, Integer userId) {
        Voucher v = voucherRepository.findByVoucherCodeIgnoreCase(voucherCode.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Voucher not found"));

        Instant now = Instant.now();

        if (!v.getTourId().equals(tourId)) {
            throw new BusinessConflictException("VOUCHER_NOT_FOR_TOUR", "Voucher does not apply to this tour");
        }
        if (!Boolean.TRUE.equals(v.getIsActive())) {
            throw new BusinessConflictException("VOUCHER_INACTIVE", "Voucher is not active");
        }
        if (now.isBefore(v.getValidFrom()) || now.isAfter(v.getValidTo())) {
            throw new BusinessConflictException("VOUCHER_EXPIRED", "Voucher is not valid at this time");
        }
        if (v.getUsageLimit() != null && v.getUsedCount() >= v.getUsageLimit()) {
            throw new BusinessConflictException("VOUCHER_USED_UP", "Voucher has no remaining uses");
        }
        if (voucherUsageService.existsByVoucherIdAndUserId(v.getId(), userId)) {
            throw new BusinessConflictException("VOUCHER_ALREADY_USED", "You have already used this voucher");
        }
        if (v.getMinOrderAmount() != null && amount.compareTo(v.getMinOrderAmount()) < 0) {
            throw new BusinessConflictException("VOUCHER_MIN_ORDER",
                    "Order must be at least " + v.getMinOrderAmount());
        }

        BigDecimal discount = switch (v.getVoucherType()) {
            case PERCENTAGE -> amount
                    .multiply(v.getDiscountValue())
                    .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);
            case FIXED_AMOUNT -> v.getDiscountValue();
        };

        if (v.getMaxDiscount() != null) {
            discount = discount.min(v.getMaxDiscount());
        }
        discount = discount.min(amount);

        return new VoucherApplyResponse(
                v.getId(), v.getVoucherCode(), amount, discount, amount.subtract(discount));
    }

    @Override
    @Transactional
    public void redeem(Integer voucherId, Integer userId, Integer bookingId, BigDecimal discountAmount) {
        try {
            VoucherUsage usage = VoucherUsage.builder().voucherId(voucherId).bookingId(bookingId).userId(userId).discountAmount(discountAmount).build();
            voucherUsageService.save(usage);
        } catch (DataIntegrityViolationException e) {
            throw new BusinessConflictException("VOUCHER_ALREADY_USED", "You have already used this voucher");
        }
        if (voucherRepository.increaseUsedCount(voucherId) == 0) {
            throw new BusinessConflictException("VOUCHER_USED_UP", "Voucher has no remaining uses");
        }
    }

    @Override
    @Transactional
    public void release(Integer bookingId) {
        voucherUsageService.findByBookingId(bookingId).ifPresent(u -> {
            voucherRepository.decreaseUsedCount(u.getVoucherId());
            voucherUsageService.delete(u);
        });
    }
}
