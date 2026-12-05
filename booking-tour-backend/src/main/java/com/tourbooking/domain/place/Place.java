package com.tourbooking.domain.place;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "places")
@Getter
@Setter
@NoArgsConstructor
public class Place {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    @Column(nullable = false)
    private String name;
    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(length = 100)
    private String province;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private PlaceRegion region;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    /** Soft-delete flag: false means the place is hidden and must not be listed publicly. */
    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    public void deactivate() {
        this.isActive = false;
    }

    public void activate() {
        this.isActive = true;
    }
}
