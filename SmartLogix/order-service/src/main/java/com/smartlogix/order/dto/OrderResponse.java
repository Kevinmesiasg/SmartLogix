package com.smartlogix.order.dto;

import com.smartlogix.order.domain.OrderStatus;
import com.smartlogix.order.domain.PaymentMethod;
import com.smartlogix.order.domain.PaymentStatus;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;

public record OrderResponse(
        String orderNumber,
        OrderStatus status,
        BigDecimal totalAmount,
        BigDecimal shippingCost,
        String trackingCode,
        String reason,
        OffsetDateTime createdAt,
        PaymentMethod paymentMethod,
        PaymentStatus paymentStatus,
        String paymentTransactionCode,
        List<OrderLineResponse> lines
) {
}
