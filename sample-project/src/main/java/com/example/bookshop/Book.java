package com.example.bookshop;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "books")
public class Book {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    private BigDecimal price;

    private int stock;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "author_id")
    private Author author;

    protected Book() { }   // JPA needs an empty constructor

    public Book(String title, BigDecimal price, int stock, Author author) {
        this.title = title;
        this.price = price;
        this.stock = stock;
        this.author = author;
    }

    /** Business rule lives next to the data it protects. */
    public void sell(int quantity) {
        if (quantity > stock) {
            throw new OutOfStockException(title);
        }
        stock -= quantity;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public BigDecimal getPrice() { return price; }
    public int getStock() { return stock; }
    public Author getAuthor() { return author; }
}
