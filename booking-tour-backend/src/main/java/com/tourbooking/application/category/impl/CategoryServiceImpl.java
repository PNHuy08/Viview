package com.tourbooking.application.category.impl;

import com.tourbooking.application.category.CategoryService;
import com.tourbooking.domain.category.TourCategory;
import com.tourbooking.infrastructure.persistence.jpa.JpaTourCategoryRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaTourRepository;
import com.tourbooking.presentation.category.dto.request.CreateCategoryRequest;
import com.tourbooking.presentation.category.dto.request.UpdateCategoryRequest;
import com.tourbooking.presentation.category.dto.response.CategoryResponse;
import com.tourbooking.shared.exception.BusinessConflictException;
import com.tourbooking.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {

    private final JpaTourCategoryRepository repository;
    private final JpaTourRepository tourRepository;

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponse> list() {
        return repository.findByIsActiveTrueOrderByNameAsc().stream()
                .map(CategoryResponse::from)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponse> listAllForManager() {
        return repository.findAllByOrderByNameAsc().stream()
                .map(CategoryResponse::from)
                .toList();
    }

    @Override
    @Transactional
    public CategoryResponse create(CreateCategoryRequest request) {
        String trimmedName = request.name().trim();

        if (repository.existsByNameIgnoreCase(trimmedName)) {
            throw new BusinessConflictException(
                    "CATEGORY_EXISTS",
                    "Tên danh mục '" + trimmedName + "' đã tồn tại");
        }

        TourCategory category = TourCategory.builder()
                .name(trimmedName)
                .isActive(request.isActive() != null ? request.isActive() : true)
                .build();

        return CategoryResponse.from(repository.save(category));
    }

    @Override
    @Transactional
    public CategoryResponse update(Integer id, UpdateCategoryRequest request) {
        TourCategory category = repository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Không tìm thấy danh mục: " + id));

        String trimmedName = request.name().trim();

        if (repository.existsByNameIgnoreCaseAndIdNot(trimmedName, id)) {
            throw new BusinessConflictException(
                    "CATEGORY_EXISTS",
                    "Tên danh mục '" + trimmedName + "' đã tồn tại");
        }

        category.setName(trimmedName);

        if (request.isActive() != null) {
            category.setIsActive(request.isActive());
        }

        return CategoryResponse.from(repository.save(category));
    }

    @Override
    @Transactional
    public void delete(Integer id) {
        TourCategory category = repository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Không tìm thấy danh mục: " + id));

        category.deactivate();
        repository.save(category);
    }

    @Override
    @Transactional
    public void deletePermanently(Integer id) {
        TourCategory category = repository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Không tìm thấy danh mục: " + id));

        if (Boolean.TRUE.equals(category.getIsActive())) {
            throw new BusinessConflictException(
                    "CATEGORY_NOT_HIDDEN",
                    "Cần ẩn danh mục trước khi xóa vĩnh viễn");
        }

        if (tourRepository.existsByCategoryId(id)) {
            throw categoryInUse();
        }

        try {
            repository.delete(category);
            repository.flush();
        } catch (DataIntegrityViolationException ex) {
            // a tour was linked to the category after the check above
            throw categoryInUse();
        }
    }

    private BusinessConflictException categoryInUse() {
        return new BusinessConflictException(
                "CATEGORY_IN_USE",
                "Không thể xóa danh mục đang được dùng cho tour");
    }

    @Override
    @Transactional
    public CategoryResponse toggleStatus(Integer id) {
        TourCategory category = repository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Không tìm thấy danh mục: " + id));

        category.setIsActive(
                category.getIsActive() == null || !category.getIsActive());

        return CategoryResponse.from(repository.save(category));
    }

    @Override
    @Transactional(readOnly = true)
    public TourCategory getById(Integer id) {
        return repository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Không tìm thấy danh mục: " + id));
    }

    @Override
    @Transactional(readOnly = true)
    public TourCategory getRequired(Integer id) {
        return repository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Không tìm thấy danh mục tour: " + id));
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<TourCategory> findById(Integer id) {
        return repository.findById(id);
    }
}