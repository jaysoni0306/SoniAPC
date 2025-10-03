package com.journeo.core.service;

import com.journeo.core.domain.TourPackage;
import com.journeo.core.dto.TourPackageRequest;
import com.journeo.core.dto.TourPackageResponse;
import com.journeo.core.exception.ResourceNotFoundException;
import com.journeo.core.repository.TourPackageRepository;
import com.journeo.core.repository.TourRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.CollectionUtils;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TourPackageService {

    private final TourPackageRepository packageRepository;
    private final TourRepository tourRepository;

    public TourPackageResponse create(TourPackageRequest request) {
        ensureTourExists(request.tourId());
        TourPackage tourPackage = buildEntity(new TourPackage(), request);
        TourPackage saved = packageRepository.save(tourPackage);
        return mapToResponse(saved);
    }

    public TourPackageResponse update(String packageId, TourPackageRequest request) {
        TourPackage existing = packageRepository.findById(packageId)
                .orElseThrow(() -> new ResourceNotFoundException("Package not found: " + packageId));
        if (!existing.getTourId().equals(request.tourId())) {
            ensureTourExists(request.tourId());
            existing.setTourId(request.tourId());
        }
        TourPackage updated = buildEntity(existing, request);
        TourPackage saved = packageRepository.save(updated);
        return mapToResponse(saved);
    }

    public void delete(String packageId) {
        if (!packageRepository.existsById(packageId)) {
            throw new ResourceNotFoundException("Package not found: " + packageId);
        }
        packageRepository.deleteById(packageId);
    }

    public List<TourPackageResponse> findByTourId(String tourId) {
        List<TourPackage> packages = packageRepository.findByTourId(tourId);
        return packages.stream().map(this::mapToResponse).toList();
    }

    public TourPackageResponse getById(String packageId) {
        return packageRepository.findById(packageId)
                .map(this::mapToResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Package not found: " + packageId));
    }

    public TourPackage loadEntity(String packageId) {
        return packageRepository.findById(packageId)
                .orElseThrow(() -> new ResourceNotFoundException("Package not found: " + packageId));
    }

    public TourPackage saveEntity(TourPackage tourPackage) {
        return packageRepository.save(tourPackage);
    }

    private TourPackage buildEntity(TourPackage entity, TourPackageRequest request) {
        entity.setTourId(request.tourId());
        entity.setName(request.name());
        entity.setDescription(request.description());
        entity.setPrice(request.price());
        entity.setCapacity(request.capacity());
        entity.setAvailableFrom(request.availableFrom());
        entity.setAvailableUntil(request.availableUntil());
        entity.setInclusions(CollectionUtils.isEmpty(request.inclusions()) ? new ArrayList<>() : new ArrayList<>(request.inclusions()));
        entity.setExclusions(CollectionUtils.isEmpty(request.exclusions()) ? new ArrayList<>() : new ArrayList<>(request.exclusions()));
        return entity;
    }

    private void ensureTourExists(String tourId) {
        if (!tourRepository.existsById(tourId)) {
            throw new ResourceNotFoundException("Tour not found: " + tourId);
        }
    }

    private TourPackageResponse mapToResponse(TourPackage entity) {
        return new TourPackageResponse(
                entity.getId(),
                entity.getTourId(),
                entity.getName(),
                entity.getDescription(),
                entity.getPrice(),
                entity.getCapacity(),
                entity.getBookedCount(),
                entity.getAvailableFrom(),
                entity.getAvailableUntil(),
                entity.getInclusions(),
                entity.getExclusions(),
                entity.getVersion(),
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }
}
