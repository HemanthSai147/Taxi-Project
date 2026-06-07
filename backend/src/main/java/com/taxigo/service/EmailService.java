package com.taxigo.service;

import com.taxigo.entity.Booking;

public interface EmailService {
    void sendWelcomeEmail(String to, String name);
    void sendPasswordResetEmail(String to, String name, String token);
    void sendPasswordChangedEmail(String to, String name);
    void sendBookingConfirmationEmail(String to, String name, Booking booking);
    void sendRideCompletedEmail(String to, String name, Booking booking);
}
