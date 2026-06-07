package com.taxigo.controller;

import com.taxigo.dto.request.UpdateProfileRequest;
import com.taxigo.dto.response.ApiResponse;
import com.taxigo.entity.User;
import com.taxigo.repository.FavouriteLocationRepository;
import com.taxigo.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@Tag(name = "Users", description = "User profile management")
@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class UserController {

    private final UserService userService;
    private final FavouriteLocationRepository favouriteRepo;

    @Operation(summary = "Get current user profile")
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<?>> getProfile(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(userService.getProfile(user)));
    }

    @Operation(summary = "Update user profile")
    @PutMapping("/me")
    public ResponseEntity<ApiResponse<?>> updateProfile(
            @Valid @RequestBody UpdateProfileRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(userService.updateProfile(request, user)));
    }

    @Operation(summary = "Upload profile picture")
    @PostMapping("/me/avatar")
    public ResponseEntity<ApiResponse<?>> uploadAvatar(
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(userService.uploadProfileImage(file, user)));
    }

    @Operation(summary = "Get favourite locations")
    @GetMapping("/me/favourites")
    public ResponseEntity<ApiResponse<?>> getFavourites(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(favouriteRepo.findByUserId(user.getId())));
    }
}
