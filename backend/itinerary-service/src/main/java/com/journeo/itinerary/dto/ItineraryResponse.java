package com.journeo.itinerary.dto;

import java.time.Instant;
import java.util.List;

public record ItineraryResponse(
        String id,
        String tourId,
        String title,
        String description,
        List<String> highlights,
        List<ItineraryDayResponse> days,
        Instant createdAt,
        Instant updatedAt
) {
}
