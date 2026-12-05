package com.tourbooking.presentation.payment;

import com.tourbooking.application.payment.PaymentGateway;
import com.tourbooking.application.payment.PaymentService;
import com.tourbooking.domain.payment.PaymentEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/stripe")
@RequiredArgsConstructor
public class StripeWebhookController {
    private final PaymentGateway paymentGateway;
    private final PaymentService paymentService;

    @PostMapping("/webhook")
    public ResponseEntity<Void> handle(@RequestBody String payload,
                                       @RequestHeader("Stripe-Signature") String signature) {
        PaymentEvent event = paymentGateway.parseWebhook(payload, signature);
        System.out.println(">>>>LOG: "+signature);
        switch (event.type()) {
            case SUCCEEDED -> paymentService.handlePaymentSucceeded(event.providerPaymentId());
            case FAILED    -> paymentService.handlePaymentFailed(event.providerPaymentId());
            case EXPIRED   -> paymentService.handlePaymentExpired(event.providerPaymentId());
            case OTHER     -> { }
        }
        return ResponseEntity.ok().build();
    }
}
