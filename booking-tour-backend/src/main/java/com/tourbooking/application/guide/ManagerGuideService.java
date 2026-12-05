package com.tourbooking.application.guide;

import com.tourbooking.presentation.manager.dto.response.GuideAssignedTourResponse;
import com.tourbooking.presentation.manager.dto.response.ManagerGuideResponse;
import com.tourbooking.presentation.manager.dto.response.ManagerTourDepartureOptionResponse;

import java.util.List;

public interface ManagerGuideService {
    List<ManagerGuideResponse> getGuidesOverview();
    List<ManagerTourDepartureOptionResponse> getAvailableDeparturesForAssignment();
    GuideAssignedTourResponse assignTourGuide(Integer departureId, Integer guideId);
}
