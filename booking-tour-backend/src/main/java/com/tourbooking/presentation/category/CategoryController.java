package com.tourbooking.presentation.category;

import com.tourbooking.application.category.CategoryService;
import com.tourbooking.presentation.category.dto.request.CreateCategoryRequest;
import com.tourbooking.presentation.category.dto.request.UpdateCategoryRequest;
import com.tourbooking.presentation.category.dto.response.CategoryResponse;
import com.tourbooking.shared.api.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {
    private final CategoryService categories;

    @GetMapping
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> list() {
        return ResponseEntity.ok(ApiResponse.success(200, "CATEGORIES_FOUND", "Categories retrieved successfully",
                categories.list()));
    }

    @GetMapping("/manager")
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> listForManager() {
        return ResponseEntity.ok(ApiResponse.success(200, "CATEGORIES_FOUND", "Categories retrieved successfully",
                categories.listAllForManager()));
    }

    @PostMapping
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CategoryResponse>> create(@Valid @RequestBody CreateCategoryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(201, "CATEGORY_CREATED", "Category created successfully",
                        categories.create(request)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CategoryResponse>> update(@PathVariable Integer id,
                                                               @Valid @RequestBody UpdateCategoryRequest request) {
        return ResponseEntity.ok(ApiResponse.success(200, "CATEGORY_UPDATED", "Category updated successfully",
                categories.update(id, request)));
    }

    @PatchMapping("/{id}/toggle-status")
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CategoryResponse>> toggleStatus(@PathVariable Integer id) {
        return ResponseEntity.ok(ApiResponse.success(200, "CATEGORY_STATUS_UPDATED", "Category status updated successfully",
                categories.toggleStatus(id)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Integer id) {
        categories.delete(id);
        return ResponseEntity.ok(ApiResponse.success(200, "CATEGORY_DELETED",
                "Category deleted (hidden, is_active = false)", null));
    }

    @DeleteMapping("/{id}/permanent")
    @PreAuthorize("hasRole('TOUR_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deletePermanently(@PathVariable Integer id) {
        categories.deletePermanently(id);
        return ResponseEntity.ok(ApiResponse.success(200, "CATEGORY_PERMANENTLY_DELETED",
                "Category deleted successfully", null));
    }
}
