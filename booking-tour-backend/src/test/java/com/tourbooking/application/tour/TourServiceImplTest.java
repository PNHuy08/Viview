package com.tourbooking.application.tour;

import com.tourbooking.application.booking.DepartureCapacityService;
import com.tourbooking.application.category.CategoryService;
import com.tourbooking.application.departure.TourDepartureService;
import com.tourbooking.application.image.ImageService;
import com.tourbooking.application.season.SeasonService;
import com.tourbooking.application.storage.FileStorageService;
import com.tourbooking.application.tour.impl.TourServiceImpl;
import com.tourbooking.application.tourdetail.TourDetailService;
import com.tourbooking.domain.category.TourCategory;
import com.tourbooking.domain.departure.DepartureStatus;
import com.tourbooking.domain.departure.TourDeparture;
import com.tourbooking.domain.place.Place;
import com.tourbooking.domain.season.Season;
import com.tourbooking.domain.place.PlaceRegion;
import com.tourbooking.domain.tour.Tour;
import com.tourbooking.domain.tour.TourDetail;
import com.tourbooking.domain.tour.TourImage;
import com.tourbooking.domain.tour.TourStatus;
import com.tourbooking.infrastructure.persistence.jpa.JpaBookingRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaPlaceRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaReviewRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaTourDepartureRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaTourDetailRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaTourImageRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaTourRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaUserRepository;
import com.tourbooking.domain.role.Role;
import com.tourbooking.domain.role.RoleType;
import com.tourbooking.domain.user.User;
import com.tourbooking.presentation.tour.dto.request.CreateDepartureRequest;
import com.tourbooking.presentation.tour.dto.request.CreateTourRequest;
import com.tourbooking.presentation.tour.dto.request.UpdateTourRequest;
import com.tourbooking.presentation.tour.dto.response.TourResponse;
import com.tourbooking.shared.exception.BusinessConflictException;
import com.tourbooking.shared.exception.ResourceNotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TourServiceImplTest {

        @Mock
        private JpaTourRepository tours;

        @Mock
        private JpaTourImageRepository images;

        @Mock
        private JpaTourDepartureRepository departures;

        @Mock
        private CategoryService categories;

        @Mock
        private ImageService imageService;

        @Mock
        private TourDetailService tourDetailService;

        @Mock
        private TourDepartureService departureService;

        @Mock
        private DepartureCapacityService departureCapacityService;

        @Mock
        private SeasonService seasonService;

        @Mock
        private FileStorageService fileStorageService;

        @Mock
        private JpaBookingRepository bookings;

        @Mock
        private JpaUserRepository users;

        @Mock
        private JpaPlaceRepository places;

        @Mock
        private JpaTourDetailRepository tourDetails;

        @Mock
        private JpaReviewRepository reviews;

        @InjectMocks
        private TourServiceImpl service;

        @Test
        void listsOnlyTheRequestedPageAndLoadsRepresentativeImagesForThatPage() {
                Tour tour = tour(1, TourStatus.ACTIVE);

                Pageable pageable = PageRequest.of(
                                1,
                                2,
                                Sort.by("title"));

                when(tours.findAll(
                                any(Specification.class),
                                eq(pageable))).thenReturn(new PageImpl<>(
                                                List.of(tour),
                                                pageable,
                                                5));

                TourImage image = new TourImage();
                image.setTourId(1);
                image.setImageUrl("/tour.jpg");
                image.setCover(true);
                image.setDisplayOrder(0);

                when(images.findByTourIdInOrderByIsCoverDescDisplayOrderAscIdAsc(
                                List.of(1))).thenReturn(List.of(image));

                when(departures.countUpcomingDeparturesByTourIds(
                                eq(List.of(1)),
                                any())).thenReturn(List.of());

                var result = service.search(
                                new TourSearchCriteria(
                                                "beach",
                                                2,
                                                null,
                                                3,
                                                new BigDecimal("100"),
                                                new BigDecimal("500")),
                                pageable);

                assertThat(result.getContent()).hasSize(1);
                assertThat(result.getNumber()).isEqualTo(1);
                assertThat(result.getTotalElements()).isEqualTo(5);
                assertThat(result.getContent().get(0).imageUrl())
                                .isEqualTo("/tour.jpg");

                verify(tours).findAll(
                                any(Specification.class),
                                eq(pageable));

                verify(images)
                                .findByTourIdInOrderByIsCoverDescDisplayOrderAscIdAsc(
                                                List.of(1));
        }

        @Test
        void returnsEmptyPageWhenPublicSearchHasNoTours() {
                Pageable pageable = PageRequest.of(0, 10);

                when(tours.findAll(
                                any(Specification.class),
                                eq(pageable))).thenReturn(Page.empty(pageable));

                var result = service.search(
                                new TourSearchCriteria(
                                                "missing",
                                                null,
                                                null,
                                                null,
                                                null,
                                                null),
                                pageable);

                assertThat(result.getContent()).isEmpty();
                assertThat(result.getTotalElements()).isZero();
        }

        @Test
        void doesNotExposeInactiveTourAsPublic() {
                when(tours.findById(4))
                                .thenReturn(Optional.of(
                                                tour(4, TourStatus.INACTIVE)));

                assertThatThrownBy(() -> service.getActiveTour(4))
                                .isInstanceOf(ResourceNotFoundException.class);
        }

        @Test
        void returnsActiveTour() {
                Tour tour = tour(1, TourStatus.ACTIVE);

                when(tours.findById(1))
                                .thenReturn(Optional.of(tour));

                assertThat(service.getActiveTour(1))
                                .isSameAs(tour);
        }

        @Test
        void listsOnlyOpenDeparturesWithRemainingCapacity() {
                Tour tour = tour(1, TourStatus.ACTIVE);

                TourDeparture departure = new TourDeparture();
                departure.setId(3);
                departure.setStatus(DepartureStatus.OPEN);

                when(tours.findById(1))
                                .thenReturn(Optional.of(tour));

                when(departureService
                                .findByTourIdAndStatusOrderByStartAtAsc(
                                                1,
                                                DepartureStatus.OPEN))
                                .thenReturn(List.of(departure));

                when(departureCapacityService.remainingCapacity(departure))
                                .thenReturn(3);

                var result = service.departures(1);

                assertThat(result).containsExactly(departure);

                verify(departureService)
                                .findByTourIdAndStatusOrderByStartAtAsc(
                                                1,
                                                DepartureStatus.OPEN);

                verify(departureCapacityService)
                        .remainingCapacity(departure);
        }

        @Test
        void excludesFullOpenDepartures() {
                Tour tour = tour(1, TourStatus.ACTIVE);

                TourDeparture departure = new TourDeparture();
                departure.setId(3);
                departure.setStatus(DepartureStatus.OPEN);

                when(tours.findById(1))
                                .thenReturn(Optional.of(tour));

                when(departureService
                                .findByTourIdAndStatusOrderByStartAtAsc(
                                                1,
                                                DepartureStatus.OPEN))
                                .thenReturn(List.of(departure));

                when(departureCapacityService.remainingCapacity(departure))
                                .thenReturn(0);

                assertThat(service.departures(1)).isEmpty();
        }

        @Test
        void rejectsUnavailableDeparture() {
                TourDeparture departure = new TourDeparture();
                departure.setStatus(DepartureStatus.CANCELLED);

                when(departures.findById(8))
                                .thenReturn(Optional.of(departure));

                assertThatThrownBy(() -> service.getOpenDeparture(8))
                                .isInstanceOf(BusinessConflictException.class);
        }

        @Test
        void rejectsFullDeparture() {
                TourDeparture departure = departure(8, 1, DepartureStatus.OPEN);

                when(departures.findById(8))
                                .thenReturn(Optional.of(departure));

                when(tours.findById(1))
                                .thenReturn(Optional.of(tour(1, TourStatus.ACTIVE)));

                when(departureCapacityService.remainingCapacity(departure))
                                .thenReturn(0);

                assertThatThrownBy(() -> service.getOpenDeparture(8))
                                .isInstanceOf(BusinessConflictException.class);
        }

        @Test
        void rejectsMissingDeparture() {
                when(departures.findById(999))
                                .thenReturn(Optional.empty());

                assertThatThrownBy(() -> service.getOpenDeparture(999))
                                .isInstanceOf(ResourceNotFoundException.class);
        }

        @Test
        void returnsImagesForActiveTour() {
                Tour tour = tour(1, TourStatus.ACTIVE);

                TourImage image = new TourImage();
                image.setTourId(1);
                image.setImageUrl("/tour.jpg");

                when(tours.findById(1))
                                .thenReturn(Optional.of(tour));

                when(imageService.findByTourId(1))
                                .thenReturn(List.of(image));

                var result = service.images(1);

                assertThat(result).containsExactly(image);
        }

        @Test
        void returnsDetailsForActiveTour() {
                Tour tour = tour(1, TourStatus.ACTIVE);

                TourDetail detail = new TourDetail();

                when(tours.findById(1))
                                .thenReturn(Optional.of(tour));

                when(tourDetailService
                                .findByTourIdOrderByDisplayOrderAsc(1))
                                .thenReturn(List.of(detail));

                var result = service.details(1);

                assertThat(result).containsExactly(detail);
        }

        @Test
        void searchTourByIdReturnsTourResponseWhenTourExists() {
                Tour tour = tour(1, TourStatus.ACTIVE);

                when(tours.getTourById(1))
                                .thenReturn(Optional.of(tour));

                TourResponse response = service.searchTourById(1);

                assertThat(response.tourCode())
                                .isEqualTo("T-1");
                assertThat(response.title())
                                .isEqualTo("Tour 1");
        }

        @Test
        void searchTourByIdThrowsWhenTourDoesNotExist() {
                when(tours.getTourById(999))
                                .thenReturn(Optional.empty());

                assertThatThrownBy(
                                () -> service.searchTourById(999)).isInstanceOf(ResourceNotFoundException.class);
        }

        @Test
        void softDeletesTourWithoutDeparturesByMarkingItInactive() {
                Tour tour = tour(1, TourStatus.DRAFT);

                when(tours.findById(1))
                                .thenReturn(Optional.of(tour));

                service.delete(1);

                assertThat(tour.getStatus())
                                .isEqualTo(TourStatus.INACTIVE);

                verify(tours).save(tour);
                verify(tours, never()).delete(any(Tour.class));
                verify(images, never()).deleteAll(any());
                verify(fileStorageService, never()).deleteByUrl(any());
        }

        @Test
        void softDeletesTourWithDeparturesByMarkingItInactive() {
                Tour tour = tour(1, TourStatus.ACTIVE);

                when(tours.findById(1))
                                .thenReturn(Optional.of(tour));

                service.delete(1);

                assertThat(tour.getStatus())
                                .isEqualTo(TourStatus.INACTIVE);

                verify(tours).save(tour);
                verify(tours, never()).delete(eq(tour));
        }

        @Test
        void deleteTourThrowsWhenTourDoesNotExist() {
                when(tours.findById(99))
                                .thenReturn(Optional.empty());

                assertThatThrownBy(() -> service.delete(99))
                                .isInstanceOf(ResourceNotFoundException.class);

                verify(tours, never()).save(any());
                verify(tours, never()).delete(any(Tour.class));
        }

        @Test
        void createDepartureSavesDepartureForAnActiveTourGuide() {
                when(tours.findById(1))
                                .thenReturn(Optional.of(tour(1, TourStatus.ACTIVE)));
                when(users.findById(4))
                                .thenReturn(Optional.of(user(4, RoleType.TOUR_GUIDE, true)));
                when(departures.save(any(TourDeparture.class)))
                                .thenAnswer(call -> call.getArgument(0));

                TourDeparture saved = service.createDeparture(1, departureRequest(4));

                assertThat(saved.getTourId()).isEqualTo(1);
                assertThat(saved.getTourGuideId()).isEqualTo(4);
                assertThat(saved.getStatus()).isEqualTo(DepartureStatus.OPEN);
        }

        @Test
        void createDepartureRejectsMissingGuide() {
                when(tours.findById(1))
                                .thenReturn(Optional.of(tour(1, TourStatus.ACTIVE)));

                assertThatThrownBy(() -> service.createDeparture(1, departureRequest(null)))
                                .isInstanceOf(BusinessConflictException.class);

                verify(departures, never()).save(any());
        }

        @Test
        void createDepartureRejectsUnknownGuide() {
                when(tours.findById(1))
                                .thenReturn(Optional.of(tour(1, TourStatus.ACTIVE)));
                when(users.findById(99))
                                .thenReturn(Optional.empty());

                assertThatThrownBy(() -> service.createDeparture(1, departureRequest(99)))
                                .isInstanceOf(ResourceNotFoundException.class);

                verify(departures, never()).save(any());
        }

        @Test
        void createDepartureRejectsUsersThatAreNotActiveTourGuides() {
                when(tours.findById(1))
                                .thenReturn(Optional.of(tour(1, TourStatus.ACTIVE)));
                when(users.findById(2))
                                .thenReturn(Optional.of(user(2, RoleType.CUSTOMER, true)));
                when(users.findById(3))
                                .thenReturn(Optional.of(user(3, RoleType.TOUR_GUIDE, false)));

                assertThatThrownBy(() -> service.createDeparture(1, departureRequest(2)))
                                .isInstanceOf(BusinessConflictException.class);
                assertThatThrownBy(() -> service.createDeparture(1, departureRequest(3)))
                                .isInstanceOf(BusinessConflictException.class);

                verify(departures, never()).save(any());
        }

        @Test
        void updateDepartureRejectsUsersThatAreNotTourGuides() {
                when(tours.findById(1))
                                .thenReturn(Optional.of(tour(1, TourStatus.ACTIVE)));
                when(departures.findById(5))
                                .thenReturn(Optional.of(departure(5, 1, DepartureStatus.OPEN)));
                when(users.findById(2))
                                .thenReturn(Optional.of(user(2, RoleType.CUSTOMER, true)));

                assertThatThrownBy(() -> service.updateDeparture(1, 5, departureRequest(2)))
                                .isInstanceOf(BusinessConflictException.class);

                verify(departures, never()).save(any());
        }

        @Test
        void listTourGuidesReturnsActiveGuidesAsResponses() {
                when(users.findByRole_NameAndActiveTrueOrderByFullNameAsc(RoleType.TOUR_GUIDE))
                                .thenReturn(List.of(user(4, RoleType.TOUR_GUIDE, true)));

                var guides = service.listTourGuides();

                assertThat(guides).hasSize(1);
                assertThat(guides.get(0).id()).isEqualTo(4);
                assertThat(guides.get(0).fullName()).isEqualTo("Guide 4");
        }

        @Test
        void deleteDepartureMarksItCancelledInsteadOfRemovingIt() {
                TourDeparture departure = departure(5, 1, DepartureStatus.OPEN);

                when(departures.findById(5))
                                .thenReturn(Optional.of(departure));
                when(bookings.existsByDepartureId(5))
                                .thenReturn(false);

                service.deleteDeparture(1, 5);

                assertThat(departure.getStatus())
                                .isEqualTo(DepartureStatus.CANCELLED);

                verify(departures).save(departure);
                verify(departures, never()).delete(any());
        }

        @Test
        void deleteDepartureIsRejectedWhenItHasBookings() {
                TourDeparture departure = departure(5, 1, DepartureStatus.OPEN);

                when(departures.findById(5))
                                .thenReturn(Optional.of(departure));
                when(bookings.existsByDepartureId(5))
                                .thenReturn(true);

                assertThatThrownBy(() -> service.deleteDeparture(1, 5))
                                .isInstanceOf(BusinessConflictException.class);

                assertThat(departure.getStatus())
                                .isEqualTo(DepartureStatus.OPEN);

                verify(departures, never()).save(any());
                verify(departures, never()).delete(any());
        }

        @Test
        void deleteDepartureThrowsWhenItBelongsToAnotherTour() {
                TourDeparture departure = departure(5, 2, DepartureStatus.OPEN);

                when(departures.findById(5))
                                .thenReturn(Optional.of(departure));

                assertThatThrownBy(() -> service.deleteDeparture(1, 5))
                                .isInstanceOf(ResourceNotFoundException.class);

                verify(departures, never()).save(any());
                verify(departures, never()).delete(any());
        }

        @Test
        void getOpenDepartureReturnsDepartureOfPausedTour() {
                TourDeparture departure = departure(5, 1, DepartureStatus.OPEN);

                when(departures.findById(5))
                                .thenReturn(Optional.of(departure));
                when(tours.findById(1))
                                .thenReturn(Optional.of(tour(1, TourStatus.INACTIVE)));
                when(departureCapacityService.remainingCapacity(departure))
                                .thenReturn(3);

                assertThat(service.getOpenDeparture(5)).isSameAs(departure);
        }

        @Test
        void getOpenDepartureRejectsDeparturesOfDraftTours() {
                TourDeparture departure = departure(5, 1, DepartureStatus.OPEN);

                when(departures.findById(5))
                                .thenReturn(Optional.of(departure));
                when(tours.findById(1))
                                .thenReturn(Optional.of(tour(1, TourStatus.DRAFT)));

                assertThatThrownBy(() -> service.getOpenDeparture(5))
                                .isInstanceOf(BusinessConflictException.class);
        }

        @Test
        void getOpenDepartureReturnsDepartureOfActiveTour() {
                TourDeparture departure = departure(5, 1, DepartureStatus.OPEN);

                when(departures.findById(5))
                                .thenReturn(Optional.of(departure));
                when(tours.findById(1))
                                .thenReturn(Optional.of(tour(1, TourStatus.ACTIVE)));
                when(departureCapacityService.remainingCapacity(departure))
                                .thenReturn(3);

                assertThat(service.getOpenDeparture(5)).isSameAs(departure);
        }

        @Test
        void getOpenDepartureRejectsCancelledDepartures() {
                TourDeparture departure = departure(5, 1, DepartureStatus.CANCELLED);

                when(departures.findById(5))
                                .thenReturn(Optional.of(departure));

                assertThatThrownBy(() -> service.getOpenDeparture(5))
                                .isInstanceOf(BusinessConflictException.class);
        }

        // ---- tour <-> place, hidden items, status, permanent delete ----

        @Test
        void createSavesMainPlaceAsFirstTourDetail() {
                Place place = place(7, true);
                stubCreate(category(2, true), place);

                var response = service.create(createRequest(2, 7, TourStatus.ACTIVE));

                org.mockito.ArgumentCaptor<TourDetail> captor = org.mockito.ArgumentCaptor.forClass(TourDetail.class);
                verify(tourDetails).save(captor.capture());
                assertThat(captor.getValue().getTourId()).isEqualTo(9);
                assertThat(captor.getValue().getDisplayOrder()).isEqualTo(1);
                assertThat(captor.getValue().getPlace()).isSameAs(place);
                assertThat(response.place().id()).isEqualTo(7);
        }

        @Test
        void createRejectsMissingPlace() {
                when(tours.existsByTourCode("NEW-1")).thenReturn(false);
                when(categories.getById(2)).thenReturn(category(2, true));
                when(places.findById(99)).thenReturn(Optional.empty());

                assertThatThrownBy(() -> service.create(createRequest(2, 99, TourStatus.ACTIVE)))
                                .isInstanceOf(ResourceNotFoundException.class);
                verify(tours, never()).save(any());
        }

        @Test
        void createRejectsHiddenCategory() {
                when(tours.existsByTourCode("NEW-1")).thenReturn(false);
                when(categories.getById(2)).thenReturn(category(2, false));

                assertThatThrownBy(() -> service.create(createRequest(2, 7, TourStatus.ACTIVE)))
                                .isInstanceOf(BusinessConflictException.class)
                                .hasMessageContaining("danh mục đang ẩn");
                verify(tours, never()).save(any());
        }

        @Test
        void createRejectsHiddenPlace() {
                when(tours.existsByTourCode("NEW-1")).thenReturn(false);
                when(categories.getById(2)).thenReturn(category(2, true));
                when(places.findById(7)).thenReturn(Optional.of(place(7, false)));

                assertThatThrownBy(() -> service.create(createRequest(2, 7, TourStatus.ACTIVE)))
                                .isInstanceOf(BusinessConflictException.class)
                                .hasMessageContaining("địa điểm đang ẩn");
                verify(tours, never()).save(any());
        }

        @Test
        void createRejectsCanceledStatus() {
                when(tours.existsByTourCode("NEW-1")).thenReturn(false);

                assertThatThrownBy(() -> service.create(createRequest(2, 7, TourStatus.CANCELED)))
                                .isInstanceOf(IllegalArgumentException.class);
                verify(tours, never()).save(any());
        }

        @Test
        void updateChangesMainPlaceOfExistingRow() {
                Tour tour = tour(1, TourStatus.ACTIVE);
                TourDetail existing = detail(1, place(7, true));
                Place newPlace = place(8, true);

                when(tours.findById(1)).thenReturn(Optional.of(tour));
                when(tourDetails.findByTourIdAndDisplayOrder(1, 1)).thenReturn(Optional.of(existing));
                when(categories.getById(2)).thenReturn(category(2, true));
                when(places.findById(8)).thenReturn(Optional.of(newPlace));
                when(tours.save(tour)).thenReturn(tour);

                var response = service.update(1, updateRequest(2, 8));

                assertThat(existing.getPlace()).isSameAs(newPlace);
                verify(tourDetails).save(existing);
                assertThat(response.place().id()).isEqualTo(8);
        }

        @Test
        void updateCreatesMainPlaceWhenTourHadNone() {
                Tour tour = tour(1, TourStatus.ACTIVE);

                when(tours.findById(1)).thenReturn(Optional.of(tour));
                when(tourDetails.findByTourIdAndDisplayOrder(1, 1)).thenReturn(Optional.empty());
                when(categories.getById(2)).thenReturn(category(2, true));
                when(places.findById(8)).thenReturn(Optional.of(place(8, true)));
                when(tours.save(tour)).thenReturn(tour);

                service.update(1, updateRequest(2, 8));

                org.mockito.ArgumentCaptor<TourDetail> captor = org.mockito.ArgumentCaptor.forClass(TourDetail.class);
                verify(tourDetails).save(captor.capture());
                assertThat(captor.getValue().getTourId()).isEqualTo(1);
                assertThat(captor.getValue().getDisplayOrder()).isEqualTo(1);
        }

        @Test
        void updateAllowsKeepingCurrentHiddenCategoryAndPlace() {
                Tour tour = tour(1, TourStatus.ACTIVE);
                tour.setCategory(category(2, false));

                when(tours.findById(1)).thenReturn(Optional.of(tour));
                when(tourDetails.findByTourIdAndDisplayOrder(1, 1))
                                .thenReturn(Optional.of(detail(1, place(7, false))));
                when(categories.getById(2)).thenReturn(category(2, false));
                when(places.findById(7)).thenReturn(Optional.of(place(7, false)));
                when(tours.save(tour)).thenReturn(tour);

                var response = service.update(1, updateRequest(2, 7));

                assertThat(response.id()).isEqualTo(1);
                verify(tours).save(tour);
        }

        @Test
        void updateRejectsSwitchingToHiddenCategory() {
                Tour tour = tour(1, TourStatus.ACTIVE);

                when(tours.findById(1)).thenReturn(Optional.of(tour));
                when(tourDetails.findByTourIdAndDisplayOrder(1, 1))
                                .thenReturn(Optional.of(detail(1, place(7, true))));
                when(categories.getById(3)).thenReturn(category(3, false));

                assertThatThrownBy(() -> service.update(1, updateRequest(3, 7)))
                                .isInstanceOf(BusinessConflictException.class)
                                .hasMessageContaining("danh mục đang ẩn");
                verify(tours, never()).save(any());
        }

        @Test
        void updateRejectsSwitchingToHiddenPlace() {
                Tour tour = tour(1, TourStatus.ACTIVE);

                when(tours.findById(1)).thenReturn(Optional.of(tour));
                when(tourDetails.findByTourIdAndDisplayOrder(1, 1))
                                .thenReturn(Optional.of(detail(1, place(7, true))));
                when(categories.getById(2)).thenReturn(category(2, true));
                when(places.findById(8)).thenReturn(Optional.of(place(8, false)));

                assertThatThrownBy(() -> service.update(1, updateRequest(2, 8)))
                                .isInstanceOf(BusinessConflictException.class)
                                .hasMessageContaining("địa điểm đang ẩn");
                verify(tours, never()).save(any());
        }

        @Test
        void updateRejectsCanceledStatus() {
                when(tours.findById(1)).thenReturn(Optional.of(tour(1, TourStatus.ACTIVE)));

                UpdateTourRequest request = new UpdateTourRequest(
                                "T-1", "Title", null, BigDecimal.TEN, 2, 2, 7, TourStatus.CANCELED);

                assertThatThrownBy(() -> service.update(1, request))
                                .isInstanceOf(IllegalArgumentException.class);
                verify(tours, never()).save(any());
        }

        @Test
        void updateStatusOnlyChangesTheStatus() {
                Tour tour = tour(1, TourStatus.DRAFT);
                String title = tour.getTitle();

                when(tours.findById(1)).thenReturn(Optional.of(tour));
                when(tours.save(tour)).thenReturn(tour);
                when(tourDetails.findByTourIdAndDisplayOrder(1, 1))
                                .thenReturn(Optional.of(detail(1, place(7, true))));

                var response = service.updateStatus(1, TourStatus.ACTIVE);

                assertThat(tour.getStatus()).isEqualTo(TourStatus.ACTIVE);
                assertThat(tour.getTitle()).isEqualTo(title);
                assertThat(response.status()).isEqualTo("ACTIVE");
                verify(categories, never()).getById(any());
                verify(tourDetails, never()).save(any());

                service.updateStatus(1, TourStatus.INACTIVE);
                assertThat(tour.getStatus()).isEqualTo(TourStatus.INACTIVE);

                service.updateStatus(1, TourStatus.DRAFT);
                assertThat(tour.getStatus()).isEqualTo(TourStatus.DRAFT);
        }

        @Test
        void updateStatusRejectsCanceledAndMissingTour() {
                assertThatThrownBy(() -> service.updateStatus(1, TourStatus.CANCELED))
                                .isInstanceOf(IllegalArgumentException.class);

                when(tours.findById(99)).thenReturn(Optional.empty());
                assertThatThrownBy(() -> service.updateStatus(99, TourStatus.ACTIVE))
                                .isInstanceOf(ResourceNotFoundException.class);
        }

        @Test
        void deletePermanentlyRemovesImagesDetailsAndTourOfInactiveTour() {
                Tour tour = tour(1, TourStatus.INACTIVE);
                TourImage image = new TourImage();
                image.setTourId(1);
                image.setImageUrl("https://cdn/a.jpg");

                when(tours.findById(1)).thenReturn(Optional.of(tour));
                when(departures.existsByTourId(1)).thenReturn(false);
                when(reviews.existsByTourId(1)).thenReturn(false);
                when(images.findByTourId(1)).thenReturn(List.of(image));

                service.deletePermanently(1);

                verify(images).deleteByTourId(1);
                verify(tourDetails).deleteByTourId(1);
                verify(tours).delete(tour);
                verify(fileStorageService).deleteByUrl("https://cdn/a.jpg");
        }

        @Test
        void deletePermanentlyRejectsToursThatAreNotInactive() {
                when(tours.findById(1)).thenReturn(Optional.of(tour(1, TourStatus.ACTIVE)));

                assertThatThrownBy(() -> service.deletePermanently(1))
                                .isInstanceOfSatisfying(BusinessConflictException.class,
                                                ex -> assertThat(ex.getCode()).isEqualTo("TOUR_NOT_HIDDEN"));
                verify(tours, never()).delete(any(Tour.class));
        }

        @Test
        void deletePermanentlyRejectsToursWithDepartures() {
                when(tours.findById(1)).thenReturn(Optional.of(tour(1, TourStatus.INACTIVE)));
                when(departures.existsByTourId(1)).thenReturn(true);

                assertThatThrownBy(() -> service.deletePermanently(1))
                                .isInstanceOfSatisfying(BusinessConflictException.class,
                                                ex -> assertThat(ex.getCode()).isEqualTo("TOUR_HAS_DEPARTURES"));
                verify(tours, never()).delete(any(Tour.class));
        }

        @Test
        void deletePermanentlyRejectsToursWithReviews() {
                when(tours.findById(1)).thenReturn(Optional.of(tour(1, TourStatus.INACTIVE)));
                when(departures.existsByTourId(1)).thenReturn(false);
                when(reviews.existsByTourId(1)).thenReturn(true);

                assertThatThrownBy(() -> service.deletePermanently(1))
                                .isInstanceOfSatisfying(BusinessConflictException.class,
                                                ex -> assertThat(ex.getCode()).isEqualTo("TOUR_HAS_REVIEWS"));
                verify(tours, never()).delete(any(Tour.class));
        }

        @Test
        void deletePermanentlyMapsForeignKeyErrorToTourInUse() {
                Tour tour = tour(1, TourStatus.INACTIVE);

                when(tours.findById(1)).thenReturn(Optional.of(tour));
                when(images.findByTourId(1)).thenReturn(List.of());
                org.mockito.Mockito.doThrow(new org.springframework.dao.DataIntegrityViolationException("fk"))
                                .when(tours).flush();

                assertThatThrownBy(() -> service.deletePermanently(1))
                                .isInstanceOfSatisfying(BusinessConflictException.class,
                                                ex -> assertThat(ex.getCode()).isEqualTo("TOUR_IN_USE"));
                verify(fileStorageService, never()).deleteByUrl(any());
        }

        @Test
        void deletePermanentlyIgnoresStorageFailure() {
                Tour tour = tour(1, TourStatus.INACTIVE);
                TourImage image = new TourImage();
                image.setImageUrl("https://cdn/a.jpg");

                when(tours.findById(1)).thenReturn(Optional.of(tour));
                when(images.findByTourId(1)).thenReturn(List.of(image));
                org.mockito.Mockito.doThrow(new RuntimeException("r2 down"))
                                .when(fileStorageService).deleteByUrl("https://cdn/a.jpg");

                service.deletePermanently(1);

                verify(tours).delete(tour);
        }

        @Test
        void searchForManagerReturnsMainPlaceOfEachTour() {
                Tour tour = tour(1, TourStatus.ACTIVE);
                Pageable pageable = PageRequest.of(0, 10);

                when(tours.findAll(any(Specification.class), eq(pageable)))
                                .thenReturn(new PageImpl<>(List.of(tour), pageable, 1));
                when(images.findByTourIdInOrderByIsCoverDescDisplayOrderAscIdAsc(List.of(1)))
                                .thenReturn(List.of());
                when(departures.countAllDeparturesByTourIds(List.of(1))).thenReturn(List.of());
                when(tourDetails.findByTourIdInAndDisplayOrder(List.of(1), 1))
                                .thenReturn(List.of(detail(1, place(7, true))));

                var result = service.searchForManager(
                                new TourSearchCriteria(null, null, null, null, null, null), null, pageable);

                assertThat(result.getContent().get(0).place().id()).isEqualTo(7);
                assertThat(result.getContent().get(0).place().province()).isEqualTo("Province 7");
        }

        // ---- Round 2: paused tours, departures, season, duration ----

        @Test
        void getCustomerTourReturnsActiveAndPausedToursButNotDrafts() {
                Tour active = tour(1, TourStatus.ACTIVE);
                Tour paused = tour(2, TourStatus.INACTIVE);

                when(tours.findById(1)).thenReturn(Optional.of(active));
                when(tours.findById(2)).thenReturn(Optional.of(paused));
                when(tours.findById(3)).thenReturn(Optional.of(tour(3, TourStatus.DRAFT)));

                assertThat(service.getCustomerTour(1)).isSameAs(active);
                assertThat(service.getCustomerTour(2)).isSameAs(paused);
                assertThatThrownBy(() -> service.getCustomerTour(3))
                                .isInstanceOf(ResourceNotFoundException.class);
        }

        @Test
        void pausedTourDetailAndDeparturesStayAvailableById() {
                Tour paused = tour(2, TourStatus.INACTIVE);
                TourDeparture departure = departure(8, 2, DepartureStatus.OPEN);

                when(tours.findById(2)).thenReturn(Optional.of(paused));
                when(departureService.findByTourIdAndStatusOrderByStartAtAsc(2, DepartureStatus.OPEN))
                                .thenReturn(List.of(departure));
                when(departureCapacityService.remainingCapacity(departure)).thenReturn(4);

                assertThat(service.getTourDetail(2).id()).isEqualTo(2);
                assertThat(service.departures(2)).containsExactly(departure);
        }

        @Test
        void draftTourDetailAndDeparturesAreNotAvailable() {
                when(tours.findById(3)).thenReturn(Optional.of(tour(3, TourStatus.DRAFT)));

                assertThatThrownBy(() -> service.getTourDetail(3))
                                .isInstanceOf(ResourceNotFoundException.class);
                assertThatThrownBy(() -> service.departures(3))
                                .isInstanceOf(ResourceNotFoundException.class);
        }

        @Test
        void createDepartureRejectsToursThatAreNotActive() {
                for (TourStatus status : List.of(TourStatus.DRAFT, TourStatus.INACTIVE)) {
                        when(tours.findById(1)).thenReturn(Optional.of(tour(1, status)));

                        assertThatThrownBy(() -> service.createDeparture(1, departureRequest(4)))
                                        .isInstanceOfSatisfying(BusinessConflictException.class,
                                                        ex -> assertThat(ex.getCode()).isEqualTo("TOUR_NOT_ACTIVE"));
                }

                verify(departures, never()).save(any());
        }

        @Test
        void createDepartureAllowsAnyDateOfTheYearRegardlessOfSeason() {
                Tour tour = tour(1, TourStatus.ACTIVE);
                // winter season; the departure request starts in April
                tour.setSeason(season(4, 11, 1, 12, 31));

                when(tours.findById(1)).thenReturn(Optional.of(tour));
                when(users.findById(4))
                                .thenReturn(Optional.of(user(4, RoleType.TOUR_GUIDE, true)));
                when(departures.save(any(TourDeparture.class)))
                                .thenAnswer(call -> call.getArgument(0));

                TourDeparture saved = service.createDeparture(1, departureRequest(4));

                assertThat(saved.getTourId()).isEqualTo(1);
        }

        @Test
        void deactivatingATourKeepsItsDepartures() {
                Tour tour = tour(1, TourStatus.ACTIVE);

                when(tours.findById(1)).thenReturn(Optional.of(tour));
                when(tours.save(tour)).thenReturn(tour);

                service.updateStatus(1, TourStatus.INACTIVE);
                service.delete(1);

                assertThat(tour.getStatus()).isEqualTo(TourStatus.INACTIVE);
                verify(departures, never()).save(any());
                verify(departures, never()).delete(any());
                verify(departures, never()).deleteAll(any());
        }

        @Test
        void createWithoutSeasonUsesTheYearRoundSeason() {
                Season yearRound = season(5, 1, 1, 12, 31);
                stubCreate(category(2, true), place(7, true));
                when(seasonService.getYearRound()).thenReturn(yearRound);

                service.create(createRequest(2, 7, TourStatus.ACTIVE));

                org.mockito.ArgumentCaptor<Tour> captor = org.mockito.ArgumentCaptor.forClass(Tour.class);
                verify(tours).save(captor.capture());
                assertThat(captor.getValue().getSeason()).isSameAs(yearRound);
        }

        @Test
        void createWithSeasonUsesThatSeasonAndRejectsUnknownSeason() {
                Season summer = season(2, 4, 1, 7, 31);
                stubCreate(category(2, true), place(7, true));
                when(seasonService.getById(2)).thenReturn(summer);
                when(seasonService.getById(99)).thenThrow(new ResourceNotFoundException("Season not found: 99"));

                service.create(createRequestWithSeason(2));

                org.mockito.ArgumentCaptor<Tour> captor = org.mockito.ArgumentCaptor.forClass(Tour.class);
                verify(tours).save(captor.capture());
                assertThat(captor.getValue().getSeason()).isSameAs(summer);

                assertThatThrownBy(() -> service.create(createRequestWithSeason(99)))
                                .isInstanceOf(ResourceNotFoundException.class);
        }

        @Test
        void createStoresTheGivenDuration() {
                stubCreate(category(2, true), place(7, true));

                service.create(createRequest(2, 7, TourStatus.ACTIVE));

                org.mockito.ArgumentCaptor<Tour> captor = org.mockito.ArgumentCaptor.forClass(Tour.class);
                verify(tours).save(captor.capture());
                assertThat(captor.getValue().getDurationDays()).isEqualTo(2);
        }

        @Test
        void updateWithADifferentDurationIsRejectedAndNothingIsSaved() {
                Tour tour = tour(1, TourStatus.ACTIVE);
                tour.setDurationDays(5);
                when(tours.findById(1)).thenReturn(Optional.of(tour));

                assertThatThrownBy(() -> service.update(1, updateRequestWithDuration(4)))
                                .isInstanceOfSatisfying(BusinessConflictException.class,
                                                ex -> assertThat(ex.getCode()).isEqualTo("TOUR_DURATION_LOCKED"));

                assertThat(tour.getDurationDays()).isEqualTo(5);
                assertThat(tour.getTitle()).isEqualTo("Tour 1");
                verify(tours, never()).save(any());
        }

        @Test
        void updateWithTheSameOrNoDurationKeepsTheCurrentDuration() {
                for (Integer sent : new Integer[] { 5, null }) {
                        Tour tour = tour(1, TourStatus.ACTIVE);
                        tour.setDurationDays(5);

                        when(tours.findById(1)).thenReturn(Optional.of(tour));
                        when(tourDetails.findByTourIdAndDisplayOrder(1, 1))
                                        .thenReturn(Optional.of(detail(1, place(7, true))));
                        when(categories.getById(2)).thenReturn(category(2, true));
                        when(places.findById(7)).thenReturn(Optional.of(place(7, true)));
                        when(tours.save(tour)).thenReturn(tour);

                        service.update(1, updateRequestWithDuration(sent));

                        assertThat(tour.getDurationDays()).isEqualTo(5);
                }
        }

        @Test
        void createDepartureAcceptsExactlyTheTourDurationInVietnamDates() {
                when(tours.findById(1)).thenReturn(Optional.of(tour(1, TourStatus.ACTIVE)));
                when(users.findById(4))
                                .thenReturn(Optional.of(user(4, RoleType.TOUR_GUIDE, true)));
                when(departures.save(any(TourDeparture.class)))
                                .thenAnswer(call -> call.getArgument(0));

                // 2 days: 06/04 07:00 (+07:00) to 07/04 18:00 (+07:00)
                TourDeparture saved = service.createDeparture(1, departureRequest(4,
                                "2027-04-06T07:00:00+07:00", "2027-04-07T18:00:00+07:00"));

                assertThat(saved.getTourId()).isEqualTo(1);
        }

        @Test
        void createDepartureRejectsTooShortTooLongAndUtcShiftedLengths() {
                when(tours.findById(1)).thenReturn(Optional.of(tour(1, TourStatus.ACTIVE)));

                String[][] wrong = {
                                // same Vietnam day: 1 day instead of 2
                                { "2027-04-06T07:00:00+07:00", "2027-04-06T18:00:00+07:00" },
                                // 3 days instead of 2
                                { "2027-04-06T07:00:00+07:00", "2027-04-08T18:00:00+07:00" },
                                // 18:00Z is 01:00 of the next Vietnam day, so this spans 3 dates
                                { "2027-04-06T07:00:00Z", "2027-04-07T18:00:00Z" },
                };
                for (String[] range : wrong) {
                        assertThatThrownBy(() -> service.createDeparture(1, departureRequest(4, range[0], range[1])))
                                        .isInstanceOfSatisfying(BusinessConflictException.class,
                                                        ex -> assertThat(ex.getCode())
                                                                        .isEqualTo("DEPARTURE_DURATION_MISMATCH"));
                }

                verify(departures, never()).save(any());
        }

        @Test
        void updateDepartureRejectsChangingDatesToTheWrongLength() {
                when(tours.findById(1)).thenReturn(Optional.of(tour(1, TourStatus.ACTIVE)));
                TourDeparture existing = departure(5, 1, DepartureStatus.OPEN);
                existing.setStartAt(java.time.Instant.parse("2027-04-06T00:00:00Z"));
                existing.setEndAt(java.time.Instant.parse("2027-04-07T11:00:00Z"));
                when(departures.findById(5)).thenReturn(Optional.of(existing));

                assertThatThrownBy(() -> service.updateDeparture(1, 5, departureRequest(4,
                                "2027-04-06T07:00:00+07:00", "2027-04-09T18:00:00+07:00")))
                                .isInstanceOfSatisfying(BusinessConflictException.class,
                                                ex -> assertThat(ex.getCode())
                                                                .isEqualTo("DEPARTURE_DURATION_MISMATCH"));

                verify(departures, never()).save(any());
        }

        @Test
        void updateDepartureWithUnchangedDatesIsAllowedEvenWhenLegacyLengthDiffers() {
                when(tours.findById(1)).thenReturn(Optional.of(tour(1, TourStatus.ACTIVE)));
                // legacy: 3 Vietnam dates on a 2-day tour
                java.time.Instant start = java.time.Instant.parse("2027-04-06T00:00:00Z");
                java.time.Instant end = java.time.Instant.parse("2027-04-08T11:00:00Z");
                TourDeparture existing = departure(5, 1, DepartureStatus.OPEN);
                existing.setStartAt(start);
                existing.setEndAt(end);
                when(departures.findById(5)).thenReturn(Optional.of(existing));
                when(users.findById(4))
                                .thenReturn(Optional.of(user(4, RoleType.TOUR_GUIDE, true)));
                when(departures.save(any(TourDeparture.class)))
                                .thenAnswer(call -> call.getArgument(0));

                TourDeparture saved = service.updateDeparture(1, 5,
                                new CreateDepartureRequest(4, 20, start, end, DepartureStatus.IN_PROGRESS));

                assertThat(saved.getStatus()).isEqualTo(DepartureStatus.IN_PROGRESS);
        }

        private UpdateTourRequest updateRequestWithDuration(Integer durationDays) {
                return new UpdateTourRequest(
                                "T-1", "Updated", "Description", new BigDecimal("100.00"), durationDays,
                                2, 7, TourStatus.ACTIVE);
        }

        private CreateTourRequest createRequestWithSeason(Integer seasonId) {
                return new CreateTourRequest(
                                "NEW-1", "New tour", "Description", new BigDecimal("100.00"), 2,
                                2, 7, TourStatus.ACTIVE, null, seasonId, null, null);
        }

        private Season season(Integer id, int startMonth, int startDay, int endMonth, int endDay) {
                Season season = new Season();
                season.setId(id);
                season.setName("Season " + id);
                season.setStartMonth(startMonth);
                season.setStartDay(startDay);
                season.setEndMonth(endMonth);
                season.setEndDay(endDay);
                return season;
        }

        private void stubCreate(TourCategory category, Place place) {
                when(tours.existsByTourCode("NEW-1")).thenReturn(false);
                when(categories.getById(category.getId())).thenReturn(category);
                when(places.findById(place.getId())).thenReturn(Optional.of(place));
                when(tours.save(any(Tour.class))).thenAnswer(invocation -> {
                        Tour saved = invocation.getArgument(0);
                        saved.setId(9);
                        return saved;
                });
        }

        private CreateTourRequest createRequest(Integer categoryId, Integer placeId, TourStatus status) {
                return new CreateTourRequest(
                                "NEW-1", "New tour", "Description", new BigDecimal("100.00"), 2,
                                categoryId, placeId, status);
        }

        private UpdateTourRequest updateRequest(Integer categoryId, Integer placeId) {
                return new UpdateTourRequest(
                                "T-1", "Updated", "Description", new BigDecimal("100.00"), 2,
                                categoryId, placeId, TourStatus.ACTIVE);
        }

        private Place place(Integer id, boolean active) {
                Place place = new Place();
                place.setId(id);
                place.setName("Place " + id);
                place.setProvince("Province " + id);
                place.setRegion(PlaceRegion.CENTRAL);
                place.setIsActive(active);
                return place;
        }

        private TourDetail detail(Integer tourId, Place place) {
                TourDetail detail = new TourDetail();
                detail.setTourId(tourId);
                detail.setDisplayOrder(1);
                detail.setPlace(place);
                return detail;
        }

        private TourCategory category(Integer id, boolean active) {
                TourCategory category = category(id);
                category.setIsActive(active);
                return category;
        }

        private Tour tour(Integer id, TourStatus status) {
                Tour tour = new Tour();
                tour.setId(id);
                tour.setTourCode("T-" + id);
                tour.setTitle("Tour " + id);
                tour.setDescription("Description");
                tour.setPrice(new BigDecimal("100.00"));
                tour.setDurationDays(2);
                tour.setStatus(status);
                tour.setCategory(category(2));
                return tour;
        }

        /** 2027-04-06 07:00 to 2027-04-07 07:00 in Vietnam: two calendar days, like tour(...). */
        private CreateDepartureRequest departureRequest(Integer guideId) {
                return departureRequest(guideId, "2027-04-06T07:00:00+07:00", "2027-04-07T07:00:00+07:00");
        }

        private CreateDepartureRequest departureRequest(Integer guideId, String startAt, String endAt) {
                return new CreateDepartureRequest(
                                guideId,
                                12,
                                java.time.OffsetDateTime.parse(startAt).toInstant(),
                                java.time.OffsetDateTime.parse(endAt).toInstant(),
                                DepartureStatus.OPEN);
        }

        private User user(Integer id, RoleType roleType, boolean active) {
                User user = new User();
                user.setId(id);
                user.setFullName("Guide " + id);
                user.setRole(new Role(roleType));
                user.setActive(active);
                return user;
        }

        private TourDeparture departure(Integer id, Integer tourId, DepartureStatus status) {
                TourDeparture departure = new TourDeparture();
                departure.setId(id);
                departure.setTourId(tourId);
                departure.setStatus(status);
                return departure;
        }

        private TourCategory category(Integer id) {
                TourCategory category = new TourCategory();
                category.setId(id);
                category.setName("Category");
                return category;
        }
}