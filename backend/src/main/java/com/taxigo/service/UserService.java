package com.taxigo.service;

import com.taxigo.dto.request.UpdateProfileRequest;
import com.taxigo.dto.response.PageResponse;
import com.taxigo.dto.response.UserResponse;
import com.taxigo.entity.User;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

public interface UserService {
    UserResponse getProfile(User user);
    UserResponse updateProfile(UpdateProfileRequest request, User user);
    UserResponse uploadProfileImage(MultipartFile file, User user);
    PageResponse<UserResponse> getAllUsers(Pageable pageable);
    void toggleUserStatus(Long userId);
}
