package com.journeo.core.service;

import com.journeo.core.domain.Tour;
import com.journeo.core.dto.ItinerarySummary;
import com.journeo.core.dto.TourPackageResponse;
import com.journeo.core.dto.TourRequest;
import com.journeo.core.dto.TourResponse;
import com.journeo.core.exception.ResourceNotFoundException;
import com.journeo.core.repository.TourRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.util.CollectionUtils;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class TourService {

    private final TourRepository tourRepository;
    private final TourPackageService packageService;
    private final ItineraryGatewayService itineraryGatewayService;

    public TourResponse create(TourRequest request) {
        Tour tour = new Tour();
        applyRequest(tour, request);
        Tour saved = tourRepository.save(tour);
        return mapToResponse(saved);
    }

    public TourResponse update(String tourId, TourRequest request) {
        Tour tour = tourRepository.findById(tourId)
                .orElseThrow(() -> new ResourceNotFoundException("Tour not found: " + tourId));
        applyRequest(tour, request);
        Tour saved = tourRepository.save(tour);
        return mapToResponse(saved);
    }

    public TourResponse getById(String id) {
        Tour tour = tourRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tour not found: " + id));
        return mapToResponse(tour);
    }

    public Page<TourResponse> list(Pageable pageable) {
        return tourRepository.findAll(pageable).map(this::mapToResponse);
    }

    public void delete(String id) {
        if (!tourRepository.existsById(id)) {
            throw new ResourceNotFoundException("Tour not found: " + id);
        }
        tourRepository.deleteById(id);
    }

    public Page<TourResponse> listFeatured(Pageable pageable) {
        return tourRepository.findByFeaturedTrue(pageable).map(this::mapToResponse);
    }

    private void applyRequest(Tour tour, TourRequest request) {
        tour.setTitle(request.title());
        tour.setDestination(request.destination());
        tour.setSummary(request.summary());
        tour.setDescription(request.description());
        tour.setBasePrice(request.basePrice());
        tour.setDurationDays(request.durationDays());
        tour.setStartDate(request.startDate());
        tour.setEndDate(request.endDate());
        tour.setFeatured(Optional.ofNullable(request.featured()).orElse(false));
        tour.setImageUrls(CollectionUtils.isEmpty(request.imageUrls()) ? new ArrayList<>() : new ArrayList<>(request.imageUrls()));
        tour.setTags(CollectionUtils.isEmpty(request.tags()) ? new ArrayList<>() : new ArrayList<>(request.tags()));
    }

    private TourResponse mapToResponse(Tour tour) {
    List<TourPackageResponse> packages = packageService.findByTourId(tour.getId());
    List<ItinerarySummary> itineraries = tour.getId() == null
        ? List.of()
        : itineraryGatewayService.fetchForTour(tour.getId());
        return new TourResponse(
                tour.getId(),
                tour.getTitle(),
                tour.getDestination(),
                tour.getSummary(),
                tour.getDescription(),
                tour.getBasePrice(),
                tour.getDurationDays(),
                tour.getStartDate(),
                tour.getEndDate(),
                tour.getImageUrls(),
                tour.getTags(),
                tour.isFeatured(),
                packages,
                itineraries,
                tour.getCreatedAt(),
                tour.getUpdatedAt()
        );
    }
}
