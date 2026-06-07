package com.taxigo.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class RatingRequest {
    @NotNull
    private Long bookingId;
    @NotNull @Min(1) @Max(5)
    private Integer rating;
    private String comment;
}
