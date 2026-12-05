package com.tourbooking.infrastructure.integration.stripe;

import com.stripe.Stripe;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.exception.StripeException;
import com.stripe.model.Balance;
import com.stripe.model.Event;
import com.stripe.model.Refund;
import com.stripe.model.checkout.Session;
import com.stripe.net.Webhook;
import com.stripe.param.RefundCreateParams;
import com.stripe.param.checkout.SessionCreateParams;
import com.tourbooking.application.payment.PaymentGateway;
import com.tourbooking.application.payment.PaymentSessionResult;
import com.tourbooking.domain.payment.PaymentEvent;
import com.tourbooking.domain.payment.PaymentEventType;
import com.tourbooking.presentation.payment.dto.response.BalanceResponse;
import com.tourbooking.shared.exception.BusinessConflictException;
import com.tourbooking.shared.exception.InvalidWebhookSignatureException;
import com.tourbooking.shared.exception.PaymentGatewayException;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;

@Service
public class StripeService implements PaymentGateway {
    @Value("${stripe.success-url}")
    private  String successUrl;
    @Value("${stripe.cancel-url}")
    private  String cancelUrl;

    @Value("${stripe.secret-key}")
    private String secretKey;

    @Value("${stripe.webhook-secret}")
    private String webhookSecret;


    @PostConstruct
    private void init(){
        Stripe.apiKey = this.secretKey;
    }

    @Override
    public PaymentSessionResult createPayment(BigDecimal amount, String currency, Integer paymentId, Integer bookingId) {
        System.out.println(">>>>CREATE: "+amount);
        long expiresAt = Instant.now().plusSeconds(10 * 60).getEpochSecond();
        SessionCreateParams params = SessionCreateParams.builder()
                .setMode(SessionCreateParams.Mode.PAYMENT)
                .setSuccessUrl(this.successUrl+"?bookingId="+bookingId+"&"+"paymentId="+paymentId)
                .setCancelUrl(this.cancelUrl)
                .setExpiresAt(Instant.now().plus(31, ChronoUnit.MINUTES).getEpochSecond())
                .putMetadata("paymentId",paymentId.toString())
                .putMetadata("expiresAt",String.valueOf(expiresAt))
                .addLineItem(SessionCreateParams.LineItem.builder()
                        .setQuantity(1L)
                        .setPriceData(SessionCreateParams.LineItem.PriceData.builder()
                                .setCurrency(currency)
                                .setUnitAmount(amount.longValueExact())
                                .setProductData(SessionCreateParams.LineItem.PriceData.ProductData.builder()
                                        .setName("Tour booking #" + paymentId)
                                        .build())
                                .build())
                        .build())
                .build();
        try {
            Session session = Session.create(params);
            Map<String, String> metadata = session.getMetadata();
            Integer expires = null;
            if (metadata != null && metadata.get("expiresAt") != null) {
                expires = Integer.valueOf(metadata.get("expiresAt"));
            }
            return new PaymentSessionResult(session.getId(), session.getUrl(),Long.valueOf(expires));
        } catch (StripeException e) {
            throw new PaymentGatewayException("Cannot create Stripe session", e);
        }
    }

    @Override
    public PaymentEvent parseWebhook(String payload, String signatureHeader) {
        Event event;
        try {
            //sai thì ném SignatureVerificationException
            event = Webhook.constructEvent(payload, signatureHeader, webhookSecret);
        } catch (SignatureVerificationException e) {
            throw new InvalidWebhookSignatureException("Invalid Stripe signature", e);
        }

        PaymentEventType type = switch (event.getType()) {
            case "checkout.session.completed" -> PaymentEventType.SUCCEEDED;
            case "checkout.session.expired"   -> PaymentEventType.EXPIRED;
            default                            -> PaymentEventType.OTHER;
        };

        if (type == PaymentEventType.OTHER) {
            return new PaymentEvent(PaymentEventType.OTHER, null);
        }

        Session session = (Session) event.getDataObjectDeserializer().getObject()
                .orElseThrow(() -> new PaymentGatewayException("Cannot deserialize Stripe event", null));

        return new PaymentEvent(type, session.getId());
    }

    @Override
    public void refund(String sessionId) { // Bỏ tham số amount
        try {
            Session session = Session.retrieve(sessionId);
            RefundCreateParams params = RefundCreateParams.builder()
                    .setPaymentIntent(session.getPaymentIntent())
                    .build(); // Không setAmount -> Stripe tự hoàn đúng 100%
            Refund.create(params);
        } catch (StripeException e) {
            throw new PaymentGatewayException("Cannot refund Stripe payment", e);
        }
    }


    @Override
    public BalanceResponse getBalance(String currency) {
        try {
            Balance balance = Balance.retrieve();

            balance.getAvailable().forEach(a ->
                    System.out.println("AVAILABLE: " + a.getAmount() + " " + a.getCurrency()));
            balance.getPending().forEach(p ->
                    System.out.println("PENDING: " + p.getAmount() + " " + p.getCurrency()));
            long available = balance.getAvailable().stream()
                    .filter(a -> a.getCurrency().equalsIgnoreCase(currency))
                    .mapToLong(Balance.Available::getAmount)
                    .sum();

            long pending = balance.getPending().stream()
                    .filter(p -> p.getCurrency().equalsIgnoreCase(currency))
                    .mapToLong(Balance.Pending::getAmount)
                    .sum();

            return new BalanceResponse(available, pending, currency.toLowerCase());
        } catch (StripeException e) {
            throw new BusinessConflictException("STRIPE_BALANCE_FAILED",
                    "Không thể lấy số dư Stripe: " + e.getMessage());
        }
    }
}
