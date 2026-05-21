package com.kisanbank.banking.dto;

import lombok.*;
import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TransactionResponse {
    private String message;
    private BigDecimal balance;
    private String transactionId;
}
