package com.kisanbank.banking.controller;

import com.kisanbank.banking.dto.ServiceRequest;
import com.kisanbank.banking.dto.TransactionRequest;
import com.kisanbank.banking.dto.TransferRequest;
import com.kisanbank.banking.model.Transaction;
import com.kisanbank.banking.service.BankService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/bank")
public class BankController {
    @Autowired
    BankService bankService;

    private String getCurrentUserEmail() {
        UserDetails userDetails = (UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userDetails.getUsername();
    }

    @GetMapping("/summary")
    public ResponseEntity<?> getAccountSummary() {
        return ResponseEntity.ok(bankService.getAccountSummary(getCurrentUserEmail()));
    }

    @PostMapping("/deposit")
    public ResponseEntity<?> deposit(@Valid @RequestBody TransactionRequest request) {
        return ResponseEntity
                .ok(bankService.deposit(getCurrentUserEmail(), request.getAmount(), request.getDescription()));
    }

    @PostMapping("/withdraw")
    public ResponseEntity<?> withdraw(@Valid @RequestBody TransactionRequest request) {
        return ResponseEntity
                .ok(bankService.withdraw(getCurrentUserEmail(), request.getAmount(), request.getDescription()));
    }

    @PostMapping("/transfer")
    public ResponseEntity<?> transfer(@Valid @RequestBody TransferRequest request) {
        return ResponseEntity.ok(bankService.transfer(
                getCurrentUserEmail(),
                request.getToAccountNumber(),
                request.getAmount(),
                request.getDescription()));
    }

    @GetMapping("/transactions")
    public ResponseEntity<List<Transaction>> getTransactionHistory() {
        return ResponseEntity.ok(bankService.getTransactionHistory(getCurrentUserEmail()));
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile() {
        return ResponseEntity.ok(bankService.getProfile(getCurrentUserEmail()));
    }

    @GetMapping("/verify/{accountNumber}")
    public ResponseEntity<?> verifyAccount(@PathVariable String accountNumber) {
        return ResponseEntity.ok(bankService.verifyAccount(accountNumber));
    }

    @PostMapping("/bill-pay")
    public ResponseEntity<?> billPay(@Valid @RequestBody ServiceRequest request) {
        return ResponseEntity.ok(bankService.processServiceRequest(getCurrentUserEmail(), "Bill Pay",
                request.getAmount(), request.getDescription(), request.getProvider()));
    }

    @PostMapping("/recharge")
    public ResponseEntity<?> recharge(@Valid @RequestBody ServiceRequest request) {
        return ResponseEntity.ok(bankService.processServiceRequest(getCurrentUserEmail(), "Recharge",
                request.getAmount(), request.getDescription(), request.getProvider()));
    }

    @PostMapping("/insurance")
    public ResponseEntity<?> insurance(@Valid @RequestBody ServiceRequest request) {
        return ResponseEntity.ok(bankService.processServiceRequest(getCurrentUserEmail(), "Insurance",
                request.getAmount(), request.getDescription(), request.getProvider()));
    }

    @PostMapping("/tax")
    public ResponseEntity<?> tax(@Valid @RequestBody ServiceRequest request) {
        return ResponseEntity.ok(bankService.processServiceRequest(getCurrentUserEmail(), "Tax",
                request.getAmount(), request.getDescription(), request.getProvider()));
    }
}
