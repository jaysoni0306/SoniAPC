package com.journeo.core.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record TourPackageRequest(
        @NotBlank String tourId,
        @NotBlank String name,
        String description,
        @NotNull BigDecimal price,
        @Min(1) int capacity,
        LocalDate availableFrom,
        LocalDate availableUntil,
        List<String> inclusions,
        List<String> exclusions
) {
}
