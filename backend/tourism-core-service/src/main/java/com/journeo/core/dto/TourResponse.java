package com.journeo.core.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record TourResponse(
        String id,
        String title,
        String destination,
        String summary,
        String description,
        BigDecimal basePrice,
        int durationDays,
        LocalDate startDate,
        LocalDate endDate,
        List<String> imageUrls,
        List<String> tags,
        boolean featured,
        List<TourPackageResponse> packages,
        List<ItinerarySummary> itineraries,
        Instant createdAt,
        Instant updatedAt
) {
}
