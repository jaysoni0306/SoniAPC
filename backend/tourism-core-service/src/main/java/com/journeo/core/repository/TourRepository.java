package com.journeo.core.repository;

import com.journeo.core.domain.Tour;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface TourRepository extends MongoRepository<Tour, String> {

    Page<Tour> findByFeaturedTrue(Pageable pageable);

    Optional<Tour> findByTitleIgnoreCase(String title);
}
