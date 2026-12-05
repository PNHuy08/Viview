package com.tourbooking.presentation.place.dto.request;

import com.tourbooking.domain.place.PlaceRegion;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreatePlaceRequest(
        @NotBlank(message = "Vui lòng nhập tên địa điểm") @Size(max = 255) String name,
        String description,
        @NotBlank(message = "Vui lòng nhập tỉnh/thành") @Size(max = 100) String province,
        @NotNull(message = "Vui lòng chọn vùng miền") PlaceRegion region,
        @Size(max = 500) String imageUrl,
        Boolean isActive
) {
}
