package com.tourbooking.presentation.tour;

import com.tourbooking.application.tour.TourSearchCriteria;
import com.tourbooking.application.tour.TourService;
import com.tourbooking.domain.tour.TourImage;
import com.tourbooking.domain.tour.TourStatus;
import com.tourbooking.presentation.tour.dto.request.BatchTourImagesRequest;
import com.tourbooking.presentation.tour.dto.request.CreateDepartureRequest;
import com.tourbooking.presentation.tour.dto.request.CreateTourRequest;
import com.tourbooking.presentation.tour.dto.request.UpdateTourRequest;
import com.tourbooking.presentation.tour.dto.request.UpdateTourStatusRequest;
import com.tourbooking.presentation.tour.dto.response.DepartureResponse;
import com.tourbooking.presentation.tour.dto.response.TourCardResponse;
import com.tourbooking.presentation.tour.dto.response.TourDetailResponse;
import com.tourbooking.presentation.tour.dto.response.TourGuideResponse;
import com.tourbooking.presentation.tour.dto.response.TourManagementResponse;
import com.tourbooking.shared.api.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.net.URI;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/tours")
@RequiredArgsConstructor
public class TourController {

    private final TourService tourService;

    @PostMapping
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<TourManagementResponse>> create(
            @Valid @RequestBody CreateTourRequest request) {

        TourManagementResponse response = tourService.create(request);

        return ResponseEntity.created(URI.create("/api/tours/" + response.id()))
                .body(ApiResponse.success(
                        201,
                        "TOUR_CREATED",
                        "Tour created successfully",
                        response));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<TourManagementResponse>> update(
            @PathVariable Integer id,
            @Valid @RequestBody UpdateTourRequest request) {

        TourManagementResponse response = tourService.update(id, request);

        return ResponseEntity.ok(ApiResponse.success(
                200,
                "TOUR_UPDATED",
                "Tour updated successfully",
                response));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<TourManagementResponse>> updateStatus(
            @PathVariable Integer id,
            @Valid @RequestBody UpdateTourStatusRequest request) {

        return ResponseEntity.ok(ApiResponse.success(
                200,
                "TOUR_STATUS_UPDATED",
                "Tour status updated successfully",
                tourService.updateStatus(id, request.status())));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Integer id) {

        tourService.delete(id);

        return ResponseEntity.ok(ApiResponse.success(
                200,
                "TOUR_DELETED",
                "Tour deleted successfully (status set to INACTIVE)",
                null));
    }

    @DeleteMapping("/{id}/permanent")
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deletePermanently(@PathVariable Integer id) {

        tourService.deletePermanently(id);

        return ResponseEntity.ok(ApiResponse.success(
                200,
                "TOUR_PERMANENTLY_DELETED",
                "Tour deleted successfully",
                null));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<TourCardResponse>>> search(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer placeId,
            @RequestParam(required = false) LocalDate departureDate,
            @RequestParam(required = false) Integer categoryId,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Integer seasonId,
            @PageableDefault(
                    size = 12,
                    sort = "createdAt",
                    direction = Sort.Direction.DESC
            ) Pageable pageable) {

        TourSearchCriteria criteria = new TourSearchCriteria(
                keyword,
                placeId,
                departureDate,
                categoryId,
                minPrice,
                maxPrice,
                seasonId);

        return ResponseEntity.ok(ApiResponse.success(
                200,
                "TOURS_FOUND",
                "Tours retrieved successfully",
                tourService.search(criteria, pageable)));
    }

    @GetMapping("/guides")
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<TourGuideResponse>>> tourGuides() {
        return ResponseEntity.ok(ApiResponse.success(
                200,
                "TOUR_GUIDES_FOUND",
                "Tour guides retrieved successfully",
                tourService.listTourGuides()));
    }

    @GetMapping("/manager")
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<TourCardResponse>>> searchForManager(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer placeId,
            @RequestParam(required = false) LocalDate departureDate,
            @RequestParam(required = false) Integer categoryId,
            @RequestParam(required = false) Integer seasonId,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) TourStatus status,
            @PageableDefault(
                    size = 50,
                    sort = "createdAt",
                    direction = Sort.Direction.DESC
            ) Pageable pageable) {

        TourSearchCriteria criteria = new TourSearchCriteria(
                keyword,
                placeId,
                departureDate,
                categoryId,
                minPrice,
                maxPrice,
                seasonId);
        
        return ResponseEntity.ok(ApiResponse.success(
                200,
                "TOURS_FOUND",
                "Tours retrieved successfully",
                tourService.searchForManager(criteria, status, pageable)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<TourDetailResponse>> detail(
            @PathVariable Integer id) {

        return ResponseEntity.ok(ApiResponse.success(
                200,
                "TOUR_FOUND",
                "Tour retrieved successfully",
                tourService.getTourDetail(id)));
    }

    @GetMapping("/{id}/departures")
    public ResponseEntity<ApiResponse<List<DepartureResponse>>> departures(
            @PathVariable Integer id) {

        List<DepartureResponse> response = tourService.departures(id)
                .stream()
                .map(DepartureResponse::from)
                .toList();

        return ResponseEntity.ok(ApiResponse.success(
                200,
                "DEPARTURES_FOUND",
                "Departures retrieved successfully",
                response));
    }

    @PostMapping("/{id}/departures")
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DepartureResponse>> createDeparture(
            @PathVariable Integer id,
            @Valid @RequestBody CreateDepartureRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        201,
                        "DEPARTURE_CREATED",
                        "Departure created successfully",
                        DepartureResponse.from(
                                tourService.createDeparture(id, request))));
    }

    @PutMapping("/{id}/departures/{depId}")
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DepartureResponse>> updateDeparture(
            @PathVariable Integer id,
            @PathVariable Integer depId,
            @Valid @RequestBody CreateDepartureRequest request) {

        return ResponseEntity.ok(ApiResponse.success(
                200,
                "DEPARTURE_UPDATED",
                "Departure updated successfully",
                DepartureResponse.from(
                        tourService.updateDeparture(id, depId, request))));
    }

    @DeleteMapping("/{id}/departures/{depId}")
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteDeparture(
            @PathVariable Integer id,
            @PathVariable Integer depId) {

        tourService.deleteDeparture(id, depId);

        return ResponseEntity.ok(ApiResponse.success(
                200,
                "DEPARTURE_DELETED",
                "Departure deleted successfully (status set to CANCELLED)",
                null));
    }

    @GetMapping("/{id}/images")
    public ResponseEntity<ApiResponse<List<TourDetailResponse.ImageResponse>>> images(
            @PathVariable Integer id) {

        List<TourDetailResponse.ImageResponse> imageList =
                tourService.images(id)
                        .stream()
                        .map(img -> new TourDetailResponse.ImageResponse(
                                img.getId(),
                                img.getImageUrl(),
                                img.isCover(),
                                img.getDisplayOrder()))
                        .toList();

        return ResponseEntity.ok(ApiResponse.success(
                200,
                "TOUR_IMAGES_FOUND",
                "Tour images retrieved successfully",
                imageList));
    }

    @PostMapping("/{id}/images")
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<TourDetailResponse.ImageResponse>>> addImages(
            @PathVariable Integer id,
            @Valid @RequestBody BatchTourImagesRequest request) {

        List<TourImage> added = tourService.addImages(
                id,
                request.imageUrls(),
                request.coverImageIndex());

        List<TourDetailResponse.ImageResponse> imageList = added
                .stream()
                .map(img -> new TourDetailResponse.ImageResponse(
                        img.getId(),
                        img.getImageUrl(),
                        img.isCover(),
                        img.getDisplayOrder()))
                .toList();

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        201,
                        "TOUR_IMAGES_ADDED",
                        "Tour images added successfully",
                        imageList));
    }

    @PatchMapping("/{id}/images/{imageId}/cover")
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<TourDetailResponse.ImageResponse>> setCoverImage(
            @PathVariable Integer id,
            @PathVariable Integer imageId) {

        TourImage updated = tourService.setCoverImage(id, imageId);

        TourDetailResponse.ImageResponse response =
                new TourDetailResponse.ImageResponse(
                        updated.getId(),
                        updated.getImageUrl(),
                        updated.isCover(),
                        updated.getDisplayOrder());

        return ResponseEntity.ok(ApiResponse.success(
                200,
                "TOUR_COVER_IMAGE_SET",
                "Cover image updated successfully",
                response));
    }

    @DeleteMapping("/{id}/images/{imageId}")
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteImage(
            @PathVariable Integer id,
            @PathVariable Integer imageId) {

        tourService.deleteImage(id, imageId);

        return ResponseEntity.ok(ApiResponse.success(
                200,
                "TOUR_IMAGE_DELETED",
                "Tour image deleted successfully",
                null));
    }
}