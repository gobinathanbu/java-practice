package com.example.bookshop;

import java.util.List;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class BookService {
    private final BookRepository books;
    private final AuthorRepository authors;
    private final ApplicationEventPublisher events;

    public BookService(BookRepository books, AuthorRepository authors, ApplicationEventPublisher events) {
        this.books = books;
        this.authors = authors;
        this.events = events;
    }

    public List<BookResponse> search(String text) {
        return books.findByTitleContainingIgnoreCase(text).stream()
                .map(BookResponse::from)
                .toList();
    }

    @Cacheable("books")
    public BookResponse get(Long id) {
        return BookResponse.from(find(id));
    }

    @Transactional
    public BookResponse create(BookRequest request) {
        Author author = authors.findByName(request.author())
                .orElseGet(() -> authors.save(new Author(request.author())));
        Book book = new Book(request.title(), request.price(), request.stock(), author);
        return BookResponse.from(books.save(book));
    }

    @Transactional
    @CacheEvict(value = "books", key = "#id")
    public BookResponse sell(Long id, int quantity) {
        Book book = find(id);
        book.sell(quantity);          // no save(): JPA detects the change
        events.publishEvent(new BookSoldEvent(id, quantity));
        return BookResponse.from(book);
    }

    private Book find(Long id) {
        return books.findById(id).orElseThrow(() -> new BookNotFoundException(id));
    }
}
