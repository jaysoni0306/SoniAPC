package com.journeo.core.domain;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document("bookings")
public class Booking {

    @Id
    private String id;

    @NotBlank
    @Field("user_id")
    private String userId;

    @NotBlank
    @Field("tour_id")
    private String tourId;

    @NotBlank
    @Field("package_id")
    private String packageId;

    @NotNull
    private LocalDate travelDate;

    @Min(1)
    private int guests;

    private BookingStatus status;

    private PaymentStatus paymentStatus;

    @Builder.Default
    private List<BookingHistoryEntry> history = new ArrayList<>();

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}
