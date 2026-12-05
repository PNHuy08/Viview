package com.tourbooking;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

/**
 * Entry point của ứng dụng Tour Booking Backend.
 */
@EnableAsync
@SpringBootApplication
public class TourBookingApplication {

    public static void main(String[] args) {
        SpringApplication.run(TourBookingApplication.class, args);
    }
}
