package com.journeo.core.dto;

import java.util.List;

public record ItinerarySummary(
        String id,
        String tourId,
        String title,
        String description,
        List<ItineraryDaySummary> days
) {

    public record ItineraryDaySummary(
            int dayNumber,
            String headline,
            List<String> activities
    ) {
    }
}
