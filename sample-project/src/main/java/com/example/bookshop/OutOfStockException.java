package com.example.bookshop;

public class OutOfStockException extends RuntimeException {
    public OutOfStockException(String title) { super("Not enough stock for " + title); }
}
