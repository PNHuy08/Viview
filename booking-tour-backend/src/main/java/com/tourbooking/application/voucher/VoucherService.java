package com.tourbooking.application.voucher;

import com.tourbooking.domain.vourcher.Voucher;
import com.tourbooking.presentation.voucher.dto.request.VoucherApplyRequest;
import com.tourbooking.presentation.voucher.dto.request.VoucherCreateRequest;
import com.tourbooking.presentation.voucher.dto.response.CustomerVoucherResponse;
import com.tourbooking.presentation.voucher.dto.response.VoucherApplyResponse;
import com.tourbooking.presentation.voucher.dto.response.VoucherResponse;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface VoucherService {
    VoucherResponse create(VoucherCreateRequest req);
    VoucherApplyResponse apply(VoucherApplyRequest req, Integer userId);
    // VoucherService (interface)
    VoucherResponse toggleActive(Integer id);
    List<VoucherResponse> getAll();
    void delete(Integer id);
    VoucherResponse getById(Integer id);
    List<CustomerVoucherResponse> getAvailableByTourId(Integer tourId, Integer userId);
//    List<CustomerVoucherResponse> getByTourId(Integer tourId);

    VoucherApplyResponse calculate(String voucherCode, Integer tourId, BigDecimal amount, Integer userId);
    void redeem(Integer voucherId, Integer userId, Integer bookingId, BigDecimal discountAmount);
    void release(Integer bookingId);
}
