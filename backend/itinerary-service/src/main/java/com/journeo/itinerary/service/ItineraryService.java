package com.journeo.itinerary.service;

import com.journeo.itinerary.domain.Itinerary;
import com.journeo.itinerary.domain.ItineraryDay;
import com.journeo.itinerary.dto.ItineraryDayRequest;
import com.journeo.itinerary.dto.ItineraryDayResponse;
import com.journeo.itinerary.dto.ItineraryRequest;
import com.journeo.itinerary.dto.ItineraryResponse;
import com.journeo.itinerary.exception.ResourceNotFoundException;
import com.journeo.itinerary.repository.ItineraryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.CollectionUtils;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ItineraryService {

    private final ItineraryRepository itineraryRepository;

    public ItineraryResponse create(ItineraryRequest request) {
        Itinerary itinerary = new Itinerary();
        applyRequest(itinerary, request);
        Itinerary saved = itineraryRepository.save(itinerary);
        return mapToResponse(saved);
    }

    public ItineraryResponse update(String id, ItineraryRequest request) {
        Itinerary itinerary = itineraryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Itinerary not found: " + id));
        applyRequest(itinerary, request);
        Itinerary saved = itineraryRepository.save(itinerary);
        return mapToResponse(saved);
    }

    public ItineraryResponse getById(String id) {
        return itineraryRepository.findById(id)
                .map(this::mapToResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Itinerary not found: " + id));
    }

    public List<ItineraryResponse> listByTour(String tourId) {
        return itineraryRepository.findByTourId(tourId).stream().map(this::mapToResponse).toList();
    }

    public void delete(String id) {
        if (!itineraryRepository.existsById(id)) {
            throw new ResourceNotFoundException("Itinerary not found: " + id);
        }
        itineraryRepository.deleteById(id);
    }

    private void applyRequest(Itinerary itinerary, ItineraryRequest request) {
        itinerary.setTourId(request.tourId());
        itinerary.setTitle(request.title());
        itinerary.setDescription(request.description());
        itinerary.setHighlights(CollectionUtils.isEmpty(request.highlights())
                ? new ArrayList<>()
                : new ArrayList<>(request.highlights()));
        itinerary.setDays(mapDays(request.days()));
    }

    private List<ItineraryDay> mapDays(List<ItineraryDayRequest> requests) {
        if (CollectionUtils.isEmpty(requests)) {
            return new ArrayList<>();
        }
        return requests.stream()
                .map(day -> ItineraryDay.builder()
                        .dayNumber(day.dayNumber())
                        .headline(day.headline())
                        .activities(CollectionUtils.isEmpty(day.activities())
                                ? new ArrayList<>()
                                : new ArrayList<>(day.activities()))
                        .build())
                .sorted((a, b) -> Integer.compare(a.getDayNumber(), b.getDayNumber()))
                .toList();
    }

    private ItineraryResponse mapToResponse(Itinerary itinerary) {
        List<ItineraryDayResponse> days = itinerary.getDays().stream()
                .map(day -> new ItineraryDayResponse(day.getDayNumber(), day.getHeadline(), day.getActivities()))
                .toList();
        return new ItineraryResponse(
                itinerary.getId(),
                itinerary.getTourId(),
                itinerary.getTitle(),
                itinerary.getDescription(),
                itinerary.getHighlights(),
                days,
                itinerary.getCreatedAt(),
                itinerary.getUpdatedAt()
        );
    }
}
