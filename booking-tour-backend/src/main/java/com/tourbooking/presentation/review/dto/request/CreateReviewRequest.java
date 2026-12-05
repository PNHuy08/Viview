package com.tourbooking.presentation.review.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CreateReviewRequest {

    @NotNull(message = "Vui lòng chọn tour")
    private Integer tourId;

    private Integer bookingId;

    private Integer parentId;

    private String authorName;

    @NotNull(message = "Vui lòng chọn số sao")
    @Min(value = 1, message = "Số sao tối thiểu là 1")
    @Max(value = 5, message = "Số sao tối đa là 5")
    private Integer rating;

    @NotBlank(message = "Vui lòng nhập nội dung đánh giá")
    private String content;

    public CreateReviewRequest(Integer tourId, Integer bookingId, String authorName, Integer rating, String content) {
        this.tourId = tourId;
        this.bookingId = bookingId;
        this.authorName = authorName;
        this.rating = rating;
        this.content = content;
    }
}
