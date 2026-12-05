package com.tourbooking.presentation.manager;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tourbooking.application.guide.ManagerGuideService;
import com.tourbooking.domain.departure.AssignmentStatus;
import com.tourbooking.domain.departure.DepartureStatus;
import com.tourbooking.infrastructure.security.JwtUtil;
import com.tourbooking.presentation.manager.dto.request.AssignGuideRequest;
import com.tourbooking.presentation.manager.dto.response.GuideAssignedTourResponse;
import com.tourbooking.presentation.manager.dto.response.ManagerGuideResponse;
import com.tourbooking.presentation.manager.dto.response.ManagerTourDepartureOptionResponse;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;

import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ManagerGuideController.class)
@AutoConfigureMockMvc(addFilters = false)
class ManagerGuideControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ManagerGuideService managerGuideService;

    @MockitoBean
    private JwtUtil jwtUtil;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @WithMockUser(username = "manager@tourbooking.vn", roles = {"TOUR_MANAGER"})
    void getGuidesOverview_Returns200WithList() throws Exception {
        ManagerGuideResponse guideRes = new ManagerGuideResponse(
                1, "Trần Quốc Hưng", "guide@example.com", "0988776655", null, true,
                4.95, 12, 2, 10, "AVAILABLE", List.of()
        );

        when(managerGuideService.getGuidesOverview()).thenReturn(List.of(guideRes));

        mockMvc.perform(get("/api/manager/guides"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("MANAGER_GUIDES_FOUND"))
                .andExpect(jsonPath("$.data[0].id").value(1))
                .andExpect(jsonPath("$.data[0].fullName").value("Trần Quốc Hưng"))
                .andExpect(jsonPath("$.data[0].currentStatus").value("AVAILABLE"));
    }

    @Test
    @WithMockUser(username = "manager@tourbooking.vn", roles = {"TOUR_MANAGER"})
    void getAvailableDepartures_Returns200WithDepartureOptions() throws Exception {
        ManagerTourDepartureOptionResponse opt = new ManagerTourDepartureOptionResponse(
                100, "DEP-1-100", 1, "TOUR-001", "Vịnh Hạ Long",
                Instant.now(), Instant.now().plusSeconds(86400), DepartureStatus.OPEN,
                1, "Trần Quốc Hưng"
        );

        when(managerGuideService.getAvailableDeparturesForAssignment()).thenReturn(List.of(opt));

        mockMvc.perform(get("/api/manager/guides/departures-options"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("DEPARTURE_OPTIONS_FOUND"))
                .andExpect(jsonPath("$.data[0].departureId").value(100))
                .andExpect(jsonPath("$.data[0].tourCode").value("TOUR-001"));
    }

    @Test
    @WithMockUser(username = "manager@tourbooking.vn", roles = {"TOUR_MANAGER"})
    void assignTourGuide_Returns200WithAssignedTour() throws Exception {
        GuideAssignedTourResponse res = new GuideAssignedTourResponse(
                100, "DEP-1-100", 1, "TOUR-001", "Vịnh Hạ Long", 3,
                Instant.now(), Instant.now().plusSeconds(86400), 30, 20, 15, 5,
                DepartureStatus.OPEN, AssignmentStatus.PENDING, null, null, null
        );

        when(managerGuideService.assignTourGuide(anyInt(), anyInt())).thenReturn(res);

        AssignGuideRequest req = new AssignGuideRequest();
        req.setTourGuideId(2);

        mockMvc.perform(put("/api/manager/guides/departures/100/assign")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("GUIDE_ASSIGNED_SUCCESS"))
                .andExpect(jsonPath("$.data.departureId").value(100))
                .andExpect(jsonPath("$.data.assignmentStatus").value("PENDING"));
    }
}
