package com.sachin.airline;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

interface FlightRepo extends JpaRepository<Flight, Long> {
}

interface PassengerRepo extends JpaRepository<Passenger, Long> {
    List<Passenger> findByFlightId(Long flightId);
}

interface CatalogRepo extends JpaRepository<CatalogItem, Long> {
    List<CatalogItem> findByFlightId(Long flightId);
}
