package com.tourbooking.application.category;

import com.tourbooking.domain.category.TourCategory;
import com.tourbooking.presentation.category.dto.request.CreateCategoryRequest;
import com.tourbooking.presentation.category.dto.request.UpdateCategoryRequest;
import com.tourbooking.presentation.category.dto.response.CategoryResponse;

import java.util.List;
import java.util.Optional;

public interface CategoryService {

    List<CategoryResponse> list();

    List<CategoryResponse> listAllForManager();

    CategoryResponse create(CreateCategoryRequest request);

    CategoryResponse update(Integer id, UpdateCategoryRequest request);

    void delete(Integer id);

    void deletePermanently(Integer id);

    CategoryResponse toggleStatus(Integer id);

    TourCategory getById(Integer id);

    TourCategory getRequired(Integer id);

    Optional<TourCategory> findById(Integer id);
}