package com.kisanbank.banking.repository;

import com.kisanbank.banking.model.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long> {
    Optional<Customer> findByMobile(String mobile);

    Optional<Customer> findByAadhaar(String aadhaar);

    Optional<Customer> findByPan(String pan);

    Optional<Customer> findByAccountNumber(String accountNumber);

    Optional<Customer> findByName(String name);
}
