package com.example.bookshop;

public class BookNotFoundException extends RuntimeException {
    public BookNotFoundException(Long id) { super("Book " + id + " was not found"); }
}
