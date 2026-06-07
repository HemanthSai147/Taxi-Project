package com.taxigo.service.impl;

import com.taxigo.entity.Booking;
import com.taxigo.entity.Notification;
import com.taxigo.entity.User;
import com.taxigo.entity.enums.NotificationType;
import com.taxigo.repository.NotificationRepository;
import com.taxigo.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;

    @Async
    @Override
    @Transactional
    public void sendBookingNotification(Booking booking, User user, String title, String message) {
        createNotification(user, title, message, NotificationType.BOOKING, booking.getId());
    }

    @Override
    @Transactional
    public void createNotification(User user, String title, String message,
                                    NotificationType type, Long bookingId) {
        Notification notification = Notification.builder()
                .user(user)
                .title(title)
                .message(message)
                .type(type)
                .bookingId(bookingId)
                .isRead(false)
                .build();
        notificationRepository.save(notification);
        log.debug("Notification created for user {}: {}", user.getId(), title);
    }

    @Override
    @Transactional(readOnly = true)
    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    @Override
    @Transactional
    public void markAllRead(Long userId) {
        notificationRepository.markAllAsRead(userId);
    }
}
