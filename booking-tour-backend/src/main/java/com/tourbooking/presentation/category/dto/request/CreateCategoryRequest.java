package com.tourbooking.presentation.category.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateCategoryRequest(
        @NotBlank @Size(max = 255) String name,
        Boolean isActive
) {
    public CreateCategoryRequest(String name) {
        this(name, true);
    }
}
