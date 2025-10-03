package com.journeo.core.domain;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.annotation.Version;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document("packages")
public class TourPackage {

    @Id
    private String id;

    @Field("tour_id")
    private String tourId;

    @NotBlank
    private String name;

    private String description;

    private BigDecimal price;

    @Positive
    private int capacity;

    private int bookedCount;

    private LocalDate availableFrom;

    private LocalDate availableUntil;

    @Builder.Default
    private List<String> inclusions = new ArrayList<>();

    @Builder.Default
    private List<String> exclusions = new ArrayList<>();

    @Version
    private Long version;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}
