package com.journeo.core.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record BookingRequest(
        @NotBlank String userId,
        @NotBlank String tourId,
        @NotBlank String packageId,
        @NotNull LocalDate travelDate,
        @Min(1) int guests,
        String note
) {
}
