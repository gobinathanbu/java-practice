package com.example.bookshop;

import jakarta.persistence.*;

@Entity
@Table(name = "authors")
public class Author {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    protected Author() { }

    public Author(String name) { this.name = name; }

    public Long getId() { return id; }
    public String getName() { return name; }
}
