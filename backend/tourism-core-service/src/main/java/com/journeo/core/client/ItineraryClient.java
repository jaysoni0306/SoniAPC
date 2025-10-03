package com.journeo.core.client;

import com.journeo.core.dto.ItinerarySummary;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@FeignClient(name = "itinerary-service", url = "${clients.itinerary-service.url}")
public interface ItineraryClient {

    @GetMapping("/api/itineraries/tour/{tourId}")
    List<ItinerarySummary> getItinerariesByTourId(@PathVariable("tourId") String tourId);
}
