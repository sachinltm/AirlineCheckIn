package com.sachin.airline;

import jakarta.persistence.*;

@Entity
public class Passenger {

    public Passenger() {
    }
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    public Long flightId;
    public String name;
    public String seat;

    public Boolean checkedIn = false;
    public Boolean wheelchair = false;
    public Boolean infant = false;

    public String passport;
    public String address;
    public String dob;
    public String meal;
    public String ancillary;
    public String shopping;


    public Passenger(
            Long flightId,
            String name,
            String seat,
            boolean wheelchair,
            boolean infant
    ) {
        this.flightId = flightId;
        this.name = name;
        this.seat = seat;
        this.wheelchair = wheelchair;
        this.infant = infant;
        this.checkedIn = false;
        this.meal = "Standard";
        this.ancillary = "";
        this.shopping = "";
    }
}