package com.tourbooking.application.tour;

import com.tourbooking.domain.departure.TourDeparture;
import com.tourbooking.domain.tour.Tour;
import com.tourbooking.domain.tour.TourDetail;
import com.tourbooking.domain.tour.TourImage;
import com.tourbooking.domain.tour.TourStatus;
import com.tourbooking.presentation.tour.dto.request.CreateDepartureRequest;
import com.tourbooking.presentation.tour.dto.request.CreateTourRequest;
import com.tourbooking.presentation.tour.dto.request.UpdateTourRequest;
import com.tourbooking.presentation.tour.dto.response.TourCardResponse;
import com.tourbooking.presentation.tour.dto.response.TourDetailResponse;
import com.tourbooking.presentation.tour.dto.response.TourGuideResponse;
import com.tourbooking.presentation.tour.dto.response.TourManagementResponse;
import com.tourbooking.presentation.tour.dto.response.TourResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.Collection;
import java.util.List;
import java.util.Map;

public interface TourService {

    Page<TourCardResponse> search(
            TourSearchCriteria criteria,
            Pageable pageable);

    Tour getActiveTour(Integer id);

    /** ACTIVE or INACTIVE (paused) tour: viewable by id and bookable; the listing stays ACTIVE only. */
    Tour getCustomerTour(Integer id);

    TourDetailResponse getTourDetail(Integer id);

    List<TourImage> images(Integer tourId);

    List<TourDetail> details(Integer tourId);

    List<TourDeparture> departures(Integer tourId);

    TourDeparture getOpenDeparture(Integer id);

    // Manager/admin tour queries
    Page<TourCardResponse> searchForManager(
            TourSearchCriteria criteria,
            TourStatus status,
            Pageable pageable);

    TourResponse searchTourById(Integer tourId);

    // Tour management
    TourManagementResponse create(CreateTourRequest request);

    TourManagementResponse update(
            Integer id,
            UpdateTourRequest request);

    /** Changes only the status (DRAFT, ACTIVE or INACTIVE); CANCELED is rejected. */
    TourManagementResponse updateStatus(Integer id, TourStatus status);

    /** Soft delete: the tour is kept and its status becomes INACTIVE. */
    void delete(Integer id);

    /** Physical delete: only INACTIVE tours without departures, reviews or other references. */
    void deletePermanently(Integer id);

    /** Active users with the TOUR_GUIDE role, for the departure guide selector. */
    List<TourGuideResponse> listTourGuides();

    // Departure management
    TourDeparture createDeparture(
            Integer tourId,
            CreateDepartureRequest request);

    TourDeparture updateDeparture(
            Integer tourId,
            Integer depId,
            CreateDepartureRequest request);

    void deleteDeparture(
            Integer tourId,
            Integer depId);

    // Image management
    List<TourImage> addImages(
            Integer tourId,
            List<String> imageUrls,
            Integer coverImageIndex);

    TourImage setCoverImage(
            Integer tourId,
            Integer imageId);

    void deleteImage(
            Integer tourId,
            Integer imageId);

    Map<Integer, String> getTitlesByIds(Collection<Integer> ids);

    String getTitleById(Integer id);


}