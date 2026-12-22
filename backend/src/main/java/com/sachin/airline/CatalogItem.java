package com.sachin.airline;

import jakarta.persistence.*;

@Entity
public class CatalogItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    public Long flightId;
    public String type;
    public String name;

    public CatalogItem() {
    }

    public CatalogItem(Long f, String t, String n) {
        flightId = f;
        type = t;
        name = n;
    }
}
