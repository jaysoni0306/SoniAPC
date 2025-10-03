package com.journeo.itinerary.repository;

import com.journeo.itinerary.domain.Itinerary;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ItineraryRepository extends MongoRepository<Itinerary, String> {

    List<Itinerary> findByTourId(String tourId);
}
