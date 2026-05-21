package com.kisanbank.banking.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    public void sendSupportEmail(String fromEmail, String name, String subject, String messageContent) {
        SimpleMailMessage message = new SimpleMailMessage();

        // Always send to the main support email address
        message.setTo("msaabhiram@gmail.com");

        // The subject indicates it's a support request and includes the user's specific
        // subject
        message.setSubject("Kisan Bank Support Request: " + subject);

        // The body includes the original sender's details and their message
        String body = String.format("New Support Request Received:\n\n" +
                "From: %s (%s)\n\n" +
                "Message:\n%s",
                name != null && !name.isEmpty() ? name : "User",
                fromEmail,
                messageContent);

        message.setText(body);

        // We set the 'reply-to' to the user's email so replying goes to them
        message.setReplyTo(fromEmail);

        // The 'from' address must be the authenticated user (msaabhiram@gmail.com)
        message.setFrom("msaabhiram@gmail.com");

        mailSender.send(message);
    }

    public void sendTransactionEmail(String subject, String text) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo("msaabhiram@gmail.com");
            message.setSubject(subject);
            message.setText(text);
            message.setFrom("msaabhiram@gmail.com");
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Failed to send transaction email: " + e.getMessage());
        }
    }
}
