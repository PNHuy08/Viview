package com.tourbooking.domain.departure;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.Instant;

@Entity
@Table(name = "tour_departures")
@Getter
@Setter
@NoArgsConstructor
public class TourDeparture {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    @Column(name = "tour_id", nullable = false)
    private Integer tourId;
    @Column(name = "tour_guide_id", nullable = false)
    private Integer tourGuideId;
    @Column(nullable = false)
    private Integer capacity;
    @Column(name = "start_at", nullable = false)
    private Instant startAt;
    @Column(name = "end_at", nullable = false)
    private Instant endAt;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DepartureStatus status;
    @Enumerated(EnumType.STRING)
    @Column(name = "assignment_status")
    private AssignmentStatus assignmentStatus = AssignmentStatus.ACCEPTED;
    @Column(name = "rejection_reason")
    private String rejectionReason;
    @Column(name = "responded_at")
    private Instant respondedAt;
    @Column(name = "created_at")
    private Instant createdAt;
    @Column(name = "updated_at")
    private Instant updatedAt;

    // created_at/updated_at are NOT NULL in the DB; Hibernate sends NULL unless we set them.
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
