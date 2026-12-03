package com.example.bookshop;

import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.Configuration;
import org.springframework.resilience.annotation.EnableResilientMethods;

/** Kept off the main class so that small "slice" tests do not need a cache. */
@Configuration
@EnableCaching
@EnableResilientMethods
public class FeatureConfig { }
