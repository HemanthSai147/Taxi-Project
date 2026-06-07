package com.taxigo.controller;

import com.taxigo.dto.request.RatingRequest;
import com.taxigo.dto.response.ApiResponse;
import com.taxigo.entity.User;
import com.taxigo.service.impl.RatingServiceImpl;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Ratings", description = "Ride ratings and reviews")
@RestController
@RequestMapping("/ratings")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class RatingController {

    private final RatingServiceImpl ratingService;

    @Operation(summary = "Submit a rating for a completed ride")
    @PostMapping
    public ResponseEntity<ApiResponse<?>> rate(
            @Valid @RequestBody RatingRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ratingService.submitRating(request, user));
    }
}
