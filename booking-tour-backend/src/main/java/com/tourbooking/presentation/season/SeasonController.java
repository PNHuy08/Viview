package com.tourbooking.presentation.season;

import com.tourbooking.application.season.SeasonService;
import com.tourbooking.presentation.season.dto.response.SeasonResponse;
import com.tourbooking.shared.api.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/seasons")
@RequiredArgsConstructor
public class SeasonController {
    private final SeasonService seasonService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<SeasonResponse>>> list() {
        return ResponseEntity.ok(ApiResponse.success(200, "SEASONS_FOUND", "Seasons retrieved successfully",
                seasonService.list()));
    }
}
