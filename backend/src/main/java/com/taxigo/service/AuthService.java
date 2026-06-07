package com.taxigo.service;

import com.taxigo.dto.request.LoginRequest;
import com.taxigo.dto.request.RegisterRequest;
import com.taxigo.dto.response.AuthResponse;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    void forgotPassword(String email);
    void resetPassword(String token, String newPassword);
    AuthResponse refreshToken(String refreshToken);
}
