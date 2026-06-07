package com.taxigo.service.impl;

import com.taxigo.entity.Booking;
import com.taxigo.service.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.email.from}") private String from;
    @Value("${app.email.from-name}") private String fromName;

    @Async
    @Override
    public void sendWelcomeEmail(String to, String name) {
        String subject = "Welcome to TaxiGo! 🚕";
        String html = """
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
              <div style="background:linear-gradient(135deg,#FF6B00,#FF8C00);padding:30px;text-align:center;border-radius:8px 8px 0 0">
                <h1 style="color:white;margin:0">🚕 TaxiGo</h1>
                <p style="color:#ffe0b2;margin:5px 0">India's Smartest Cab Booking</p>
              </div>
              <div style="padding:30px;background:#fff;border:1px solid #eee">
                <h2 style="color:#333">Welcome, %s! 👋</h2>
                <p>Your TaxiGo account is ready. Book your first ride and enjoy <strong>₹50 off</strong> with code <code style="background:#f5f5f5;padding:2px 6px;border-radius:4px">WELCOME50</code>.</p>
                <a href="http://localhost:5173" style="display:inline-block;background:#FF6B00;color:white;padding:12px 28px;border-radius:6px;text-decoration:none;margin-top:10px">Book a Ride</a>
              </div>
              <p style="text-align:center;color:#999;font-size:12px;padding:15px">© 2024 TaxiGo · India</p>
            </div>
            """.formatted(name);
        sendHtmlEmail(to, subject, html);
    }

    @Async
    @Override
    public void sendPasswordResetEmail(String to, String name, String token) {
        String subject = "Reset Your TaxiGo Password";
        String resetUrl = "http://localhost:5173/reset-password?token=" + token;
        String html = """
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
              <div style="background:#FF6B00;padding:20px;text-align:center;border-radius:8px 8px 0 0">
                <h2 style="color:white;margin:0">🔐 Password Reset</h2>
              </div>
              <div style="padding:30px;background:#fff;border:1px solid #eee">
                <p>Hi %s,</p>
                <p>Click the button below to reset your password. This link expires in <strong>1 hour</strong>.</p>
                <a href="%s" style="display:inline-block;background:#FF6B00;color:white;padding:12px 28px;border-radius:6px;text-decoration:none">Reset Password</a>
                <p style="margin-top:20px;color:#666;font-size:13px">If you didn't request this, please ignore this email.</p>
              </div>
            </div>
            """.formatted(name, resetUrl);
        sendHtmlEmail(to, subject, html);
    }

    @Async
    @Override
    public void sendPasswordChangedEmail(String to, String name) {
        String subject = "Password Changed Successfully";
        String html = "<div style='font-family:Arial,sans-serif;padding:20px'><h3>Hi " + name +
            ",</h3><p>Your TaxiGo password was changed successfully. If this wasn't you, contact us immediately.</p></div>";
        sendHtmlEmail(to, subject, html);
    }

    @Async
    @Override
    public void sendBookingConfirmationEmail(String to, String name, Booking booking) {
        String subject = "Booking Confirmed – " + booking.getBookingRef();
        String html = """
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
              <div style="background:#FF6B00;padding:20px;text-align:center;border-radius:8px 8px 0 0">
                <h2 style="color:white;margin:0">🚕 Booking Confirmed!</h2>
              </div>
              <div style="padding:30px;background:#fff;border:1px solid #eee">
                <p>Hi %s,</p>
                <table style="width:100%%;border-collapse:collapse">
                  <tr><td style="padding:8px;color:#666">Booking ID</td><td style="padding:8px;font-weight:bold">%s</td></tr>
                  <tr style="background:#f9f9f9"><td style="padding:8px;color:#666">Pickup</td><td style="padding:8px">%s</td></tr>
                  <tr><td style="padding:8px;color:#666">Drop</td><td style="padding:8px">%s</td></tr>
                  <tr style="background:#f9f9f9"><td style="padding:8px;color:#666">Category</td><td style="padding:8px">%s</td></tr>
                  <tr><td style="padding:8px;color:#666">Estimated Fare</td><td style="padding:8px;color:#FF6B00;font-weight:bold">₹%s</td></tr>
                  <tr style="background:#f9f9f9"><td style="padding:8px;color:#666">OTP</td><td style="padding:8px;font-size:22px;font-weight:bold;color:#FF6B00">%s</td></tr>
                </table>
                <p style="margin-top:15px;font-size:13px;color:#666">Share your OTP only with your driver when they arrive.</p>
              </div>
            </div>
            """.formatted(name, booking.getBookingRef(), booking.getPickupAddress(),
                          booking.getDropAddress(), booking.getVehicleCategory(),
                          booking.getEstimatedFare(), booking.getOtp());
        sendHtmlEmail(to, subject, html);
    }

    @Async
    @Override
    public void sendRideCompletedEmail(String to, String name, Booking booking) {
        String subject = "Ride Completed – ₹" + booking.getActualFare();
        String html = "<div style='font-family:Arial,sans-serif;padding:20px'><h3>Thanks for riding with TaxiGo!</h3>" +
            "<p>Fare: <strong>₹" + booking.getActualFare() + "</strong></p>" +
            "<p>Please rate your experience in the app.</p></div>";
        sendHtmlEmail(to, subject, html);
    }

    private void sendHtmlEmail(String to, String subject, String html) {
        try {
            var message = mailSender.createMimeMessage();
            var helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(from, fromName);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(html, true);
            mailSender.send(message);
            log.info("Email sent to: {}", to);
        } catch (Exception e) {
            log.error("Failed to send email to {}: {}", to, e.getMessage());
        }
    }
}
