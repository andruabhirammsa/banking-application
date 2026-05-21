package com.kisanbank.banking.controller;

import com.kisanbank.banking.dto.SupportRequest;
import com.kisanbank.banking.dto.TransactionResponse;
import com.kisanbank.banking.service.EmailService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/support")
public class SupportController {

    private static final Logger logger = LoggerFactory.getLogger(SupportController.class);

    @Autowired
    private EmailService emailService;

    @PostMapping("/contact")
    public ResponseEntity<?> submitSupportRequest(@Valid @RequestBody SupportRequest request) {
        try {
            emailService.sendSupportEmail(
                    request.getEmail(),
                    request.getName(),
                    request.getSubject(),
                    request.getMessage());
            return ResponseEntity.ok(new TransactionResponse(
                    "Your issue has been submitted successfully to support.",
                    BigDecimal.ZERO,
                    null));
        } catch (Exception e) {
            logger.error("Error submitting support request: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(new TransactionResponse(
                    "Error submitting support request: " + e.getMessage(),
                    BigDecimal.ZERO,
                    null));
        }
    }
}
