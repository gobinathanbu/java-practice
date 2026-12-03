package com.example.bookshop;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record BookRequest(
        @NotBlank String title,
        @NotNull @Positive BigDecimal price,
        @PositiveOrZero int stock,
        @NotBlank String author) { }
