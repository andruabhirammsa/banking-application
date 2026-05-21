package com.kisanbank.banking.service;

import com.kisanbank.banking.model.Account;
import com.kisanbank.banking.model.Transaction;
import com.kisanbank.banking.model.User;
import com.kisanbank.banking.repository.AccountRepository;
import com.kisanbank.banking.repository.TransactionRepository;
import com.kisanbank.banking.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@SuppressWarnings("null")
public class BankService {
        @Autowired
        AccountRepository accountRepository;

        @Autowired
        TransactionRepository transactionRepository;

        @Autowired
        UserRepository userRepository;

        @Autowired
        com.kisanbank.banking.repository.CustomerRepository customerRepository;

        @Autowired
        EmailService emailService;

        public Account getAccountSummary(String email) {
                User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
                return accountRepository.findByUser(user).orElseThrow(() -> new RuntimeException("Account not found"));
        }

        @Transactional
        public com.kisanbank.banking.dto.TransactionResponse deposit(String email, BigDecimal amount,
                        String description) {
                Account account = getAccountSummary(email);
                account.setBalance(account.getBalance().add(amount));
                accountRepository.save(account);

                Transaction transaction = Transaction.builder()
                                .fromAccount("CASH")
                                .toAccount(account.getAccountNumber())
                                .amount(amount)
                                .type(Transaction.TransactionType.deposit)
                                .description(description != null ? description : "Cash Deposit")
                                .transactionId("TXN" + System.currentTimeMillis())
                                .status(Transaction.TransactionStatus.success)
                                .build();

                transactionRepository.save(transaction);

                emailService.sendTransactionEmail(
                                "Deposit Successful - " + account.getAccountNumber(),
                                "Your deposit of Rs." + amount + " was successful. Current Balance: Rs."
                                                + account.getBalance());

                return com.kisanbank.banking.dto.TransactionResponse.builder()
                                .message("Deposit successful")
                                .balance(account.getBalance())
                                .transactionId(transaction.getTransactionId())
                                .build();
        }

        @Transactional
        public com.kisanbank.banking.dto.TransactionResponse withdraw(String email, BigDecimal amount,
                        String description) {
                Account account = getAccountSummary(email);
                if (account.getBalance().compareTo(amount) < 0) {
                        throw new RuntimeException("Insufficient balance");
                }

                account.setBalance(account.getBalance().subtract(amount));
                accountRepository.save(account);

                Transaction transaction = Transaction.builder()
                                .fromAccount(account.getAccountNumber())
                                .toAccount("CASH")
                                .amount(amount)
                                .type(Transaction.TransactionType.withdraw)
                                .description(description != null ? description : "Cash Withdrawal")
                                .transactionId("TXN" + System.currentTimeMillis())
                                .status(Transaction.TransactionStatus.success)
                                .build();

                transactionRepository.save(transaction);

                emailService.sendTransactionEmail(
                                "Withdrawal Successful - " + account.getAccountNumber(),
                                "Your withdrawal of Rs." + amount + " was successful. Current Balance: Rs."
                                                + account.getBalance());

                return com.kisanbank.banking.dto.TransactionResponse.builder()
                                .message("Withdrawal successful")
                                .balance(account.getBalance())
                                .transactionId(transaction.getTransactionId())
                                .build();
        }

        @Transactional
        public com.kisanbank.banking.dto.TransactionResponse transfer(String fromEmail, String toAccountNumber,
                        BigDecimal amount, String description) {
                Account fromAccount = getAccountSummary(fromEmail);
                Account toAccount = accountRepository.findByAccountNumber(toAccountNumber)
                                .orElseThrow(() -> new RuntimeException("Recipient account not found"));

                if (fromAccount.getBalance().compareTo(amount) < 0) {
                        throw new RuntimeException("Insufficient balance");
                }

                fromAccount.setBalance(fromAccount.getBalance().subtract(amount));
                toAccount.setBalance(toAccount.getBalance().add(amount));

                accountRepository.save(fromAccount);
                accountRepository.save(toAccount);

                Transaction transaction = Transaction.builder()
                                .fromAccount(fromAccount.getAccountNumber())
                                .toAccount(toAccountNumber)
                                .amount(amount)
                                .type(Transaction.TransactionType.transfer)
                                .description(description)
                                .transactionId("TXN" + System.currentTimeMillis())
                                .status(Transaction.TransactionStatus.success)
                                .build();

                transactionRepository.save(transaction);

                emailService.sendTransactionEmail(
                                "Transfer Successful - " + fromAccount.getAccountNumber(),
                                "Your transfer of Rs." + amount + " to account " + toAccountNumber
                                                + " was successful. Current Balance: Rs." + fromAccount.getBalance());

                emailService.sendTransactionEmail(
                                "Incoming Transfer - " + toAccount.getAccountNumber(),
                                "You have received a transfer of Rs." + amount + " from account "
                                                + fromAccount.getAccountNumber() + ". Current Balance: Rs."
                                                + toAccount.getBalance());

                return com.kisanbank.banking.dto.TransactionResponse.builder()
                                .message("Transfer successful")
                                .balance(fromAccount.getBalance())
                                .transactionId(transaction.getTransactionId())
                                .build();
        }

        public List<Transaction> getTransactionHistory(String email) {
                Account account = getAccountSummary(email);
                return transactionRepository.findByFromAccountOrToAccountOrderByCreatedAtDesc(
                                account.getAccountNumber(), account.getAccountNumber());
        }

        public com.kisanbank.banking.dto.ProfileResponse getProfile(String email) {
                User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
                Account account = accountRepository.findByUser(user)
                                .orElseThrow(() -> new RuntimeException("Account not found"));
                com.kisanbank.banking.model.Customer customer = customerRepository
                                .findByAccountNumber(account.getAccountNumber())
                                .orElseThrow(() -> new RuntimeException("Customer not found"));

                return com.kisanbank.banking.dto.ProfileResponse.builder()
                                .customer(com.kisanbank.banking.dto.ProfileResponse.CustomerDetails.builder()
                                                .name(customer.getName())
                                                .age(customer.getAge())
                                                .dob(customer.getDob())
                                                .fatherName(customer.getFatherName())
                                                .motherName(customer.getMotherName())
                                                .occupation(customer.getOccupation())
                                                .build())
                                .user(com.kisanbank.banking.dto.ProfileResponse.UserDetails.builder()
                                                .email(user.getEmail())
                                                .phone(user.getPhone())
                                                .address(user.getAddress())
                                                .aadhaar(user.getAadhaar())
                                                .pan(user.getPan())
                                                .build())
                                .account(com.kisanbank.banking.dto.ProfileResponse.AccountDetails.builder()
                                                .accountNumber(account.getAccountNumber())
                                                .ifsc(account.getIfsc())
                                                .accountType(account.getAccountType().name())
                                                .balance(account.getBalance())
                                                .status(account.getStatus().name())
                                                .build())
                                .build();
        }

        public java.util.Map<String, String> verifyAccount(String accountNumber) {
                accountRepository.findByAccountNumber(accountNumber)
                                .orElseThrow(() -> new RuntimeException("Account not found"));

                com.kisanbank.banking.model.Customer customer = customerRepository.findByAccountNumber(accountNumber)
                                .orElseThrow(() -> new RuntimeException("Customer not found"));

                java.util.Map<String, String> response = new java.util.HashMap<>();
                response.put("name", customer.getName());
                return response;
        }

        @Transactional
        public com.kisanbank.banking.dto.TransactionResponse processServiceRequest(String email, String type,
                        BigDecimal amount, String description, String provider) {
                Account account = getAccountSummary(email);
                if (account.getBalance().compareTo(amount) < 0) {
                        throw new RuntimeException("Insufficient balance for " + type);
                }

                account.setBalance(account.getBalance().subtract(amount));
                accountRepository.save(account);

                Transaction transaction = Transaction.builder()
                                .fromAccount(account.getAccountNumber())
                                .toAccount(provider != null ? provider.toUpperCase() : type.toUpperCase())
                                .amount(amount)
                                .type(Transaction.TransactionType.withdraw)
                                .description(description)
                                .transactionId("TXN" + System.currentTimeMillis())
                                .status(Transaction.TransactionStatus.success)
                                .build();

                transactionRepository.save(transaction);

                emailService.sendTransactionEmail(
                                "Service Request Successful (" + type + ") - " + account.getAccountNumber(),
                                "Your payment of Rs." + amount + " for " + type
                                                + (provider != null ? " (" + provider + ")" : "")
                                                + " was successful. Current Balance: Rs." + account.getBalance());

                return com.kisanbank.banking.dto.TransactionResponse.builder()
                                .message(type + " successful")
                                .balance(account.getBalance())
                                .transactionId(transaction.getTransactionId())
                                .build();
        }
}
