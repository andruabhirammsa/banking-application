package com.kisanbank.banking.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "accounts")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Account {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "accountNumber", nullable = false, unique = true)
    private String accountNumber;

    @Builder.Default
    private String ifsc = "KISN0001234";

    @Builder.Default
    private BigDecimal balance = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(name = "accountType", columnDefinition = "ENUM('savings', 'current') DEFAULT 'savings'")
    @Builder.Default
    private AccountType accountType = AccountType.savings;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "ENUM('active', 'closed', 'frozen') DEFAULT 'active'")
    @Builder.Default
    private AccountStatus status = AccountStatus.active;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "userId", unique = true)
    private User user;

    @CreationTimestamp
    @Column(name = "createdAt")
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updatedAt")
    private LocalDateTime updatedAt;

    public enum AccountType {
        savings, current
    }

    public enum AccountStatus {
        active, closed, frozen
    }
}
