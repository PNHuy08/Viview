package com.tourbooking.presentation.payment.dto.response;

public record BalanceResponse(long available, long pending, String currency) {}