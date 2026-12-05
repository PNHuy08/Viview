package com.tourbooking.application.guide;

import com.tourbooking.presentation.guide.dto.request.CheckInRequest;
import com.tourbooking.presentation.guide.dto.response.DepartureParticipantsSummaryResponse;
import com.tourbooking.presentation.guide.dto.response.GuideDepartureResponse;
import com.tourbooking.presentation.guide.dto.response.ParticipantResponse;

import java.util.List;

public interface GuideService {
    List<GuideDepartureResponse> getMyDepartures(String currentUserEmail);

    GuideDepartureResponse acceptDeparture(Integer departureId, String currentUserEmail);

    GuideDepartureResponse rejectDeparture(Integer departureId, String reason, String currentUserEmail);

    GuideDepartureResponse startDeparture(Integer departureId, String currentUserEmail);

    GuideDepartureResponse completeDeparture(Integer departureId, String currentUserEmail);

    DepartureParticipantsSummaryResponse getDepartureParticipants(Integer departureId, String currentUserEmail);

    ParticipantResponse updateCheckInStatus(Integer departureId, Integer bookingId, CheckInRequest request,
            String currentUserEmail);
}