package com.kisanbank.banking.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "fullName", nullable = false)
    private String fullName;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false, unique = true)
    private String phone;

    @Column(nullable = false, unique = true)
    private String aadhaar;

    @Column(nullable = false, unique = true)
    private String pan;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String address;

    @Column(nullable = false)
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "ENUM('customer', 'admin') DEFAULT 'customer'")
    @Builder.Default
    private Role role = Role.customer;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "ENUM('pending', 'active', 'frozen') DEFAULT 'pending'")
    @Builder.Default
    private Status status = Status.pending;

    @CreationTimestamp
    @Column(name = "createdAt")
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updatedAt")
    private LocalDateTime updatedAt;

    public enum Role {
        customer, admin
    }

    public enum Status {
        pending, active, frozen
    }
}
