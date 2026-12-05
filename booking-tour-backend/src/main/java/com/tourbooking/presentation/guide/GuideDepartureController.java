package com.tourbooking.presentation.guide;

import com.tourbooking.application.guide.GuideService;
import com.tourbooking.presentation.guide.dto.request.CheckInRequest;
import com.tourbooking.presentation.guide.dto.request.RejectDepartureRequest;
import com.tourbooking.presentation.guide.dto.response.DepartureParticipantsSummaryResponse;
import com.tourbooking.presentation.guide.dto.response.GuideDepartureResponse;
import com.tourbooking.presentation.guide.dto.response.ParticipantResponse;
import com.tourbooking.shared.api.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/guide/departures")
@RequiredArgsConstructor
public class GuideDepartureController {

        private final GuideService guideService;

        @GetMapping
        @PreAuthorize("hasAnyRole('TOUR_GUIDE', 'ADMIN')")
        public ResponseEntity<ApiResponse<List<GuideDepartureResponse>>> getMyDepartures(
                        @AuthenticationPrincipal UserDetails userDetails) {
                List<GuideDepartureResponse> response = guideService.getMyDepartures(userDetails.getUsername());
                return ResponseEntity.ok(ApiResponse.success(200, "GUIDE_DEPARTURES_FOUND",
                                "Lấy danh sách chuyến đi thành công", response));
        }

        @PatchMapping("/{id}/accept")
        @PreAuthorize("hasAnyRole('TOUR_GUIDE', 'ADMIN')")
        public ResponseEntity<ApiResponse<GuideDepartureResponse>> acceptDeparture(
                        @PathVariable Integer id,
                        @AuthenticationPrincipal UserDetails userDetails) {
                GuideDepartureResponse response = guideService.acceptDeparture(id, userDetails.getUsername());
                return ResponseEntity.ok(ApiResponse.success(200, "DEPARTURE_ACCEPTED", "Đã nhận chuyến đi thành công!",
                                response));
        }

        @PatchMapping("/{id}/reject")
        @PreAuthorize("hasAnyRole('TOUR_GUIDE', 'ADMIN')")
        public ResponseEntity<ApiResponse<GuideDepartureResponse>> rejectDeparture(
                        @PathVariable Integer id,
                        @Valid @RequestBody RejectDepartureRequest request,
                        @AuthenticationPrincipal UserDetails userDetails) {
                GuideDepartureResponse response = guideService.rejectDeparture(id, request.getReason(),
                                userDetails.getUsername());
                return ResponseEntity.ok(ApiResponse.success(200, "DEPARTURE_REJECTED",
                                "Đã từ chối chuyến đi thành công", response));
        }

        @PatchMapping("/{id}/start")
        @PreAuthorize("hasAnyRole('TOUR_GUIDE', 'ADMIN')")
        public ResponseEntity<ApiResponse<GuideDepartureResponse>> startDeparture(
                        @PathVariable Integer id,
                        @AuthenticationPrincipal UserDetails userDetails) {
                GuideDepartureResponse response = guideService.startDeparture(id, userDetails.getUsername());
                return ResponseEntity.ok(ApiResponse.success(200, "DEPARTURE_STARTED", "Bắt đầu chuyến đi thành công!",
                                response));
        }

        @PatchMapping("/{id}/complete")
        @PreAuthorize("hasAnyRole('TOUR_GUIDE', 'ADMIN')")
        public ResponseEntity<ApiResponse<GuideDepartureResponse>> completeDeparture(
                        @PathVariable Integer id,
                        @AuthenticationPrincipal UserDetails userDetails) {
                GuideDepartureResponse response = guideService.completeDeparture(id, userDetails.getUsername());
                return ResponseEntity.ok(
                                ApiResponse.success(200, "DEPARTURE_COMPLETED", "Đã hoàn thành chuyến đi!", response));
        }

        @GetMapping("/{id}/participants")
        @PreAuthorize("hasAnyRole('TOUR_GUIDE', 'ADMIN')")
        public ResponseEntity<ApiResponse<DepartureParticipantsSummaryResponse>> getParticipants(
                        @PathVariable Integer id,
                        @AuthenticationPrincipal UserDetails userDetails) {
                DepartureParticipantsSummaryResponse response = guideService.getDepartureParticipants(id,
                                userDetails.getUsername());
                return ResponseEntity.ok(ApiResponse.success(200, "PARTICIPANTS_FOUND",
                                "Lấy danh sách hành khách thành công", response));
        }

        @PatchMapping("/{departureId}/bookings/{bookingId}/checkin")
        @PreAuthorize("hasAnyRole('TOUR_GUIDE', 'ADMIN')")
        public ResponseEntity<ApiResponse<ParticipantResponse>> checkInParticipant(
                        @PathVariable Integer departureId,
                        @PathVariable Integer bookingId,
                        @Valid @RequestBody CheckInRequest request,
                        @AuthenticationPrincipal UserDetails userDetails) {
                ParticipantResponse response = guideService.updateCheckInStatus(departureId, bookingId, request,
                                userDetails.getUsername());
                return ResponseEntity.ok(ApiResponse.success(200, "CHECKIN_UPDATED",
                                "Cập nhật trạng thái điểm danh thành công", response));
        }
}