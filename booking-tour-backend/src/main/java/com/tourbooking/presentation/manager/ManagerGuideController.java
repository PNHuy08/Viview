package com.tourbooking.presentation.manager;

import com.tourbooking.application.guide.ManagerGuideService;
import com.tourbooking.presentation.manager.dto.request.AssignGuideRequest;
import com.tourbooking.presentation.manager.dto.response.GuideAssignedTourResponse;
import com.tourbooking.presentation.manager.dto.response.ManagerGuideResponse;
import com.tourbooking.presentation.manager.dto.response.ManagerTourDepartureOptionResponse;
import com.tourbooking.shared.api.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/manager/guides")
@RequiredArgsConstructor
public class ManagerGuideController {

    private final ManagerGuideService managerGuideService;

    @GetMapping
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ManagerGuideResponse>>> getGuidesOverview() {
        List<ManagerGuideResponse> response = managerGuideService.getGuidesOverview();
        return ResponseEntity.ok(ApiResponse.success(
                200,
                "MANAGER_GUIDES_FOUND",
                "Lấy danh sách đội ngũ hướng dẫn viên thành công",
                response
        ));
    }

    @GetMapping("/departures-options")
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ManagerTourDepartureOptionResponse>>> getAvailableDepartures() {
        List<ManagerTourDepartureOptionResponse> response = managerGuideService.getAvailableDeparturesForAssignment();
        return ResponseEntity.ok(ApiResponse.success(
                200,
                "DEPARTURE_OPTIONS_FOUND",
                "Lấy danh sách lịch khởi hành để phân công thành công",
                response
        ));
    }

    @PutMapping("/departures/{departureId}/assign")
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<GuideAssignedTourResponse>> assignTourGuide(
            @PathVariable Integer departureId,
            @Valid @RequestBody AssignGuideRequest request
    ) {
        GuideAssignedTourResponse response = managerGuideService.assignTourGuide(departureId, request.getTourGuideId());
        return ResponseEntity.ok(ApiResponse.success(
                200,
                "GUIDE_ASSIGNED_SUCCESS",
                "Phân công hướng dẫn viên cho chuyến đi thành công",
                response
        ));
    }
}
