package com.tourbooking.domain.tour;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "tour_images")
@Getter
@Setter
@NoArgsConstructor
public class TourImage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    @Column(name = "tour_id", nullable = false)
    private Integer tourId;
    @Column(name = "image_url", nullable = false)
    private String imageUrl;
    @Column(name = "is_cover", nullable = false)
    private boolean isCover = false;
    @Column(name = "display_order", nullable = false)
    private Integer displayOrder = 0;

    public TourImage(Integer tourId, String imageUrl, boolean isCover, Integer displayOrder) {
        this.tourId = tourId;
        this.imageUrl = imageUrl;
        this.isCover = isCover;
        this.displayOrder = displayOrder != null ? displayOrder : 0;
    }
}
