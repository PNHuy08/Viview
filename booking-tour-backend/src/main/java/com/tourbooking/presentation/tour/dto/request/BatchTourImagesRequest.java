package com.tourbooking.presentation.tour.dto.request;

import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public record BatchTourImagesRequest(
        @NotEmpty(message = "Vui lòng chọn ít nhất một ảnh")
        List<String> imageUrls,
        Integer coverImageIndex
) {}
