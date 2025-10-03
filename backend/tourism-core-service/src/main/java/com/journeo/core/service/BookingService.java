package com.journeo.core.service;

import com.journeo.core.domain.Booking;
import com.journeo.core.domain.BookingHistoryEntry;
import com.journeo.core.domain.BookingStatus;
import com.journeo.core.domain.PaymentStatus;
import com.journeo.core.domain.Tour;
import com.journeo.core.domain.TourPackage;
import com.journeo.core.dto.BookingHistoryResponse;
import com.journeo.core.dto.BookingRequest;
import com.journeo.core.dto.BookingResponse;
import com.journeo.core.exception.BadRequestException;
import com.journeo.core.exception.ConflictException;
import com.journeo.core.exception.ResourceNotFoundException;
import com.journeo.core.repository.BookingRepository;
import com.journeo.core.repository.TourRepository;
import com.journeo.core.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final TourRepository tourRepository;
    private final TourPackageService packageService;

    public BookingResponse create(BookingRequest request) {
        var user = userRepository.findById(request.userId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + request.userId()));
        Tour tour = tourRepository.findById(request.tourId())
                .orElseThrow(() -> new ResourceNotFoundException("Tour not found: " + request.tourId()));
        TourPackage tourPackage = packageService.loadEntity(request.packageId());

        if (!tourPackage.getTourId().equals(tour.getId())) {
            throw new BadRequestException("Package does not belong to the specified tour");
        }

        validateTravelDate(request.travelDate(), tourPackage);
        reserveCapacity(tourPackage, request.guests());

        Booking booking = new Booking();
        booking.setUserId(user.getId());
        booking.setTourId(tour.getId());
        booking.setPackageId(tourPackage.getId());
        booking.setTravelDate(request.travelDate());
        booking.setGuests(request.guests());
        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setPaymentStatus(PaymentStatus.UNPAID);
        booking.setHistory(new ArrayList<>());
        booking.getHistory().add(BookingHistoryEntry.builder()
                .timestamp(Instant.now())
                .status(BookingStatus.CONFIRMED)
                .note(request.note() != null ? request.note() : "Booking created")
                .build());

        Booking saved = bookingRepository.save(booking);
        return mapToResponse(saved);
    }

    public BookingResponse getById(String bookingId) {
        return bookingRepository.findById(bookingId)
                .map(this::mapToResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));
    }

    public List<BookingResponse> list(String userId, String tourId) {
        if (userId != null && !userId.isBlank()) {
            return listByUser(userId);
        }
        if (tourId != null && !tourId.isBlank()) {
            return listByTour(tourId);
        }
        return bookingRepository.findAll().stream().map(this::mapToResponse).toList();
    }

    public List<BookingResponse> listByUser(String userId) {
        return bookingRepository.findByUserId(userId).stream().map(this::mapToResponse).toList();
    }

    public List<BookingResponse> listByTour(String tourId) {
        return bookingRepository.findByTourId(tourId).stream().map(this::mapToResponse).toList();
    }

    public BookingResponse cancelBooking(String bookingId, String reason) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new ConflictException("Booking already cancelled");
        }
        booking.setStatus(BookingStatus.CANCELLED);
        booking.getHistory().add(BookingHistoryEntry.builder()
                .timestamp(Instant.now())
                .status(BookingStatus.CANCELLED)
                .note(reason != null ? reason : "Booking cancelled")
                .build());
        Booking saved = bookingRepository.save(booking);

        TourPackage tourPackage = packageService.loadEntity(booking.getPackageId());
        releaseCapacity(tourPackage, booking.getGuests());
        return mapToResponse(saved);
    }

    private void validateTravelDate(LocalDate travelDate, TourPackage tourPackage) {
        if (tourPackage.getAvailableFrom() != null && travelDate.isBefore(tourPackage.getAvailableFrom())) {
            throw new BadRequestException("Selected travel date is before package availability");
        }
        if (tourPackage.getAvailableUntil() != null && travelDate.isAfter(tourPackage.getAvailableUntil())) {
            throw new BadRequestException("Selected travel date is after package availability");
        }
    }

    private void reserveCapacity(TourPackage tourPackage, int guests) {
        boolean success = false;
        int attempts = 0;
        while (!success && attempts < 3) {
            attempts++;
            int available = tourPackage.getCapacity() - tourPackage.getBookedCount();
            if (guests > available) {
                throw new ConflictException("Insufficient capacity for the selected package");
            }
            tourPackage.setBookedCount(tourPackage.getBookedCount() + guests);
            try {
                packageService.saveEntity(tourPackage);
                success = true;
            } catch (OptimisticLockingFailureException ex) {
                tourPackage = packageService.loadEntity(tourPackage.getId());
            }
        }
        if (!success) {
            throw new ConflictException("Could not reserve package capacity, please retry");
        }
    }

    private void releaseCapacity(TourPackage tourPackage, int guests) {
        boolean success = false;
        int attempts = 0;
        while (!success && attempts < 3) {
            attempts++;
            int newBookedCount = Math.max(0, tourPackage.getBookedCount() - guests);
            tourPackage.setBookedCount(newBookedCount);
            try {
                packageService.saveEntity(tourPackage);
                success = true;
            } catch (OptimisticLockingFailureException ex) {
                tourPackage = packageService.loadEntity(tourPackage.getId());
            }
        }
        if (!success) {
            throw new ConflictException("Could not release package capacity, please retry");
        }
    }

    private BookingResponse mapToResponse(Booking booking) {
        List<BookingHistoryResponse> history = booking.getHistory().stream()
                .map(entry -> new BookingHistoryResponse(entry.getTimestamp(), entry.getStatus(), entry.getNote()))
                .toList();
        return new BookingResponse(
                booking.getId(),
                booking.getUserId(),
                booking.getTourId(),
                booking.getPackageId(),
                booking.getTravelDate(),
                booking.getGuests(),
                booking.getStatus(),
                booking.getPaymentStatus(),
                history,
                booking.getCreatedAt(),
                booking.getUpdatedAt()
        );
    }
}
