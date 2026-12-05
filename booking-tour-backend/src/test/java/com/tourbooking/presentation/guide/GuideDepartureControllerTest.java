package com.tourbooking.presentation.guide;

import com.tourbooking.application.guide.GuideService;
import com.tourbooking.domain.departure.AssignmentStatus;
import com.tourbooking.domain.departure.DepartureStatus;
import com.tourbooking.infrastructure.security.JwtUtil;
import com.tourbooking.presentation.guide.dto.response.GuideDepartureResponse;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;

import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(GuideDepartureController.class)
@AutoConfigureMockMvc(addFilters = false)
class GuideDepartureControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private GuideService guideService;

    @MockitoBean
    private JwtUtil jwtUtil;

    @Test
    @WithMockUser(username = "guide.tu@tourbooking.vn", roles = {"TOUR_GUIDE"})
    void getMyDepartures_Returns200WithListOfDepartures() throws Exception {
        GuideDepartureResponse response = new GuideDepartureResponse(
                101, "DEP-1-101", 1, "TOUR-001", "Khám Phá Vịnh Hạ Long", 3,
                Instant.now(), Instant.now().plusSeconds(86400), 20, 15, DepartureStatus.OPEN,
                AssignmentStatus.ACCEPTED, null, null
        );

        when(guideService.getMyDepartures(anyString())).thenReturn(List.of(response));

        mockMvc.perform(get("/api/guide/departures"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("GUIDE_DEPARTURES_FOUND"))
                .andExpect(jsonPath("$.data[0].departureId").value(101))
                .andExpect(jsonPath("$.data[0].departureCode").value("DEP-1-101"))
                .andExpect(jsonPath("$.data[0].bookedSeats").value(15));
    }

    @Test
    @WithMockUser(username = "guide.tu@tourbooking.vn", roles = {"TOUR_GUIDE"})
    void startDeparture_Returns200WithInProgressDeparture() throws Exception {
        GuideDepartureResponse response = new GuideDepartureResponse(
                101, "DEP-1-101", 1, "TOUR-001", "Khám Phá Vịnh Hạ Long", 3,
                Instant.now(), Instant.now().plusSeconds(86400), 20, 15, DepartureStatus.IN_PROGRESS,
                AssignmentStatus.ACCEPTED, null, null
        );

        when(guideService.startDeparture(anyInt(), anyString())).thenReturn(response);

        mockMvc.perform(patch("/api/guide/departures/101/start"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("DEPARTURE_STARTED"))
                .andExpect(jsonPath("$.data.status").value("IN_PROGRESS"));
    }

    @Test
    @WithMockUser(username = "guide.tu@tourbooking.vn", roles = {"TOUR_GUIDE"})
    void completeDeparture_Returns200WithCompletedDeparture() throws Exception {
        GuideDepartureResponse response = new GuideDepartureResponse(
                101, "DEP-1-101", 1, "TOUR-001", "Khám Phá Vịnh Hạ Long", 3,
                Instant.now(), Instant.now().plusSeconds(86400), 20, 15, DepartureStatus.COMPLETED,
                AssignmentStatus.ACCEPTED, null, Instant.now()
        );

        when(guideService.completeDeparture(anyInt(), anyString())).thenReturn(response);

        mockMvc.perform(patch("/api/guide/departures/101/complete"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("DEPARTURE_COMPLETED"))
                .andExpect(jsonPath("$.data.status").value("COMPLETED"));
    }
}
