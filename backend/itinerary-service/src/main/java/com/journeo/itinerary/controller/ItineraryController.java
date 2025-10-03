package com.journeo.itinerary.controller;

import com.journeo.itinerary.dto.ItineraryRequest;
import com.journeo.itinerary.dto.ItineraryResponse;
import com.journeo.itinerary.service.ItineraryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/itineraries")
@RequiredArgsConstructor
public class ItineraryController {

    private final ItineraryService itineraryService;

    @GetMapping("/{id}")
    public ResponseEntity<ItineraryResponse> getById(@PathVariable("id") String id) {
        return ResponseEntity.ok(itineraryService.getById(id));
    }

    @GetMapping("/tour/{tourId}")
    public ResponseEntity<List<ItineraryResponse>> byTour(@PathVariable("tourId") String tourId) {
        return ResponseEntity.ok(itineraryService.listByTour(tourId));
    }

    @PostMapping
    public ResponseEntity<ItineraryResponse> create(@Valid @RequestBody ItineraryRequest request) {
        return ResponseEntity.ok(itineraryService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ItineraryResponse> update(@PathVariable("id") String id,
                                                    @Valid @RequestBody ItineraryRequest request) {
        return ResponseEntity.ok(itineraryService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable("id") String id) {
        itineraryService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
