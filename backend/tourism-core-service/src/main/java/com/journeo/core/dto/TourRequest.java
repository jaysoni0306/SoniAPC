package com.journeo.core.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record TourRequest(
        @NotBlank @Size(max = 120) String title,
        @NotBlank @Size(max = 80) String destination,
        @Size(max = 320) String summary,
        String description,
        @NotNull BigDecimal basePrice,
        int durationDays,
        LocalDate startDate,
        LocalDate endDate,
        List<String> imageUrls,
        List<String> tags,
        Boolean featured
) {
}
