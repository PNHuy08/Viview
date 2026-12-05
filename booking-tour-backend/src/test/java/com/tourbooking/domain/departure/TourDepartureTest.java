package com.tourbooking.domain.departure;

import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;

class TourDepartureTest {

    @Test
    void prePersistFillsCreatedAtAndUpdatedAtBecauseTheColumnsAreNotNull() {
        TourDeparture departure = new TourDeparture();

        departure.setCreationTimestamp();

        assertThat(departure.getCreatedAt()).isNotNull();
        assertThat(departure.getUpdatedAt()).isNotNull();
    }

    @Test
    void prePersistKeepsTimestampsThatWereAlreadySet() {
        Instant earlier = Instant.parse("2026-01-01T00:00:00Z");
        TourDeparture departure = new TourDeparture();
        departure.setCreatedAt(earlier);
        departure.setUpdatedAt(earlier);

        departure.setCreationTimestamp();

        assertThat(departure.getCreatedAt()).isEqualTo(earlier);
        assertThat(departure.getUpdatedAt()).isEqualTo(earlier);
    }

    @Test
    void preUpdateRefreshesUpdatedAtOnly() {
        Instant earlier = Instant.parse("2026-01-01T00:00:00Z");
        TourDeparture departure = new TourDeparture();
        departure.setCreatedAt(earlier);
        departure.setUpdatedAt(earlier);

        departure.setUpdateTimestamp();

        assertThat(departure.getCreatedAt()).isEqualTo(earlier);
        assertThat(departure.getUpdatedAt()).isAfter(earlier);
    }
}
