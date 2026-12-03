package com.example.bookshop;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.math.BigDecimal;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(BookController.class)   // web layer only
@Import(SecurityConfig.class)
class BookControllerTest {
    @Autowired MockMvc mvc;
    @MockitoBean BookService service;

    @Test
    void returnsBook() throws Exception {
        when(service.get(1L)).thenReturn(new BookResponse(1L, "Java", BigDecimal.TEN, 2, "Asha"));
        mvc.perform(get("/api/books/1"))
           .andExpect(status().isOk())
           .andExpect(jsonPath("$.title").value("Java"));
    }

    @Test
    void missingBookIs404() throws Exception {
        when(service.get(9L)).thenThrow(new BookNotFoundException(9L));
        mvc.perform(get("/api/books/9")).andExpect(status().isNotFound());
    }
}
