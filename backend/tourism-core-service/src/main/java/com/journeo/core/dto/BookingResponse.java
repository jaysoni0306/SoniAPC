package com.journeo.core.dto;

import com.journeo.core.domain.BookingStatus;
import com.journeo.core.domain.PaymentStatus;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record BookingResponse(
        String id,
        String userId,
        String tourId,
        String packageId,
        LocalDate travelDate,
        int guests,
        BookingStatus status,
        PaymentStatus paymentStatus,
        List<BookingHistoryResponse> history,
        Instant createdAt,
        Instant updatedAt
) {
}
