package com.kisanbank.banking.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "transactions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Transaction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "fromAccount")
    private String fromAccount;

    @Column(name = "toAccount", nullable = false)
    private String toAccount;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal amount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TransactionType type;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private TransactionStatus status = TransactionStatus.success;

    private String description;

    @Column(name = "transactionId", nullable = false, unique = true)
    private String transactionId;

    @CreationTimestamp
    @Column(name = "createdAt")
    private LocalDateTime createdAt;

    public enum TransactionType {
        transfer, deposit, withdraw
    }

    public enum TransactionStatus {
        success, failed, pending
    }
}
