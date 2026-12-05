package com.tourbooking.domain.tour;

import com.tourbooking.domain.place.Place;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "tour_details")
@Getter
@Setter
@NoArgsConstructor
public class TourDetail {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    @Column(name = "tour_id", nullable = false)
    private Integer tourId;
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "place_id")
    private Place place;
    @Column(name = "display_order", nullable = false)
    private Integer displayOrder;
}
