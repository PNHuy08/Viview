package com.tourbooking.application.place;

import com.tourbooking.application.place.impl.PlaceServiceImpl;
import com.tourbooking.domain.place.Place;
import com.tourbooking.domain.place.PlaceRegion;
import com.tourbooking.infrastructure.persistence.jpa.JpaPlaceRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaTourDetailRepository;
import com.tourbooking.presentation.place.dto.request.CreatePlaceRequest;
import com.tourbooking.presentation.place.dto.request.UpdatePlaceRequest;
import com.tourbooking.presentation.place.dto.response.PlaceResponse;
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
class PlaceServiceImplTest {

    @Mock
    private JpaPlaceRepository places;

    @Mock
    private JpaTourDetailRepository tourDetails;

    @InjectMocks
    private PlaceServiceImpl service;

    // ----- lists -----

    @Test
    void listActiveReturnsOnlyActivePlacesWithTourCounts() {
        Place active = place(1, "Hà Nội", true);
        when(places.findByIsActiveTrueOrderByNameAsc()).thenReturn(List.of(active));
        when(tourDetails.countToursByPlace()).thenReturn(List.<Object[]>of(new Object[]{1, 3L}));

        List<PlaceResponse> result = service.listActive();

        assertThat(result).singleElement().satisfies(response -> {
            assertThat(response.id()).isEqualTo(1);
            assertThat(response.tourCount()).isEqualTo(3L);
            assertThat(response.province()).isEqualTo("Tỉnh của Hà Nội");
            assertThat(response.region()).isEqualTo(PlaceRegion.NORTH);
        });
        verify(places, never()).findAllByOrderByNameAsc();
    }

    @Test
    void listAllForManagerIncludesHiddenPlacesAndZeroCounts() {
        when(places.findAllByOrderByNameAsc()).thenReturn(List.of(
                place(1, "Hà Nội", true),
                place(2, "Huế", false)));
        when(tourDetails.countToursByPlace()).thenReturn(List.<Object[]>of(new Object[]{1, 2L}));

        List<PlaceResponse> result = service.listAllForManager();

        assertThat(result).extracting(PlaceResponse::isActive).containsExactly(true, false);
        assertThat(result).extracting(PlaceResponse::tourCount).containsExactly(2L, 0L);
    }

    // ----- create -----

    @Test
    void createSavesATrimmedActivePlaceWithProvinceRegionAndImage() {
        when(places.existsByNameIgnoreCase("Đà Nẵng")).thenReturn(false);
        when(places.save(any(Place.class))).thenAnswer(call -> call.getArgument(0));

        PlaceResponse saved = service.create(new CreatePlaceRequest(
                "  Đà Nẵng ", "Thành phố biển", " Đà Nẵng ", PlaceRegion.CENTRAL,
                "https://cdn.test/places/1.jpg", null));

        assertThat(saved.name()).isEqualTo("Đà Nẵng");
        assertThat(saved.description()).isEqualTo("Thành phố biển");
        assertThat(saved.province()).isEqualTo("Đà Nẵng");
        assertThat(saved.region()).isEqualTo(PlaceRegion.CENTRAL);
        assertThat(saved.imageUrl()).isEqualTo("https://cdn.test/places/1.jpg");
        assertThat(saved.isActive()).isTrue();
        assertThat(saved.tourCount()).isZero();
    }

    @Test
    void createStoresABlankImageAndDescriptionAsNull() {
        when(places.save(any(Place.class))).thenAnswer(call -> call.getArgument(0));

        PlaceResponse saved = service.create(new CreatePlaceRequest(
                "Huế", "  ", "Thừa Thiên Huế", PlaceRegion.CENTRAL, "", true));

        assertThat(saved.description()).isNull();
        assertThat(saved.imageUrl()).isNull();
    }

    @Test
    void createRejectsADuplicateNameIgnoringCase() {
        when(places.existsByNameIgnoreCase("hà nội")).thenReturn(true);

        assertThatThrownBy(() -> service.create(new CreatePlaceRequest(
                "hà nội", null, "Hà Nội", PlaceRegion.NORTH, null, null)))
                .isInstanceOf(BusinessConflictException.class)
                .hasFieldOrPropertyWithValue("code", "PLACE_EXISTS");

        verify(places, never()).save(any());
    }

    // ----- update -----

    @Test
    void updateWorksOnAHiddenPlaceAndCopiesAllFields() {
        Place hidden = place(2, "Old", false);
        when(places.findById(2)).thenReturn(Optional.of(hidden));
        when(places.existsByNameIgnoreCaseAndIdNot("New", 2)).thenReturn(false);
        when(places.save(hidden)).thenReturn(hidden);
        when(tourDetails.countToursByPlace()).thenReturn(List.of());

        PlaceResponse updated = service.update(2, new UpdatePlaceRequest(
                "New", "New description", "Quảng Nam", PlaceRegion.CENTRAL, "https://cdn.test/new.jpg", null));

        assertThat(updated.name()).isEqualTo("New");
        assertThat(updated.description()).isEqualTo("New description");
        assertThat(updated.province()).isEqualTo("Quảng Nam");
        assertThat(updated.region()).isEqualTo(PlaceRegion.CENTRAL);
        assertThat(updated.imageUrl()).isEqualTo("https://cdn.test/new.jpg");
        assertThat(updated.isActive()).isFalse(); // not sent, so unchanged
    }

    @Test
    void updateChangesTheStatusWhenIsActiveIsSent() {
        Place hidden = place(2, "Huế", false);
        when(places.findById(2)).thenReturn(Optional.of(hidden));
        when(places.save(hidden)).thenReturn(hidden);
        when(tourDetails.countToursByPlace()).thenReturn(List.of());

        PlaceResponse updated = service.update(2, new UpdatePlaceRequest(
                "Huế", null, "Thừa Thiên Huế", PlaceRegion.CENTRAL, null, true));

        assertThat(updated.isActive()).isTrue();
    }

    @Test
    void updateRejectsTheNameOfAnotherPlace() {
        Place existing = place(2, "Huế", true);
        when(places.findById(2)).thenReturn(Optional.of(existing));
        when(places.existsByNameIgnoreCaseAndIdNot("Hà Nội", 2)).thenReturn(true);

        assertThatThrownBy(() -> service.update(2, new UpdatePlaceRequest(
                "Hà Nội", null, "Hà Nội", PlaceRegion.NORTH, null, null)))
                .isInstanceOf(BusinessConflictException.class)
                .hasFieldOrPropertyWithValue("code", "PLACE_EXISTS");

        verify(places, never()).save(any());
    }

    @Test
    void updateThrowsWhenPlaceIsMissing() {
        when(places.findById(9)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.update(9, new UpdatePlaceRequest(
                "x", null, "y", PlaceRegion.SOUTH, null, null)))
                .isInstanceOf(ResourceNotFoundException.class);

        verify(places, never()).save(any());
    }

    // ----- toggle -----

    @Test
    void toggleStatusFlipsTheFlagBothWays() {
        Place place = place(1, "Hà Nội", true);
        when(places.findById(1)).thenReturn(Optional.of(place));
        when(places.save(place)).thenReturn(place);
        when(tourDetails.countToursByPlace()).thenReturn(List.of());

        assertThat(service.toggleStatus(1).isActive()).isFalse();
        assertThat(service.toggleStatus(1).isActive()).isTrue();
    }

    // ----- soft delete -----

    @Test
    void deleteHidesThePlaceInsteadOfRemovingIt() {
        Place existing = place(1, "Huế", true);
        when(places.findById(1)).thenReturn(Optional.of(existing));

        service.delete(1);

        assertThat(existing.getIsActive()).isFalse();
        assertThat(existing.getName()).isEqualTo("Huế");

        verify(places).save(existing);
        verify(places, never()).delete(any());
        verify(places, never()).deleteById(any());
    }

    @Test
    void deleteOnAnAlreadyHiddenPlaceKeepsItHidden() {
        Place hidden = place(2, "Huế", false);
        when(places.findById(2)).thenReturn(Optional.of(hidden));

        service.delete(2);

        assertThat(hidden.getIsActive()).isFalse();
        verify(places, never()).delete(any());
    }

    @Test
    void deleteThrowsWhenPlaceIsMissing() {
        when(places.findById(9)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.delete(9))
                .isInstanceOf(ResourceNotFoundException.class);

        verify(places, never()).save(any());
        verify(places, never()).deleteById(any());
    }

    // ----- permanent delete -----

    @Test
    void deletePermanentlyRemovesAHiddenPlaceThatNoTourUses() {
        Place hidden = place(3, "Cao Bằng", false);
        when(places.findById(3)).thenReturn(Optional.of(hidden));
        when(tourDetails.existsByPlaceId(3)).thenReturn(false);

        service.deletePermanently(3);

        verify(places).delete(hidden);
        verify(places).flush();
    }

    @Test
    void deletePermanentlyRejectsAHiddenPlaceUsedByTours() {
        Place hidden = place(3, "Cao Bằng", false);
        when(places.findById(3)).thenReturn(Optional.of(hidden));
        when(tourDetails.existsByPlaceId(3)).thenReturn(true);

        assertThatThrownBy(() -> service.deletePermanently(3))
                .isInstanceOf(BusinessConflictException.class)
                .hasFieldOrPropertyWithValue("code", "PLACE_IN_USE");

        verify(places, never()).delete(any());
    }

    @Test
    void deletePermanentlyRejectsAnActivePlace() {
        Place active = place(1, "Hà Nội", true);
        when(places.findById(1)).thenReturn(Optional.of(active));

        assertThatThrownBy(() -> service.deletePermanently(1))
                .isInstanceOf(BusinessConflictException.class)
                .hasFieldOrPropertyWithValue("code", "PLACE_NOT_HIDDEN");

        verify(tourDetails, never()).existsByPlaceId(any());
        verify(places, never()).delete(any());
    }

    @Test
    void deletePermanentlyThrowsWhenPlaceIsMissing() {
        when(places.findById(9)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.deletePermanently(9))
                .isInstanceOf(ResourceNotFoundException.class);

        verify(places, never()).delete(any());
    }

    @Test
    void deletePermanentlyReportsPlaceInUseWhenTheForeignKeyBlocksTheDelete() {
        Place hidden = place(3, "Cao Bằng", false);
        when(places.findById(3)).thenReturn(Optional.of(hidden));
        when(tourDetails.existsByPlaceId(3)).thenReturn(false);
        doThrow(new DataIntegrityViolationException("fk_tour_details_place")).when(places).flush();

        assertThatThrownBy(() -> service.deletePermanently(3))
                .isInstanceOf(BusinessConflictException.class)
                .hasFieldOrPropertyWithValue("code", "PLACE_IN_USE");
    }

    private Place place(Integer id, String name, boolean active) {
        Place place = new Place();
        place.setId(id);
        place.setName(name);
        place.setProvince("Tỉnh của " + name);
        place.setRegion(PlaceRegion.NORTH);
        place.setIsActive(active);
        return place;
    }
}
