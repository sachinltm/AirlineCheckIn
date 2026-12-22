package com.sachin.airline;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SeedData {
    @Bean
    CommandLineRunner seed(FlightRepo f, PassengerRepo p, CatalogRepo c) {
        return args -> {
            Flight a = f.save(new Flight("AI-201", "Mumbai", "Delhi", "09:30"));
            Flight b = f.save(new Flight("AI-305", "Delhi", "Bengaluru", "14:15"));
            String[] names = {"Aarav Shah", "Neha Rao", "Kabir Mehta", "Diya Kapoor", "Rohan Nair", "Isha Patel"};
            String[] seats = {"1A", "1B", "2C", "3A", "4D", "5B"};
            for (int j = 0; j < names.length; j++) {
                Passenger x = new Passenger(a.id, names[j], seats[j], j == 2, j == 4);
                x.checkedIn = j < 3;
                x.meal = j == 1 ? "Vegetarian" : "Standard";
                x.passport = j % 2 == 0 ? "P12345" + j : null;
                x.address = j % 3 == 0 ? null : "Mumbai";
                x.dob = j % 2 == 0 ? "1995-01-10" : null;
                p.save(x);
            }
            p.save(new Passenger(b.id, "Samir Das", "1A", false, false));
            for (Flight flight : new Flight[]{a, b}) {
                c.save(new CatalogItem(flight.id, "MEAL", "Vegetarian"));
                c.save(new CatalogItem(flight.id, "MEAL", "Vegan"));
                c.save(new CatalogItem(flight.id, "ANCILLARY", "Extra baggage"));
                c.save(new CatalogItem(flight.id, "ANCILLARY", "Priority boarding"));
                c.save(new CatalogItem(flight.id, "SHOP", "Headphones"));
            }
        };
    }
}
