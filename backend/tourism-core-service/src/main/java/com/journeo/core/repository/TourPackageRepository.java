package com.journeo.core.repository;

import com.journeo.core.domain.TourPackage;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface TourPackageRepository extends MongoRepository<TourPackage, String> {

    List<TourPackage> findByTourId(String tourId);

    Optional<TourPackage> findByIdAndTourId(String id, String tourId);

    Optional<TourPackage> findByTourIdAndNameIgnoreCase(String tourId, String name);
}
