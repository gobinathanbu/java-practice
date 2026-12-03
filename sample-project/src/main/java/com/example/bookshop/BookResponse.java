package com.example.bookshop;

import java.math.BigDecimal;

public record BookResponse(Long id, String title, BigDecimal price, int stock, String author) {
    static BookResponse from(Book book) {
        return new BookResponse(book.getId(), book.getTitle(), book.getPrice(),
                book.getStock(), book.getAuthor().getName());
    }
}
