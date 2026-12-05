package com.tourbooking.application.place.impl;

import com.tourbooking.application.place.PlaceService;
import com.tourbooking.domain.place.Place;
import com.tourbooking.infrastructure.persistence.jpa.JpaPlaceRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaTourDetailRepository;
import com.tourbooking.presentation.place.dto.request.CreatePlaceRequest;
import com.tourbooking.presentation.place.dto.request.UpdatePlaceRequest;
import com.tourbooking.presentation.place.dto.response.PlaceResponse;
import com.tourbooking.shared.exception.BusinessConflictException;
import com.tourbooking.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class PlaceServiceImpl implements PlaceService {

    private final JpaPlaceRepository places;
    private final JpaTourDetailRepository tourDetails;

    @Override
    @Transactional(readOnly = true)
    public List<PlaceResponse> listActive() {
        return toResponses(places.findByIsActiveTrueOrderByNameAsc());
    }

    @Override
    @Transactional(readOnly = true)
    public List<PlaceResponse> listAllForManager() {
        return toResponses(places.findAllByOrderByNameAsc());
    }

    @Override
    @Transactional
    public PlaceResponse create(CreatePlaceRequest request) {
        String name = request.name().trim();
        if (places.existsByNameIgnoreCase(name)) {
            throw placeExists(name);
        }

        Place place = new Place();
        place.setName(name);
        place.setDescription(blankToNull(request.description()));
        place.setProvince(request.province().trim());
        place.setRegion(request.region());
        place.setImageUrl(blankToNull(request.imageUrl()));
        place.setIsActive(request.isActive() != null ? request.isActive() : true);

        return PlaceResponse.from(places.save(place), 0);
    }

    @Override
    @Transactional
    public PlaceResponse update(Integer id, UpdatePlaceRequest request) {
        Place place = getPlace(id);

        String name = request.name().trim();
        if (places.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw placeExists(name);
        }

        place.setName(name);
        place.setDescription(blankToNull(request.description()));
        place.setProvince(request.province().trim());
        place.setRegion(request.region());
        place.setImageUrl(blankToNull(request.imageUrl()));
        if (request.isActive() != null) {
            place.setIsActive(request.isActive());
        }

        return PlaceResponse.from(places.save(place), countTours(id));
    }

    @Override
    @Transactional
    public PlaceResponse toggleStatus(Integer id) {
        Place place = getPlace(id);
        if (Boolean.TRUE.equals(place.getIsActive())) {
            place.deactivate();
        } else {
            place.activate();
        }
        return PlaceResponse.from(places.save(place), countTours(id));
    }

    @Override
    @Transactional
    public void delete(Integer id) {
        Place place = getPlace(id);
        place.deactivate();
        places.save(place);
    }

    @Override
    @Transactional
    public void deletePermanently(Integer id) {
        Place place = getPlace(id);

        if (Boolean.TRUE.equals(place.getIsActive())) {
            throw new BusinessConflictException(
                    "PLACE_NOT_HIDDEN",
                    "Cần ẩn địa điểm trước khi xóa vĩnh viễn");
        }

        if (tourDetails.existsByPlaceId(id)) {
            throw placeInUse();
        }

        try {
            places.delete(place);
            places.flush();
        } catch (DataIntegrityViolationException ex) {
            // a tour was linked to the place after the check above
            throw placeInUse();
        }
    }

    private Place getPlace(Integer id) {
        return places.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy địa điểm: " + id));
    }

    private List<PlaceResponse> toResponses(List<Place> found) {
        Map<Integer, Long> counts = new HashMap<>();
        for (Object[] row : tourDetails.countToursByPlace()) {
            counts.put((Integer) row[0], (Long) row[1]);
        }
        return found.stream()
                .map(place -> PlaceResponse.from(place, counts.getOrDefault(place.getId(), 0L)))
                .toList();
    }

    private long countTours(Integer placeId) {
        return tourDetails.countToursByPlace().stream()
                .filter(row -> placeId.equals(row[0]))
                .map(row -> (Long) row[1])
                .findFirst()
                .orElse(0L);
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private static BusinessConflictException placeExists(String name) {
        return new BusinessConflictException(
                "PLACE_EXISTS",
                "Tên địa điểm '" + name + "' đã tồn tại");
    }

    private static BusinessConflictException placeInUse() {
        return new BusinessConflictException(
                "PLACE_IN_USE",
                "Không thể xóa địa điểm đang được dùng cho tour");
    }
}
