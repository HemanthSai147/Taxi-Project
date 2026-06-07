package com.taxigo.service;

import com.taxigo.entity.Booking;
import com.taxigo.entity.User;
import com.taxigo.entity.enums.NotificationType;

public interface NotificationService {
    void sendBookingNotification(Booking booking, User user, String title, String message);
    void createNotification(User user, String title, String message, NotificationType type, Long bookingId);
    long getUnreadCount(Long userId);
    void markAllRead(Long userId);
}
