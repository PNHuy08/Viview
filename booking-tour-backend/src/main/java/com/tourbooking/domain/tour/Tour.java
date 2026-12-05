package com.tourbooking.domain.tour;

import com.tourbooking.domain.category.TourCategory;
import com.tourbooking.domain.season.Season;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "tours")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor(access = AccessLevel.PROTECTED)
public class Tour {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "tour_code", nullable = false, unique = true, length = 50)
    private String tourCode;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal price;

    // Fixed at creation: a different duration means a new tour.
    @Column(name = "duration_days", nullable = false, updatable = false)
    private Integer durationDays;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TourStatus status;

    @Column(name = "created_at")
    private Instant createdAt;

    @Column(name = "updated_at")
    private Instant updatedAt;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private TourCategory category;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "season_id", nullable = false)
    private Season season;

    public void updateInformation(
            String title,
            String description,
            BigDecimal price,
            Integer durationDays,
            TourCategory category,
            Season season) {

        this.title = title;
        this.description = description;
        this.price = price;
        this.category = category;
        this.season = season;
        this.updatedAt = Instant.now();
    }

    public void updateInformation(
            String title,
            String description,
            BigDecimal price,
            Integer durationDays,
            TourCategory category) {

        updateInformation(
                title,
                description,
                price,
                durationDays,
                category,
                this.season);
    }

    public static Tour create(
            String tourCode,
            String title,
            String description,
            BigDecimal price,
            Integer durationDays,
            TourCategory category) {

        return Tour.builder()
                .tourCode(tourCode)
                .title(title)
                .description(description)
                .price(price)
                .durationDays(durationDays)
                .category(category)
                .status(TourStatus.DRAFT)
                .build();
    }

    public static Tour create(
            String tourCode,
            String title,
            String description,
            BigDecimal price,
            Integer durationDays,
            TourCategory category,
            Season season) {

        return Tour.builder()
                .tourCode(tourCode)
                .title(title)
                .description(description)
                .price(price)
                .durationDays(durationDays)
                .category(category)
                .season(season)
                .status(TourStatus.DRAFT)
                .build();
    }

    public void activate() {
        this.status = TourStatus.ACTIVE;
        this.updatedAt = Instant.now();
    }

    public void markDraft() {
        this.status = TourStatus.DRAFT;
        this.updatedAt = Instant.now();
    }

    public void deactivate() {
        this.status = TourStatus.INACTIVE;
        this.updatedAt = Instant.now();
    }

    @PrePersist
    void setCreationTimestamp() {
        Instant now = Instant.now();

        if (createdAt == null) {
            createdAt = now;
        }

        if (updatedAt == null) {
            updatedAt = now;
        }
    }

    @PreUpdate
    void setUpdateTimestamp() {
        updatedAt = Instant.now();
    }
}