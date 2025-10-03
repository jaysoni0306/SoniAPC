package com.journeo.core.service;

import com.journeo.core.client.ItineraryClient;
import com.journeo.core.dto.ItinerarySummary;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ItineraryGatewayService {

    private final ItineraryClient itineraryClient;

    public List<ItinerarySummary> fetchForTour(String tourId) {
        try {
            return itineraryClient.getItinerariesByTourId(tourId);
        } catch (Exception ex) {
            log.warn("Failed to fetch itinerary for tour {}: {}", tourId, ex.getMessage());
            return Collections.emptyList();
        }
    }
}
