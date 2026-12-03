package com.example.bookshop;

import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.resilience.annotation.Retryable;
import org.springframework.stereotype.Component;

/** Pretend remote service that fails twice, to show @Retryable. */
@Component
public class PriceClient {
    private final AtomicInteger calls = new AtomicInteger();

    @Retryable(maxRetries = 3, delay = 50, multiplier = 2)
    public String currentOffer() {
        if (calls.incrementAndGet() < 3) {
            throw new IllegalStateException("price service is busy");
        }
        return "10% off";
    }

    public int calls() { return calls.get(); }
}
