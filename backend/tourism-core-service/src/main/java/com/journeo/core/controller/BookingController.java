package com.journeo.core.controller;

import com.journeo.core.dto.BookingRequest;
import com.journeo.core.dto.BookingResponse;
import com.journeo.core.service.BookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    @PostMapping
    @PreAuthorize("hasAnyRole('TOURIST','ADMIN')")
    public ResponseEntity<BookingResponse> create(@Valid @RequestBody BookingRequest request) {
        return ResponseEntity.ok(bookingService.create(request));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<BookingResponse>> list(@RequestParam(name = "userId", required = false) String userId,
                                                      @RequestParam(name = "tourId", required = false) String tourId) {
        return ResponseEntity.ok(bookingService.list(userId, tourId));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('TOURIST','ADMIN')")
    public ResponseEntity<BookingResponse> get(@PathVariable("id") String id) {
        return ResponseEntity.ok(bookingService.getById(id));
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasAnyRole('TOURIST','ADMIN')")
    public ResponseEntity<List<BookingResponse>> byUser(@PathVariable("userId") String userId) {
        return ResponseEntity.ok(bookingService.listByUser(userId));
    }

    @GetMapping("/tour/{tourId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<BookingResponse>> byTour(@PathVariable("tourId") String tourId) {
        return ResponseEntity.ok(bookingService.listByTour(tourId));
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('TOURIST','ADMIN')")
    public ResponseEntity<BookingResponse> cancel(@PathVariable("id") String id,
                                                  @RequestParam(name = "reason", required = false) String reason) {
        return ResponseEntity.ok(bookingService.cancelBooking(id, reason));
    }
}
