package com.kisanbank.banking.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProfileResponse {
    private CustomerDetails customer;
    private UserDetails user;
    private AccountDetails account;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AccountDetails {
        private String accountNumber;
        private String ifsc;
        private String accountType;
        private java.math.BigDecimal balance;
        private String status;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CustomerDetails {
        private String name;
        private Integer age;
        private LocalDate dob;

        @JsonProperty("father_name")
        private String fatherName;

        @JsonProperty("mother_name")
        private String motherName;

        private String occupation;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserDetails {
        private String email;
        private String phone;
        private String address;
        private String aadhaar;
        private String pan;
    }
}
