package com.journeo.core.controller;

import com.journeo.core.dto.TourPackageRequest;
import com.journeo.core.dto.TourPackageResponse;
import com.journeo.core.service.TourPackageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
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
@RequestMapping("/api/packages")
@RequiredArgsConstructor
public class TourPackageController {

    private final TourPackageService packageService;

    @GetMapping("/{id}")
    public ResponseEntity<TourPackageResponse> getById(@PathVariable("id") String id) {
        return ResponseEntity.ok(packageService.getById(id));
    }

    @GetMapping("/tour/{tourId}")
    public ResponseEntity<List<TourPackageResponse>> getByTour(@PathVariable("tourId") String tourId) {
        return ResponseEntity.ok(packageService.findByTourId(tourId));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TourPackageResponse> create(@Valid @RequestBody TourPackageRequest request) {
        return ResponseEntity.ok(packageService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TourPackageResponse> update(@PathVariable("id") String id,
                                                      @Valid @RequestBody TourPackageRequest request) {
        return ResponseEntity.ok(packageService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable("id") String id) {
        packageService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
