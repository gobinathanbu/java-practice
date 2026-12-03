package com.example.bookshop;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest   // the whole application
@AutoConfigureMockMvc
class BookshopApplicationTest {
    @Autowired MockMvc mvc;
    @Autowired BookService service;
    @Autowired PriceClient prices;

    static final String BOOK = """
        {"title":"Clean APIs","price":15,"stock":4,"author":"Asha Rao"}""";

    @Test
    void anonymousCannotCreate() throws Exception {
        mvc.perform(post("/api/books").contentType(MediaType.APPLICATION_JSON).content(BOOK))
           .andExpect(status().isUnauthorized());
    }

    @Test
    void normalUserCannotCreate() throws Exception {
        mvc.perform(post("/api/books").with(user("sam").roles("USER"))
                .contentType(MediaType.APPLICATION_JSON).content(BOOK))
           .andExpect(status().isForbidden());
    }

    @Test
    void adminCreates() throws Exception {
        mvc.perform(post("/api/books").with(user("boss").roles("ADMIN"))
                .contentType(MediaType.APPLICATION_JSON).content(BOOK))
           .andExpect(status().isCreated())
           .andExpect(jsonPath("$.author").value("Asha Rao"));
    }

    @Test
    void badInputIs400() throws Exception {
        mvc.perform(post("/api/books").with(user("boss").roles("ADMIN"))
                .contentType(MediaType.APPLICATION_JSON).content("""
                    {"title":"","price":-1,"stock":0,"author":""}"""))
           .andExpect(status().isBadRequest())
           .andExpect(jsonPath("$.fields").isArray());
    }

    @Test
    void sellingUpdatesDatabaseAndCache() {
        assertThat(service.get(2L).stock()).isEqualTo(3);
        service.sell(2L, 1);
        assertThat(service.get(2L).stock()).isEqualTo(2);
    }

    @Test
    void retriesUntilItWorks() {
        assertThat(prices.currentOffer()).isEqualTo("10% off");
        assertThat(prices.calls()).isEqualTo(3);
    }
}
