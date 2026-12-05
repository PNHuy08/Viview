package com.tourbooking.application.place;

import com.tourbooking.presentation.place.dto.request.CreatePlaceRequest;
import com.tourbooking.presentation.place.dto.request.UpdatePlaceRequest;
import com.tourbooking.presentation.place.dto.response.PlaceResponse;

import java.util.List;

public interface PlaceService {

    /** Active places only; hidden places are not returned. */
    List<PlaceResponse> listActive();

    /** Active and hidden places, for the manager. */
    List<PlaceResponse> listAllForManager();

    PlaceResponse create(CreatePlaceRequest request);

    PlaceResponse update(Integer id, UpdatePlaceRequest request);

    PlaceResponse toggleStatus(Integer id);

    /** Soft delete: the place is kept and flagged inactive. Already hidden places stay hidden. */
    void delete(Integer id);

    /** Physical delete: only for hidden places that no tour uses. */
    void deletePermanently(Integer id);
}
