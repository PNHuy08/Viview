package com.tourbooking.application.tour.impl;

import com.tourbooking.application.category.CategoryService;
import com.tourbooking.application.departure.TourDepartureService;
import com.tourbooking.application.booking.DepartureCapacityService;
import com.tourbooking.application.image.ImageService;
import com.tourbooking.application.season.SeasonService;
import com.tourbooking.application.storage.FileStorageService;
import com.tourbooking.application.tour.TourSearchCriteria;
import com.tourbooking.application.tour.TourService;
import com.tourbooking.application.tourdetail.TourDetailService;
import com.tourbooking.domain.category.TourCategory;
import com.tourbooking.domain.departure.DepartureStatus;
import com.tourbooking.domain.departure.TourDeparture;
import com.tourbooking.domain.place.Place;
import com.tourbooking.domain.tour.Tour;
import com.tourbooking.domain.tour.TourDetail;
import com.tourbooking.domain.tour.TourImage;
import com.tourbooking.domain.role.RoleType;
import com.tourbooking.domain.tour.TourStatus;
import com.tourbooking.domain.user.User;
import com.tourbooking.infrastructure.persistence.jpa.JpaBookingRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaPlaceRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaReviewRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaTourDepartureRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaTourDetailRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaTourImageRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaTourRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaUserRepository;
import com.tourbooking.infrastructure.persistence.jpa.TourSpecifications;
import com.tourbooking.presentation.tour.dto.request.CreateDepartureRequest;
import com.tourbooking.presentation.tour.dto.request.CreateTourRequest;
import com.tourbooking.presentation.tour.dto.request.UpdateTourRequest;
import com.tourbooking.presentation.tour.dto.response.TourCardResponse;
import com.tourbooking.presentation.tour.dto.response.TourDetailResponse;
import com.tourbooking.presentation.tour.dto.response.TourGuideResponse;
import com.tourbooking.presentation.tour.dto.response.TourManagementResponse;
import com.tourbooking.presentation.tour.dto.response.TourPlaceResponse;
import com.tourbooking.presentation.tour.dto.response.TourResponse;
import com.tourbooking.shared.exception.BusinessConflictException;
import com.tourbooking.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.time.Instant;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class TourServiceImpl implements TourService {

    private static final int MAIN_PLACE_ORDER = 1;
    private static final ZoneId DEPARTURE_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final JpaTourRepository tours;
    private final JpaTourImageRepository images;
    private final JpaTourDepartureRepository departures;
    private final CategoryService categories;
    private final ImageService imageService;
    private final TourDetailService tourDetailService;
    private final TourDepartureService departureService;
    private final DepartureCapacityService departureCapacityService;
    private final SeasonService seasonService;
    private final FileStorageService fileStorageService;
    private final JpaBookingRepository bookings;
    private final JpaUserRepository users;
    private final JpaPlaceRepository places;
    private final JpaTourDetailRepository tourDetails;
    private final JpaReviewRepository reviews;

    @Override
    @Transactional(readOnly = true)
    public Page<TourCardResponse> search(
            TourSearchCriteria criteria,
            Pageable pageable) {

        Page<Tour> page = tours.findAll(
                TourSpecifications.publiclyAvailable(criteria),
                pageable);

        if (page.isEmpty()) {
            return Page.empty(pageable);
        }

        List<Integer> tourIds = page.getContent()
                .stream()
                .map(Tour::getId)
                .toList();

        Map<Integer, String> representativeImages =
                images.findByTourIdInOrderByIsCoverDescDisplayOrderAscIdAsc(tourIds)
                        .stream()
                        .collect(Collectors.toMap(
                                TourImage::getTourId,
                                TourImage::getImageUrl,
                                (first, ignored) -> first));

        Map<Integer, Integer> departureCounts = new HashMap<>();

        List<Object[]> counts =
                departures.countUpcomingDeparturesByTourIds(
                        tourIds,
                        Instant.now());

        for (Object[] row : counts) {
            if (row.length >= 2
                    && row[0] instanceof Number tourId
                    && row[1] instanceof Number count) {

                departureCounts.put(
                        tourId.intValue(),
                        count.intValue());
            }
        }

        Map<Integer, TourPlaceResponse> mainPlaces = mainPlaces(tourIds);

        return page.map(tour ->
                TourCardResponse.from(
                        tour,
                        representativeImages.get(tour.getId()),
                        departureCounts.getOrDefault(tour.getId(), 0),
                        mainPlaces.get(tour.getId())));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<TourCardResponse> searchForManager(
            TourSearchCriteria criteria,
            TourStatus status,
            Pageable pageable) {

        Page<Tour> page = tours.findAll(
                TourSpecifications.forManager(criteria, status),
                pageable);

        if (page.isEmpty()) {
            return Page.empty(pageable);
        }

        List<Integer> tourIds = page.getContent()
                .stream()
                .map(Tour::getId)
                .toList();

        Map<Integer, String> representativeImages =
                images.findByTourIdInOrderByIsCoverDescDisplayOrderAscIdAsc(tourIds)
                        .stream()
                        .collect(Collectors.toMap(
                                TourImage::getTourId,
                                TourImage::getImageUrl,
                                (first, ignored) -> first));

        Map<Integer, Integer> departureCounts = new HashMap<>();

        List<Object[]> counts =
                departures.countAllDeparturesByTourIds(tourIds);

        for (Object[] row : counts) {
            if (row.length >= 2
                    && row[0] instanceof Number tourId
                    && row[1] instanceof Number count) {

                departureCounts.put(
                        tourId.intValue(),
                        count.intValue());
            }
        }

        Map<Integer, TourPlaceResponse> mainPlaces = mainPlaces(tourIds);

        return page.map(tour ->
                TourCardResponse.from(
                        tour,
                        representativeImages.get(tour.getId()),
                        departureCounts.getOrDefault(tour.getId(), 0),
                        mainPlaces.get(tour.getId())));
    }

    @Override
    @Transactional(readOnly = true)
    public Tour getActiveTour(Integer id) {
        Tour tour = tours.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Không tìm thấy tour"));

        if (tour.getStatus() != TourStatus.ACTIVE) {
            throw new ResourceNotFoundException("Không tìm thấy tour");
        }

        return tour;
    }

    /**
     * Tour a customer may open by id and book: ACTIVE, or INACTIVE (paused) so its existing departures stay
     * viewable and bookable. Paused tours are not in the listing (that is ACTIVE only).
     */
    @Override
    @Transactional(readOnly = true)
    public Tour getCustomerTour(Integer id) {
        Tour tour = tours.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Không tìm thấy tour"));

        if (tour.getStatus() != TourStatus.ACTIVE
                && tour.getStatus() != TourStatus.INACTIVE) {
            throw new ResourceNotFoundException("Không tìm thấy tour");
        }

        return tour;
    }

    @Override
    @Transactional(readOnly = true)
    public TourDetailResponse getTourDetail(Integer id) {
        Tour tour = getCustomerTour(id);

        List<TourImage> tourImages =
                imageService.findByTourId(id);

        List<TourDetail> tourDetails =
                tourDetailService.findByTourIdOrderByDisplayOrderAsc(id);

        List<TourDeparture> tourDepartures =
                departureService
                        .findByTourIdAndStatusOrderByStartAtAsc(
                                id,
                                DepartureStatus.OPEN)
                        .stream()
                        .filter(departure ->
                                departureCapacityService.remainingCapacity(departure) > 0)
                        .toList();

        return TourDetailResponse.from(
                tour,
                tourImages,
                tourDetails,
                tourDepartures);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TourImage> images(Integer id) {
        getCustomerTour(id);
        return imageService.findByTourId(id);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TourDetail> details(Integer id) {
        getCustomerTour(id);
        return tourDetailService.findByTourIdOrderByDisplayOrderAsc(id);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TourDeparture> departures(Integer id) {
        getCustomerTour(id);

        return departureService
                .findByTourIdAndStatusOrderByStartAtAsc(
                        id,
                        DepartureStatus.OPEN)
                .stream()
                .filter(departure ->
                        departureCapacityService.remainingCapacity(departure) > 0)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public TourDeparture getOpenDeparture(Integer id) {
        TourDeparture departure = departures.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Không tìm thấy chuyến khởi hành"));

        if (departure.getStatus() != DepartureStatus.OPEN) {
            throw new BusinessConflictException(
                    "DEPARTURE_NOT_BOOKABLE",
                    "Chuyến khởi hành hiện không nhận đặt chỗ");
        }

        Tour tour = tours.findById(departure.getTourId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Không tìm thấy tour"));

        if (tour.getStatus() != TourStatus.ACTIVE
                && tour.getStatus() != TourStatus.INACTIVE) {
            throw new BusinessConflictException(
                    "DEPARTURE_NOT_BOOKABLE",
                    "Tour hiện không nhận đặt chỗ");
        }

        if (departureCapacityService.remainingCapacity(departure) <= 0) {
            throw new BusinessConflictException(
                    "DEPARTURE_FULL",
                    "Chuyến khởi hành đã hết chỗ");
        }

        return departure;
    }

    @Override
    @Transactional
    public TourManagementResponse create(CreateTourRequest request) {
        String tourCode = request.tourCode().trim();

        if (tours.existsByTourCode(tourCode)) {
            throw new BusinessConflictException(
                    "TOUR_CODE_EXISTS",
                    "Mã tour đã tồn tại");
        }

        requireAssignableStatus(request.status());

        TourCategory category = resolveCategory(request.categoryId(), null);
        Place place = resolvePlace(request.placeId(), null);

        Tour tour = new Tour();
        tour.setTourCode(tourCode);
        tour.setTitle(request.title().trim());
        tour.setDescription(request.description());
        tour.setPrice(request.price());
        tour.setDurationDays(request.durationDays());
        tour.setCategory(category);

        tour.setSeason(
                request.seasonId() != null
                        ? seasonService.getById(request.seasonId())
                        : seasonService.getYearRound());

        tour.setStatus(
                request.status() != null
                        ? request.status()
                        : TourStatus.ACTIVE);

        Tour savedTour = tours.save(tour);

        saveMainPlace(savedTour.getId(), place);

        List<String> imageUrls =
                normalizedImageUrls(request.images());

        if (!imageUrls.isEmpty()) {
            addImages(
                    savedTour.getId(),
                    imageUrls,
                    request.coverImageIndex());
        } else if (request.imageUrl() != null
                && !request.imageUrl().isBlank()) {

            TourImage tourImage = new TourImage();
            tourImage.setTourId(savedTour.getId());
            tourImage.setImageUrl(request.imageUrl().trim());
            tourImage.setCover(true);

            images.save(tourImage);
        }

        return TourManagementResponse.from(savedTour, TourPlaceResponse.from(place));
    }

    @Override
    @Transactional
    public TourManagementResponse update(
            Integer id,
            UpdateTourRequest request) {

        Tour tour = tours.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Không tìm thấy tour"));

        if (request.tourCode() != null
                && tours.existsByTourCodeAndIdNot(
                        request.tourCode().trim(),
                        id)) {

            throw new BusinessConflictException(
                    "TOUR_CODE_EXISTS",
                    "Mã tour đã tồn tại");
        }

        // Duration is fixed when the tour is created; a different value needs a new tour.
        if (request.durationDays() != null
                && !request.durationDays().equals(tour.getDurationDays())) {

            throw new BusinessConflictException(
                    "TOUR_DURATION_LOCKED",
                    "Không thể đổi số ngày của tour, hãy tạo tour mới");
        }

        requireAssignableStatus(request.status());

        Integer currentPlaceId = tourDetails
                .findByTourIdAndDisplayOrder(id, MAIN_PLACE_ORDER)
                .map(TourDetail::getPlace)
                .map(Place::getId)
                .orElse(null);

        TourCategory category = resolveCategory(
                request.categoryId(),
                tour.getCategory().getId());
        Place place = resolvePlace(request.placeId(), currentPlaceId);

        if (request.tourCode() != null) {
            tour.setTourCode(request.tourCode().trim());
        }

        tour.setTitle(request.title().trim());
        tour.setDescription(request.description());
        tour.setPrice(request.price());
        tour.setCategory(category);

        if (request.seasonId() != null) {
            tour.setSeason(
                    seasonService.getById(request.seasonId()));
        }

        if (request.status() != null) {
            tour.setStatus(request.status());
        }

        Tour savedTour = tours.save(tour);

        saveMainPlace(id, place);

        if (request.images() != null) {
            addImages(
                    id,
                    request.images(),
                    request.coverImageIndex());
        } else if (request.imageUrl() != null
                && !request.imageUrl().isBlank()) {

            List<TourImage> existing =
                    images.findByTourId(id);

            if (existing.isEmpty()) {
                TourImage image = new TourImage();
                image.setTourId(id);
                image.setImageUrl(request.imageUrl().trim());
                image.setCover(true);
                images.save(image);
            } else {
                TourImage first = existing.get(0);
                first.setImageUrl(request.imageUrl().trim());
                images.save(first);
            }
        }

        return TourManagementResponse.from(savedTour, TourPlaceResponse.from(place));
    }

    @Override
    @Transactional
    public TourManagementResponse updateStatus(Integer id, TourStatus status) {
        requireAssignableStatus(status);

        if (status == null) {
            throw new IllegalArgumentException("Vui lòng chọn trạng thái");
        }

        Tour tour = tours.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Không tìm thấy tour"));

        switch (status) {
            case ACTIVE -> tour.activate();
            case DRAFT -> tour.markDraft();
            case INACTIVE -> tour.deactivate();
            default -> throw new IllegalArgumentException(
                    "Trạng thái tour không hợp lệ: " + status);
        }

        Tour savedTour = tours.save(tour);

        TourPlaceResponse place = tourDetails
                .findByTourIdAndDisplayOrder(id, MAIN_PLACE_ORDER)
                .map(detail -> TourPlaceResponse.from(detail.getPlace()))
                .orElse(null);

        return TourManagementResponse.from(savedTour, place);
    }

    @Override
    @Transactional
    public void delete(Integer id) {
        Tour tour = tours.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Không tìm thấy tour"));

        // Soft delete: keep the tour, its images and departures.
        tour.deactivate();
        tours.save(tour);
    }

    @Override
    @Transactional
    public void deletePermanently(Integer id) {
        Tour tour = tours.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Không tìm thấy tour"));

        if (tour.getStatus() != TourStatus.INACTIVE) {
            throw new BusinessConflictException(
                    "TOUR_NOT_HIDDEN",
                    "Cần ẩn tour trước khi xóa vĩnh viễn");
        }

        if (departures.existsByTourId(id)) {
            throw new BusinessConflictException(
                    "TOUR_HAS_DEPARTURES",
                    "Không thể xóa vĩnh viễn tour đã có chuyến khởi hành");
        }

        if (reviews.existsByTourId(id)) {
            throw new BusinessConflictException(
                    "TOUR_HAS_REVIEWS",
                    "Không thể xóa vĩnh viễn tour đã có đánh giá");
        }

        List<String> imageUrls = images.findByTourId(id)
                .stream()
                .map(TourImage::getImageUrl)
                .filter(url -> url != null && !url.isBlank())
                .toList();

        try {
            images.deleteByTourId(id);
            tourDetails.deleteByTourId(id);
            tours.delete(tour);
            tours.flush();
        } catch (DataIntegrityViolationException ex) {
            // a row added after the checks above (or another reference) still points at the tour
            throw new BusinessConflictException(
                    "TOUR_IN_USE",
                    "Không thể xóa vĩnh viễn tour đang được dữ liệu khác sử dụng");
        }

        deleteStoredFilesAfterCommit(imageUrls);
    }

    /** CANCELED is not a manager-assignable status; departures have their own cancel. */
    private static void requireAssignableStatus(TourStatus status) {
        if (status == TourStatus.CANCELED) {
            throw new IllegalArgumentException(
                    "Không thể chuyển tour sang trạng thái Đã hủy");
        }
    }

    /** A hidden category can be kept on a tour but not newly assigned. */
    private TourCategory resolveCategory(Integer categoryId, Integer currentCategoryId) {
        TourCategory category = categories.getById(categoryId);

        if (Boolean.FALSE.equals(category.getIsActive())
                && !categoryId.equals(currentCategoryId)) {
            throw new BusinessConflictException(
                    "CATEGORY_HIDDEN",
                    "Không thể gán danh mục đang ẩn cho tour");
        }

        return category;
    }

    /** A hidden place can be kept on a tour but not newly assigned. */
    private Place resolvePlace(Integer placeId, Integer currentPlaceId) {
        Place place = places.findById(placeId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Không tìm thấy địa điểm: " + placeId));

        if (Boolean.FALSE.equals(place.getIsActive())
                && !placeId.equals(currentPlaceId)) {
            throw new BusinessConflictException(
                    "PLACE_HIDDEN",
                    "Không thể gán địa điểm đang ẩn cho tour");
        }

        return place;
    }

    /** Creates or updates the tour's main place row; other itinerary rows are left alone. */
    private void saveMainPlace(Integer tourId, Place place) {
        TourDetail detail = tourDetails
                .findByTourIdAndDisplayOrder(tourId, MAIN_PLACE_ORDER)
                .orElseGet(() -> {
                    TourDetail created = new TourDetail();
                    created.setTourId(tourId);
                    created.setDisplayOrder(MAIN_PLACE_ORDER);
                    return created;
                });

        if (detail.getPlace() == null
                || !detail.getPlace().getId().equals(place.getId())) {
            detail.setPlace(place);
        }

        tourDetails.save(detail);
    }

    private Map<Integer, TourPlaceResponse> mainPlaces(List<Integer> tourIds) {
        Map<Integer, TourPlaceResponse> result = new HashMap<>();

        for (TourDetail detail : tourDetails
                .findByTourIdInAndDisplayOrder(tourIds, MAIN_PLACE_ORDER)) {
            result.put(detail.getTourId(), TourPlaceResponse.from(detail.getPlace()));
        }

        return result;
    }

    /** Stored files go only after the DB delete committed, so a rollback never orphans rows. */
    private void deleteStoredFilesAfterCommit(List<String> imageUrls) {
        if (imageUrls.isEmpty()) {
            return;
        }

        Runnable cleanup = () -> imageUrls.forEach(url -> {
            try {
                fileStorageService.deleteByUrl(url);
            } catch (Exception ex) {
                log.warn("Could not delete stored tour image {}", url, ex);
            }
        });

        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(
                    new TransactionSynchronization() {
                        @Override
                        public void afterCommit() {
                            cleanup.run();
                        }
                    });
        } else {
            cleanup.run();
        }
    }

    @Override
    @Transactional(readOnly = true)
    public TourResponse searchTourById(Integer tourId) {
        Tour tour = tours.getTourById(tourId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Không tìm thấy tour: " + tourId));

        return TourResponse.from(tour);
    }

    @Override
    @Transactional
    public TourDeparture createDeparture(
            Integer tourId,
            CreateDepartureRequest request) {

        Tour tour = tours.findById(tourId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Không tìm thấy tour: " + tourId));

        // Only ACTIVE tours get new departures; existing departures of a paused tour are kept.
        if (tour.getStatus() != TourStatus.ACTIVE) {
            throw new BusinessConflictException(
                    "TOUR_NOT_ACTIVE",
                    "Chỉ được tạo chuyến khởi hành cho tour Đang mở bán");
        }

        if (request.endAt() != null
                && request.startAt() != null
                && !request.endAt().isAfter(request.startAt())) {

            throw new BusinessConflictException(
                    "INVALID_DEPARTURE_TIME",
                    "Thời gian kết thúc phải sau thời gian bắt đầu");
        }

        requireDurationMatches(tour, request.startAt(), request.endAt());

        if (request.tourGuideId() == null) {
            throw new BusinessConflictException(
                    "TOUR_GUIDE_REQUIRED",
                    "Vui lòng chọn hướng dẫn viên");
        }

        requireActiveTourGuide(request.tourGuideId());

        TourDeparture departure = new TourDeparture();
        departure.setTourId(tourId);
        departure.setTourGuideId(request.tourGuideId());
        departure.setCapacity(request.capacity());
        departure.setStartAt(request.startAt());
        departure.setEndAt(request.endAt());
        departure.setStatus(
                request.status() != null
                        ? request.status()
                        : DepartureStatus.OPEN);

        return departures.save(departure);
    }

    @Override
    @Transactional
    public TourDeparture updateDeparture(
            Integer tourId,
            Integer depId,
            CreateDepartureRequest request) {

        Tour tour = tours.findById(tourId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Không tìm thấy tour: " + tourId));

        TourDeparture departure =
                departures.findById(depId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Không tìm thấy chuyến khởi hành: " + depId));

        if (!tourId.equals(departure.getTourId())) {
            throw new ResourceNotFoundException(
                    "Tour không có chuyến khởi hành này");
        }

        if (request.endAt() != null
                && request.startAt() != null
                && !request.endAt().isAfter(request.startAt())) {

            throw new BusinessConflictException(
                    "INVALID_DEPARTURE_TIME",
                    "Thời gian kết thúc phải sau thời gian bắt đầu");
        }

        // Only when the dates change, so status / guide / capacity edits of older departures still work.
        if (!Objects.equals(request.startAt(), departure.getStartAt())
                || !Objects.equals(request.endAt(), departure.getEndAt())) {
            requireDurationMatches(tour, request.startAt(), request.endAt());
        }

        if (request.tourGuideId() == null) {
            throw new BusinessConflictException(
                    "TOUR_GUIDE_REQUIRED",
                    "Vui lòng chọn hướng dẫn viên");
        }

        requireActiveTourGuide(request.tourGuideId());

        departure.setTourGuideId(request.tourGuideId());
        departure.setCapacity(request.capacity());
        departure.setStartAt(request.startAt());
        departure.setEndAt(request.endAt());

        if (request.status() != null) {
            departure.setStatus(request.status());
        }

        return departures.save(departure);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TourGuideResponse> listTourGuides() {
        return users.findByRole_NameAndActiveTrueOrderByFullNameAsc(RoleType.TOUR_GUIDE)
                .stream()
                .map(TourGuideResponse::from)
                .toList();
    }

    /** A departure lasts durationDays calendar days (Vietnam dates): end date = start date + (durationDays - 1). */
    private void requireDurationMatches(Tour tour, Instant startAt, Instant endAt) {
        if (startAt == null || endAt == null) {
            return;
        }
        long days = ChronoUnit.DAYS.between(
                startAt.atZone(DEPARTURE_ZONE).toLocalDate(),
                endAt.atZone(DEPARTURE_ZONE).toLocalDate());
        if (days != tour.getDurationDays() - 1L) {
            throw new BusinessConflictException(
                    "DEPARTURE_DURATION_MISMATCH",
                    "Chuyến khởi hành phải kéo dài đúng " + tour.getDurationDays()
                            + " ngày theo số ngày của tour");
        }
    }

    private void requireActiveTourGuide(Integer guideId) {
        User guide = users.findById(guideId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Không tìm thấy hướng dẫn viên: " + guideId));

        if (!guide.isActive()
                || guide.getRole() == null
                || guide.getRole().getName() != RoleType.TOUR_GUIDE) {

            throw new BusinessConflictException(
                    "INVALID_TOUR_GUIDE",
                    "Người dùng được chọn không phải hướng dẫn viên đang hoạt động");
        }
    }

    @Override
    @Transactional
    public void deleteDeparture(
            Integer tourId,
            Integer depId) {

        TourDeparture departure =
                departures.findById(depId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Không tìm thấy chuyến khởi hành: " + depId));

        if (!tourId.equals(departure.getTourId())) {
            throw new ResourceNotFoundException(
                    "Tour không có chuyến khởi hành này");
        }

        if (bookings.existsByDepartureId(depId)) {
            throw new BusinessConflictException(
                    "DEPARTURE_HAS_BOOKINGS",
                    "Không thể xóa chuyến khởi hành đã có booking");
        }

        // Soft delete: keep the row, mark it cancelled so it drops out of every list.
        departure.setStatus(DepartureStatus.CANCELLED);
        departures.save(departure);
    }

    @Override
    @Transactional
    public List<TourImage> addImages(
            Integer tourId,
            List<String> imageUrls,
            Integer coverImageIndex) {

        if (!tours.existsById(tourId)) {
            throw new ResourceNotFoundException(
                    "Không tìm thấy tour: " + tourId);
        }

        List<TourImage> existing =
                images.findByTourId(tourId);

        List<String> cleanImageUrls =
                normalizedImageUrls(imageUrls);

        if (!existing.isEmpty()) {
            Set<String> kept =
                    new HashSet<>(cleanImageUrls);

            for (TourImage oldImage : existing) {
                if (oldImage.getImageUrl() != null
                        && !kept.contains(oldImage.getImageUrl())) {

                    try {
                        fileStorageService.deleteByUrl(
                                oldImage.getImageUrl());
                    } catch (Exception ignored) {
                        // Storage cleanup failure does not abort DB update.
                    }
                }
            }

            images.deleteAll(existing);
            images.flush();
        }

        if (cleanImageUrls.isEmpty()) {
            return Collections.emptyList();
        }

        int coverIndex =
                coverImageIndex != null
                        && coverImageIndex >= 0
                        && coverImageIndex < cleanImageUrls.size()
                        ? coverImageIndex
                        : 0;

        List<TourImage> toSave =
                new ArrayList<>();

        for (int i = 0; i < cleanImageUrls.size(); i++) {
            TourImage image =
                    new TourImage(
                            tourId,
                            cleanImageUrls.get(i),
                            i == coverIndex,
                            i);

            toSave.add(image);
        }

        images.saveAll(toSave);

        return images
                .findByTourIdOrderByIsCoverDescDisplayOrderAscIdAsc(
                        tourId);
    }

    private List<String> normalizedImageUrls(
            List<String> imageUrls) {

        if (imageUrls == null) {
            return Collections.emptyList();
        }

        return imageUrls.stream()
                .filter(url ->
                        url != null && !url.isBlank())
                .map(String::trim)
                .distinct()
                .toList();
    }

    @Override
    @Transactional
    public TourImage setCoverImage(
            Integer tourId,
            Integer imageId) {

        if (!tours.existsById(tourId)) {
            throw new ResourceNotFoundException(
                    "Không tìm thấy tour: " + tourId);
        }

        List<TourImage> tourImages =
                images.findByTourId(tourId);

        TourImage target = null;

        for (TourImage image : tourImages) {
            if (image.getId().equals(imageId)) {
                image.setCover(true);
                target = image;
            } else {
                image.setCover(false);
            }
        }

        if (target == null) {
            throw new ResourceNotFoundException(
                    "Không tìm thấy ảnh của tour: " + imageId);
        }

        images.saveAll(tourImages);

        return target;
    }

    @Override
    @Transactional
    public void deleteImage(
            Integer tourId,
            Integer imageId) {

        TourImage image =
                images.findByIdAndTourId(
                                imageId,
                                tourId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Không tìm thấy ảnh của tour: "
                                                + imageId));

        boolean wasCover = image.isCover();
        String imageUrl = image.getImageUrl();

        images.delete(image);

        if (imageUrl != null) {
            try {
                fileStorageService.deleteByUrl(imageUrl);
            } catch (Exception ignored) {
                // Storage cleanup failure does not abort DB deletion.
            }
        }

        if (wasCover) {
            List<TourImage> remaining =
                    images.findByTourId(tourId);

            if (!remaining.isEmpty()) {
                remaining.get(0).setCover(true);
                images.save(remaining.get(0));
            }
        }
    }

    // TourServiceImpl
    @Override
    @Transactional(readOnly = true)
    public Map<Integer, String> getTitlesByIds(Collection<Integer> ids) {
        if (ids == null || ids.isEmpty()) {
            return Map.of();
        }
        return this.tours.findAllById(ids).stream()
                .collect(Collectors.toMap(Tour::getId, Tour::getTitle));
    }


    @Override
    @Transactional(readOnly = true)
    public String getTitleById(Integer id) {
        return tours.findById(id)
                .map(Tour::getTitle)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tour"));
    }
}