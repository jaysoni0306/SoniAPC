package com.journeo.itinerary.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

import java.util.List;

public record ItineraryDayRequest(
        @Min(1) int dayNumber,
        @NotBlank String headline,
        List<String> activities
) {
}
