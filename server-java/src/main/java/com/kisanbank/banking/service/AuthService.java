package com.kisanbank.banking.service;

import com.kisanbank.banking.dto.RegisterRequest;
import com.kisanbank.banking.model.Account;
import com.kisanbank.banking.model.Customer;
import com.kisanbank.banking.model.User;
import com.kisanbank.banking.repository.AccountRepository;
import com.kisanbank.banking.repository.CustomerRepository;
import com.kisanbank.banking.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Random;

@Service
@SuppressWarnings("null")
public class AuthService {
    @Autowired
    UserRepository userRepository;

    @Autowired
    AccountRepository accountRepository;

    @Autowired
    PasswordEncoder encoder;

    @Autowired
    CustomerRepository customerRepository;

    @Transactional
    public User registerUser(RegisterRequest registrationData) {
        // 1. Create User
        User user = User.builder()
                .fullName(registrationData.getFullName())
                .email(registrationData.getEmail())
                .phone(registrationData.getPhone())
                .aadhaar(registrationData.getAadhaar())
                .pan(registrationData.getPan())
                .address(registrationData.getAddress())
                .password(encoder.encode(registrationData.getPassword()))
                .build();
        User savedUser = userRepository.save(user);

        // 2. Create Account
        String accountNumber = generateAccountNumber();
        Account account = Account.builder()
                .accountNumber(accountNumber)
                .balance(new BigDecimal("1000.00")) // Initial balance same as Node.js
                .accountType(Account.AccountType.savings)
                .status(Account.AccountStatus.active)
                .user(savedUser)
                .ifsc("KISN0001234")
                .build();
        accountRepository.save(account);

        // 3. Create Customer profile
        java.time.LocalDate dob = null;
        if (registrationData.getDob() != null && !registrationData.getDob().isEmpty()) {
            dob = java.time.LocalDate.parse(registrationData.getDob());
        }

        Customer customer = Customer.builder()
                .name(registrationData.getFullName())
                .age(registrationData.getAge())
                .dob(dob)
                .mobile(registrationData.getPhone())
                .aadhaar(registrationData.getAadhaar())
                .pan(registrationData.getPan())
                .address(registrationData.getAddress())
                .balance(new BigDecimal("500.00"))
                .motherName(registrationData.getMotherName())
                .fatherName(registrationData.getFatherName())
                .occupation(registrationData.getOccupation())
                .accountNumber(account.getAccountNumber())
                .build();
        customerRepository.save(customer);

        return savedUser;
    }

    private String generateAccountNumber() {
        Random random = new Random();
        String accountNumber;
        do {
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < 12; i++) {
                sb.append(random.nextInt(10));
            }
            accountNumber = sb.toString();
        } while (accountRepository.existsByAccountNumber(accountNumber));
        return accountNumber;
    }
}
