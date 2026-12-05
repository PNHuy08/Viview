package com.tourbooking.infrastructure.persistence.jpa;

import com.tourbooking.application.tour.TourSearchCriteria;
import com.tourbooking.domain.departure.DepartureStatus;
import com.tourbooking.domain.departure.TourDeparture;
import com.tourbooking.domain.tour.Tour;
import com.tourbooking.domain.tour.TourDetail;
import com.tourbooking.domain.tour.TourStatus;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import org.springframework.data.jpa.domain.Specification;
import java.time.ZoneOffset;

public final class TourSpecifications {
    private TourSpecifications() {}

    public static Specification<Tour> publiclyAvailable(TourSearchCriteria criteria) {
        return (root, query, cb) -> {
            var predicates = cb.and(cb.equal(root.get("status"), TourStatus.ACTIVE));
            if (criteria.keyword() != null && !criteria.keyword().isBlank()) {
                String keyword = "%" + criteria.keyword().trim().toLowerCase() + "%";
                predicates = cb.and(predicates, cb.or(
                        cb.like(cb.lower(root.get("title")), keyword),
                        cb.like(cb.lower(root.get("description")), keyword)));
            }
            if (criteria.categoryId() != null) {
                predicates = cb.and(predicates, cb.equal(root.get("category").get("id"), criteria.categoryId()));
            }
            if (criteria.minPrice() != null) {
                predicates = cb.and(predicates, cb.greaterThanOrEqualTo(root.get("price"), criteria.minPrice()));
            }
            if (criteria.maxPrice() != null) {
                predicates = cb.and(predicates, cb.lessThanOrEqualTo(root.get("price"), criteria.maxPrice()));
            }
            if (criteria.placeId() != null) {
                Subquery<Integer> placeQuery = query.subquery(Integer.class);
                Root<TourDetail> detail = placeQuery.from(TourDetail.class);
                placeQuery.select(detail.get("id"));
                placeQuery.where(cb.and(cb.equal(detail.get("tourId"), root.get("id")),
                        cb.equal(detail.get("place").get("id"), criteria.placeId())));
                predicates = cb.and(predicates, cb.exists(placeQuery));
            }
            if (criteria.departureDate() != null) {
                var start = criteria.departureDate().atStartOfDay().toInstant(ZoneOffset.UTC);
                var end = criteria.departureDate().plusDays(1).atStartOfDay().toInstant(ZoneOffset.UTC);
                Subquery<Integer> departureQuery = query.subquery(Integer.class);
                Root<TourDeparture> departure = departureQuery.from(TourDeparture.class);
                departureQuery.select(departure.get("id"));
                departureQuery.where(cb.and(cb.equal(departure.get("tourId"), root.get("id")),
                        cb.equal(departure.get("status"), DepartureStatus.OPEN),
                        cb.greaterThanOrEqualTo(departure.get("startAt"), start),
                        cb.lessThan(departure.get("startAt"), end)));
                predicates = cb.and(predicates, cb.exists(departureQuery));
            }
            if (criteria.seasonId() != null) {
                predicates = cb.and(predicates, cb.equal(root.get("season").get("id"), criteria.seasonId()));
            }
            return predicates;
        };
    }

    public static Specification<Tour> forManager(TourSearchCriteria criteria, TourStatus status) {
        return (root, query, cb) -> {
            var predicates = cb.conjunction();
            if (status != null) {
                predicates = cb.and(predicates, cb.equal(root.get("status"), status));
            }
            if (criteria.keyword() != null && !criteria.keyword().isBlank()) {
                String keyword = "%" + criteria.keyword().trim().toLowerCase() + "%";
                predicates = cb.and(predicates, cb.or(
                        cb.like(cb.lower(root.get("title")), keyword),
                        cb.like(cb.lower(root.get("tourCode")), keyword),
                        cb.like(cb.lower(root.get("description")), keyword)));
            }
            if (criteria.seasonId() != null) {
                predicates = cb.and(predicates, cb.equal(root.get("season").get("id"), criteria.seasonId()));
            }
            if (criteria.categoryId() != null) {
                predicates = cb.and(predicates, cb.equal(root.get("category").get("id"), criteria.categoryId()));
            }
            if (criteria.minPrice() != null) {
                predicates = cb.and(predicates, cb.greaterThanOrEqualTo(root.get("price"), criteria.minPrice()));
            }
            if (criteria.maxPrice() != null) {
                predicates = cb.and(predicates, cb.lessThanOrEqualTo(root.get("price"), criteria.maxPrice()));
            }
            if (criteria.placeId() != null) {
                Subquery<Integer> placeQuery = query.subquery(Integer.class);
                Root<TourDetail> detail = placeQuery.from(TourDetail.class);
                placeQuery.select(detail.get("id"));
                placeQuery.where(cb.and(cb.equal(detail.get("tourId"), root.get("id")),
                        cb.equal(detail.get("place").get("id"), criteria.placeId())));
                predicates = cb.and(predicates, cb.exists(placeQuery));
            }
            if (criteria.departureDate() != null) {
                var start = criteria.departureDate().atStartOfDay().toInstant(ZoneOffset.UTC);
                var end = criteria.departureDate().plusDays(1).atStartOfDay().toInstant(ZoneOffset.UTC);
                Subquery<Integer> departureQuery = query.subquery(Integer.class);
                Root<TourDeparture> departure = departureQuery.from(TourDeparture.class);
                departureQuery.select(departure.get("id"));
                departureQuery.where(cb.and(cb.equal(departure.get("tourId"), root.get("id")),
                        cb.greaterThanOrEqualTo(departure.get("startAt"), start),
                        cb.lessThan(departure.get("startAt"), end)));
                predicates = cb.and(predicates, cb.exists(departureQuery));
            }
            return predicates;
        };
    }
}
