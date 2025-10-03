package com.journeo.itinerary.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;

import java.util.List;

public record ItineraryRequest(
        @NotBlank String tourId,
        @NotBlank String title,
        String description,
        List<String> highlights,
        @Valid List<ItineraryDayRequest> days
) {
}
