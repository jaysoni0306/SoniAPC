package com.journeo.core.domain;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookingHistoryEntry {

    private Instant timestamp;
    private BookingStatus status;
    private String note;
}
