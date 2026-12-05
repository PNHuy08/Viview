package com.tourbooking.application.category;

import com.tourbooking.application.category.impl.CategoryServiceImpl;
import com.tourbooking.domain.category.TourCategory;
import com.tourbooking.infrastructure.persistence.jpa.JpaTourCategoryRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaTourRepository;
import com.tourbooking.presentation.category.dto.response.CategoryResponse;
import com.tourbooking.shared.exception.BusinessConflictException;
import com.tourbooking.shared.exception.ResourceNotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CategoryServiceImplTest {

    @Mock
    private JpaTourCategoryRepository categories;

    @Mock
    private JpaTourRepository tours;

    @InjectMocks
    private CategoryServiceImpl service;

    @Test
    void deleteHidesTheCategoryInsteadOfRemovingIt() {
        TourCategory existing = category(1, "Biển đảo", true);
        when(categories.findById(1)).thenReturn(Optional.of(existing));

        service.delete(1);

        assertThat(existing.getIsActive()).isFalse();
        assertThat(existing.getName()).isEqualTo("Biển đảo");

        verify(categories).save(existing);
        verify(categories, never()).delete(any());
        verify(categories, never()).deleteById(any());
    }

    @Test
    void deleteOnAnAlreadyHiddenCategoryKeepsItHidden() {
        TourCategory hidden = category(2, "Ẩm thực", false);
        when(categories.findById(2)).thenReturn(Optional.of(hidden));

        service.delete(2);

        assertThat(hidden.getIsActive()).isFalse();
        verify(categories, never()).delete(any());
    }

    @Test
    void deleteThrowsWhenCategoryIsMissing() {
        when(categories.findById(9)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.delete(9))
                .isInstanceOf(ResourceNotFoundException.class);

        verify(categories, never()).save(any());
        verify(categories, never()).delete(any());
    }

    @Test
    void listAllForManagerIncludesHiddenCategories() {
        when(categories.findAllByOrderByNameAsc()).thenReturn(List.of(
                category(1, "Biển đảo", true),
                category(2, "Ẩm thực", false)));

        List<CategoryResponse> result = service.listAllForManager();

        assertThat(result).extracting(CategoryResponse::isActive).containsExactly(true, false);
    }

    @Test
    void listReturnsOnlyActiveCategories() {
        when(categories.findByIsActiveTrueOrderByNameAsc()).thenReturn(List.of(category(1, "Biển đảo", true)));

        assertThat(service.list()).extracting(CategoryResponse::name).containsExactly("Biển đảo");

        verify(categories, never()).findAllByOrderByNameAsc();
    }

    @Test
    void deletePermanentlyRemovesAHiddenCategoryThatNoTourUses() {
        TourCategory hidden = category(3, "Du Thuyền", false);
        when(categories.findById(3)).thenReturn(Optional.of(hidden));
        when(tours.existsByCategoryId(3)).thenReturn(false);

        service.deletePermanently(3);

        verify(categories).delete(hidden);
        verify(categories).flush();
    }

    @Test
    void deletePermanentlyRejectsAHiddenCategoryUsedByTours() {
        TourCategory hidden = category(3, "Du Thuyền", false);
        when(categories.findById(3)).thenReturn(Optional.of(hidden));
        when(tours.existsByCategoryId(3)).thenReturn(true);

        assertThatThrownBy(() -> service.deletePermanently(3))
                .isInstanceOf(BusinessConflictException.class)
                .hasFieldOrPropertyWithValue("code", "CATEGORY_IN_USE");

        verify(categories, never()).delete(any());
    }

    @Test
    void deletePermanentlyRejectsAnActiveCategory() {
        TourCategory active = category(1, "Biển đảo", true);
        when(categories.findById(1)).thenReturn(Optional.of(active));

        assertThatThrownBy(() -> service.deletePermanently(1))
                .isInstanceOf(BusinessConflictException.class)
                .hasFieldOrPropertyWithValue("code", "CATEGORY_NOT_HIDDEN");

        verify(tours, never()).existsByCategoryId(any());
        verify(categories, never()).delete(any());
    }

    @Test
    void deletePermanentlyThrowsWhenCategoryIsMissing() {
        when(categories.findById(9)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.deletePermanently(9))
                .isInstanceOf(ResourceNotFoundException.class);

        verify(categories, never()).delete(any());
    }

    @Test
    void deletePermanentlyReportsCategoryInUseWhenTheForeignKeyBlocksTheDelete() {
        TourCategory hidden = category(3, "Du Thuyền", false);
        when(categories.findById(3)).thenReturn(Optional.of(hidden));
        when(tours.existsByCategoryId(3)).thenReturn(false);
        doThrow(new DataIntegrityViolationException("fk_tours_category")).when(categories).flush();

        assertThatThrownBy(() -> service.deletePermanently(3))
                .isInstanceOf(BusinessConflictException.class)
                .hasFieldOrPropertyWithValue("code", "CATEGORY_IN_USE");
    }

    private TourCategory category(Integer id, String name, boolean active) {
        TourCategory category = new TourCategory();
        category.setId(id);
        category.setName(name);
        category.setIsActive(active);
        return category;
    }
}
