package com.journeo.itinerary.dto;

import java.util.List;

public record ItineraryDayResponse(
        int dayNumber,
        String headline,
        List<String> activities
) {
}
