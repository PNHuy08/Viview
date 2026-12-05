package com.tourbooking.presentation.manager.dto.response;

import java.util.List;

public record ManagerGuideResponse(
        Integer id,
        String fullName,
        String email,
        String phone,
        String picture,
        boolean active,
        Double averageRating,
        Integer totalDepartures,
        Integer activeDeparturesCount,
        Integer completedDeparturesCount,
        String currentStatus,
        List<GuideAssignedTourResponse> assignedTours
) {}
