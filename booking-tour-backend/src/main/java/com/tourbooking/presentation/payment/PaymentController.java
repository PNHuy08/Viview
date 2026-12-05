package com.tourbooking.presentation.payment;

import com.tourbooking.application.payment.PaymentService;
import com.tourbooking.domain.payment.PaymentStatus;
import com.tourbooking.infrastructure.security.CustomUserDetail;
import com.tourbooking.presentation.payment.dto.request.CreatePaymentRequest;
import com.tourbooking.presentation.payment.dto.response.*;
import com.tourbooking.shared.api.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.nio.file.attribute.UserPrincipal;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {
    private final PaymentService service;
    private final PaymentService paymentService;

    @PostMapping
    public ResponseEntity<ApiResponse<PaymentResponse>> create(@AuthenticationPrincipal CustomUserDetail u,
            @Valid @RequestBody CreatePaymentRequest r) {
        System.out.println(">>>LOG: Payment");
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(201, "PAYMENT_CREATED",
                "Payment created successfully", service.create(u.getId(), r)));
    }

    @PostMapping("/{id}/refund")
    @PreAuthorize("hasAuthority('PAYMENT_REFUND_OWN') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<RefundResponse>> refund(@PathVariable Integer id) {
        RefundResponse response = service.refund(id);
        return ResponseEntity.ok().body(ApiResponse.success(200,"REFUND_SUCCUSS","Refund successfully",response));
    }


    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','TOUR_MANAGER')")
    public ResponseEntity<ApiResponse<Page<PaymentAdminRowResponse>>> getPayments(
            @RequestParam(required = false) PaymentStatus status,
            @RequestParam(required = false) String method,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<PaymentAdminRowResponse> responses =  paymentService.getPayments(status, method,page,size);
        return ResponseEntity.ok().body(ApiResponse.success(200,"GET_SUCCESS","get ok bro",responses));
    }


    @GetMapping("/balance")
    @PreAuthorize("hasAnyRole('ADMIN','TOUR_MANAGER')")
    public ResponseEntity<ApiResponse<BalanceResponse>> getBalance() {
        BalanceResponse balanceResponse =  paymentService.getStripeBalance();
        return ResponseEntity.ok().body(ApiResponse.success(200,"GET_SUCCESS","get ok bro",balanceResponse));

    }

    @GetMapping("/paid/count")
    @PreAuthorize("hasAnyRole('ADMIN','TOUR_MANAGER')")
    public ResponseEntity<ApiResponse<PaymentCountResponse>> countPaid() {
        PaymentCountResponse response =  paymentService.countPayments();
        return ResponseEntity.ok().body(ApiResponse.success(200,"GET_SUCCESS","get ok bro",response));
    }


    @GetMapping("/pending/count")
    @PreAuthorize("hasAnyRole('ADMIN','TOUR_MANAGER')")
    public ResponseEntity<ApiResponse<Long>> countPending() {
        Long pending =  paymentService.countPending();
        return ResponseEntity.ok().body(ApiResponse.success(200,"GET_SUCCESS","get ok bro",pending));
    }
//    @PostMapping("/{id}/simulate-success")
//    public ResponseEntity<ApiResponse<PaymentConfirmationResponse>> success(@AuthenticationPrincipal CustomUserDetail u,
//            @PathVariable Integer id) {
//        return ResponseEntity.ok(ApiResponse.success(200, "PAYMENT_SUCCESS",
//                "Mock payment simulated successfully and booking confirmed", service.simulateSuccess(u.getId(), id)));
//    }
}
