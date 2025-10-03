package com.journeo.itinerary.domain;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document("itineraries")
public class Itinerary {

    @Id
    private String id;

    @NotBlank
    @Indexed
    private String tourId;

    @NotBlank
    private String title;

    private String description;

    @Builder.Default
    private List<String> highlights = new ArrayList<>();

    @Builder.Default
    private List<ItineraryDay> days = new ArrayList<>();

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}
