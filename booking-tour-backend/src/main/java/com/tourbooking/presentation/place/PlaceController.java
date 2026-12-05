package com.tourbooking.presentation.place;

import com.tourbooking.application.place.PlaceService;
import com.tourbooking.presentation.place.dto.request.CreatePlaceRequest;
import com.tourbooking.presentation.place.dto.request.UpdatePlaceRequest;
import com.tourbooking.presentation.place.dto.response.PlaceResponse;
import com.tourbooking.shared.api.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/places")
@RequiredArgsConstructor
public class PlaceController {
    private final PlaceService placeService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<PlaceResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(200, "PLACES_FOUND", "Places retrieved successfully", placeService.listActive()));
    }

    @GetMapping("/manager")
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<PlaceResponse>>> getAllForManager() {
        return ResponseEntity.ok(ApiResponse.success(200, "PLACES_FOUND", "Places retrieved successfully", placeService.listAllForManager()));
    }

    @PostMapping
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PlaceResponse>> create(@Valid @RequestBody CreatePlaceRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(201, "PLACE_CREATED", "Place created successfully", placeService.create(request)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PlaceResponse>> update(@PathVariable Integer id,
                                                             @Valid @RequestBody UpdatePlaceRequest request) {
        return ResponseEntity.ok(ApiResponse.success(200, "PLACE_UPDATED", "Place updated successfully", placeService.update(id, request)));
    }

    @PatchMapping("/{id}/toggle-status")
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PlaceResponse>> toggleStatus(@PathVariable Integer id) {
        return ResponseEntity.ok(ApiResponse.success(200, "PLACE_STATUS_UPDATED", "Place status updated successfully", placeService.toggleStatus(id)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Integer id) {
        placeService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(200, "PLACE_DELETED", "Place deleted (hidden, is_active = false)", null));
    }

    @DeleteMapping("/{id}/permanent")
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deletePermanently(@PathVariable Integer id) {
        placeService.deletePermanently(id);
        return ResponseEntity.ok(ApiResponse.success(200, "PLACE_PERMANENTLY_DELETED", "Place deleted successfully", null));
    }
}
