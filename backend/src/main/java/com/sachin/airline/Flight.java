package com.sachin.airline;

import jakarta.persistence.*;

@Entity
public class Flight {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    public String code;
    public String origin;
    public String destination;
    public String departure;

    public Flight() {
    }

    public Flight(String c, String o, String d, String t) {
        code = c;
        origin = o;
        destination = d;
        departure = t;
    }
}
