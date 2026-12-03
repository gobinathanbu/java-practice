package com.example.bookshop;

import static org.assertj.core.api.Assertions.*;

import java.math.BigDecimal;
import org.junit.jupiter.api.Test;

class BookTest {   // unit test: no Spring, very fast
    Book book = new Book("Java", BigDecimal.TEN, 2, new Author("Asha"));

    @Test
    void sellingReducesStock() {
        book.sell(2);
        assertThat(book.getStock()).isZero();
    }

    @Test
    void cannotSellMoreThanStock() {
        assertThatThrownBy(() -> book.sell(3)).isInstanceOf(OutOfStockException.class);
    }
}
