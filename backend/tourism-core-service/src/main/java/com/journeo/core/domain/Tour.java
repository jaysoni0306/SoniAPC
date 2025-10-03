package com.journeo.core.domain;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document("tours")
public class Tour {

    @Id
    private String id;

    @NotBlank
    @Size(max = 120)
    private String title;

    @NotBlank
    @Size(max = 80)
    private String destination;

    @Size(max = 320)
    private String summary;

    private String description;

    private BigDecimal basePrice;

    private int durationDays;

    private LocalDate startDate;

    private LocalDate endDate;

    @Builder.Default
    private List<String> imageUrls = new ArrayList<>();

    @Builder.Default
    private List<String> tags = new ArrayList<>();

    private boolean featured;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}
