package com.journeo.core.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record TourPackageResponse(
        String id,
        String tourId,
        String name,
        String description,
        BigDecimal price,
        int capacity,
        int bookedCount,
        LocalDate availableFrom,
        LocalDate availableUntil,
        List<String> inclusions,
        List<String> exclusions,
        Long version,
        Instant createdAt,
        Instant updatedAt
) {
}
