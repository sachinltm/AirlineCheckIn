package com.sachin.airline;

import org.jspecify.annotations.NonNull;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:4200")

public class ApiController {
    private static final Logger log =
            LoggerFactory.getLogger(ApiController.class);
    private final FlightRepo flights;
    private final PassengerRepo passengers;
    private final CatalogRepo catalog;

    public ApiController(FlightRepo f, PassengerRepo p, CatalogRepo c) {
        flights = f;
        passengers = p;
        catalog = c;
    }

    @GetMapping("/flights")
    public List<Flight> flights() {
        return flights.findAll();
    }

    @GetMapping("/flights/{id}/passengers")
    public List<Passenger> passengers(@PathVariable Long id) {

        log.info("STEP 1: API called for flight {}", id);

        try {
            ensureFlight(id);

            log.info("STEP 2: Flight found");

            List<Passenger> result =
                    passengers.findByFlightId(id);

            log.info("STEP 3: Found {} passengers", result.size());

            return result;

        } catch (Exception e) {

            log.error("PASSENGER API ERROR", e);

            throw e;
        }
    }
    @PostMapping("/flights/{id}/passengers")
    public Passenger add(@PathVariable Long id, @RequestBody Passenger p) {
        ensureFlight(id);
        p.id = null;
        p.flightId = id;
        validate(p, null);
        return passengers.save(p);
    }

    @PutMapping("/passengers/{id}")
    public Passenger update(@PathVariable Long id, @RequestBody @NonNull Passenger p) {
        Passenger old = passengers.findById(id).orElseThrow(() -> notFound("Passenger"));
        p.id = id;
        p.flightId = old.flightId;
        validate(p, id);
        return passengers.save(p);
    }

    @DeleteMapping("/passengers/{id}")
    public void delete(@PathVariable Long id) {
        if (!passengers.existsById(id)) throw notFound("Passenger");
        passengers.deleteById(id);
    }

    @GetMapping("/flights/{id}/catalog")
    public List<CatalogItem> catalog(@PathVariable Long id) {
        ensureFlight(id);
        return catalog.findByFlightId(id);
    }

    @PostMapping("/flights/{id}/catalog")
    public CatalogItem addCatalog(@PathVariable Long id, @RequestBody CatalogItem item) {
        ensureFlight(id);
        item.id = null;
        item.flightId = id;
        validateItem(item);
        return catalog.save(item);
    }

    @PutMapping("/catalog/{id}")
    public CatalogItem updateCatalog(@PathVariable Long id, @RequestBody CatalogItem item) {
        CatalogItem old = catalog.findById(id).orElseThrow(() -> notFound("Item"));
        item.id = id;
        item.flightId = old.flightId;
        validateItem(item);
        return catalog.save(item);
    }

    @DeleteMapping("/catalog/{id}")
    public void deleteCatalog(@PathVariable Long id) {
        if (!catalog.existsById(id)) throw notFound("Item");
        catalog.deleteById(id);
    }

    private void ensureFlight(Long id) {
        if (!flights.existsById(id)) throw notFound("Flight");
    }

    private ResponseStatusException notFound(String s) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, s + " not found");
    }

    private void validate(Passenger p, Long existing) {
        if (p.name == null || p.name.isBlank() || p.seat == null || !p.seat.matches("[1-6][A-D]"))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name and valid seat (1A-6D) required");
        for (Passenger other : passengers.findByFlightId(p.flightId)) {
            if (!Objects.equals(other.id, existing) && other.seat.equalsIgnoreCase(p.seat))
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Seat already assigned");
        }
    }

    private void validateItem(CatalogItem i) {
        if (i.name == null || i.name.isBlank() || !List.of("ANCILLARY", "MEAL", "SHOP").contains(i.type))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Valid type and name required");
    }
}
