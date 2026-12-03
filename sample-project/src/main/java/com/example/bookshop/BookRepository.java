package com.example.bookshop;

import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookRepository extends JpaRepository<Book, Long> {

    @EntityGraph(attributePaths = "author")   // load authors in the same query: no N+1
    List<Book> findByTitleContainingIgnoreCase(String text);
}
