package com.taxigo.service.impl;

import com.taxigo.dto.request.UpdateProfileRequest;
import com.taxigo.dto.response.PageResponse;
import com.taxigo.dto.response.UserResponse;
import com.taxigo.entity.User;
import com.taxigo.entity.enums.Language;
import com.taxigo.exception.BusinessException;
import com.taxigo.exception.ResourceNotFoundException;
import com.taxigo.repository.UserRepository;
import com.taxigo.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public UserResponse getProfile(User user) {
        return mapToResponse(user);
    }

    @Override
    public UserResponse updateProfile(UpdateProfileRequest request, User user) {
        if (request.getPhone() != null && !request.getPhone().equals(user.getPhone())) {
            if (userRepository.existsByPhone(request.getPhone())) {
                throw new BusinessException("Phone number already in use");
            }
            user.setPhone(request.getPhone());
        }
        user.setName(request.getName());
        if (request.getDarkMode() != null) user.setDarkMode(request.getDarkMode());
        if (request.getLanguage() != null) {
            try { user.setLanguage(Language.valueOf(request.getLanguage().toUpperCase())); }
            catch (IllegalArgumentException ignored) {}
        }
        return mapToResponse(userRepository.save(user));
    }

    @Override
    public UserResponse uploadProfileImage(MultipartFile file, User user) {
        if (file.isEmpty()) throw new BusinessException("Please select a file");
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new BusinessException("Only image files are allowed");
        }
        if (file.getSize() > 5 * 1024 * 1024) {
            throw new BusinessException("Image size must be less than 5MB");
        }
        try {
            String ext = getExtension(file.getOriginalFilename());
            String filename = "profile_" + user.getId() + "_" + UUID.randomUUID() + ext;
            Path uploadDir = Paths.get("uploads/profiles");
            Files.createDirectories(uploadDir);
            Files.copy(file.getInputStream(), uploadDir.resolve(filename),
                       StandardCopyOption.REPLACE_EXISTING);
            user.setProfileImage("/uploads/profiles/" + filename);
            userRepository.save(user);
            return mapToResponse(user);
        } catch (IOException e) {
            throw new BusinessException("Failed to upload image: " + e.getMessage());
        }
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<UserResponse> getAllUsers(Pageable pageable) {
        return PageResponse.of(userRepository.findAll(pageable).map(this::mapToResponse));
    }

    @Override
    public void toggleUserStatus(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        user.setIsActive(!user.getIsActive());
        userRepository.save(user);
    }

    private String getExtension(String filename) {
        if (filename == null || !filename.contains(".")) return ".jpg";
        return filename.substring(filename.lastIndexOf('.'));
    }

    public UserResponse mapToResponse(User u) {
        return UserResponse.builder()
            .id(u.getId()).name(u.getName()).email(u.getEmail())
            .phone(u.getPhone()).role(u.getRole()).profileImage(u.getProfileImage())
            .darkMode(u.getDarkMode()).language(u.getLanguage())
            .walletBalance(u.getWalletBalance()).emailVerified(u.getEmailVerified())
            .createdAt(u.getCreatedAt()).build();
    }
}
