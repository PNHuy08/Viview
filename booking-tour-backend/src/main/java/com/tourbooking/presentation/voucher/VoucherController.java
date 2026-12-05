package com.tourbooking.presentation.voucher;

import com.tourbooking.application.voucher.VoucherService;
import com.tourbooking.infrastructure.security.CustomUserDetail;
import com.tourbooking.presentation.voucher.dto.request.VoucherApplyRequest;
import com.tourbooking.presentation.voucher.dto.request.VoucherCreateRequest;
import com.tourbooking.presentation.voucher.dto.response.CustomerVoucherResponse;
import com.tourbooking.presentation.voucher.dto.response.VoucherApplyResponse;
import com.tourbooking.presentation.voucher.dto.response.VoucherResponse;
import com.tourbooking.shared.api.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vouchers")
@RequiredArgsConstructor
public class VoucherController {
    private final VoucherService voucherService;
    @PostMapping("/apply")
    public ResponseEntity<ApiResponse<VoucherApplyResponse>> apply(@Valid @RequestBody VoucherApplyRequest req, @AuthenticationPrincipal CustomUserDetail u) {
        VoucherApplyResponse response = this.voucherService.apply(req,u.getId());
        System.out.println(">>>APPLY: "+req.tourId());
        return ResponseEntity.ok(ApiResponse.success(200,"APPLY_SUCCESS","Apply voucher successfully",response));
    }

    @PostMapping
    @PreAuthorize("hasRole('TOUR_MANAGER')")
    public ResponseEntity<ApiResponse<VoucherResponse>> create(@Valid @RequestBody VoucherCreateRequest req) {
        VoucherResponse response = this.voucherService.create(req);
        System.out.println(">>CREATED: "+response.voucherCode()+" TourID: "+ response.tourId());

        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(201,"CREATE_SUCCESS","Create voucher successfully",response));
    }

    // VoucherController
    @PatchMapping("/{id}/toggle-active")
    @PreAuthorize("hasRole('TOUR_MANAGER')")
    public  ResponseEntity<ApiResponse<VoucherResponse>> toggleActive(@PathVariable Integer id) {
        VoucherResponse response = this.voucherService.toggleActive(id);
        return ResponseEntity.ok(ApiResponse.success(200,"TOGGLE_SUCCESS","Toggle status success",response));
    }


    @GetMapping
    @PreAuthorize("hasRole('TOUR_MANAGER')")
    public ResponseEntity<ApiResponse<List<VoucherResponse>>> getAll() {
        List<VoucherResponse> responses = voucherService.getAll();
        return ResponseEntity.ok(ApiResponse.success(200,"GET_SUCCESS","Get all successfully",responses));
    }


    // VoucherController
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('TOUR_MANAGER')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Integer id) {
        voucherService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(204,"DELETE_SUCCESS","Delete voucher success",null));
    }


    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<VoucherResponse>> getById(@PathVariable Integer id) {
        VoucherResponse response = voucherService.getById(id);
        return ResponseEntity.ok(ApiResponse.success(200,"GET_SUCCESS","Get tour successfully",response));
    }


    @GetMapping("/tour/{tourId}")
    public ResponseEntity<ApiResponse<List<CustomerVoucherResponse>>> getByTour(@PathVariable Integer tourId,@AuthenticationPrincipal CustomUserDetail u) {
        Integer userId = u.getId();
        List<CustomerVoucherResponse> response = voucherService.getAvailableByTourId(tourId, userId);
        return ResponseEntity.ok(ApiResponse.success(200,"GET_SUCCESS","Get all success",response));
    }
}



