package com.example.bookshop;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class SaleListener {
    private static final Logger log = LoggerFactory.getLogger(SaleListener.class);

    @TransactionalEventListener   // runs only after the sale is committed
    void onSale(BookSoldEvent event) {
        log.info("Sold {} of book {}", event.quantity(), event.bookId());
    }
}
