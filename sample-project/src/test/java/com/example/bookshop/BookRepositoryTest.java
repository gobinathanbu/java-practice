package com.example.bookshop;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;

@DataJpaTest   // database layer only, rolled back after each test
class BookRepositoryTest {
    @Autowired BookRepository books;

    @Test
    void searchIgnoresCase() {
        assertThat(books.findByTitleContainingIgnoreCase("JAVA"))
                .extracting(Book::getTitle).containsExactly("Java for Beginners");
    }
}
