package com.journeo.core.dto;

import com.journeo.core.domain.BookingStatus;

import java.time.Instant;

public record BookingHistoryResponse(
        Instant timestamp,
        BookingStatus status,
        String note
) {
}
