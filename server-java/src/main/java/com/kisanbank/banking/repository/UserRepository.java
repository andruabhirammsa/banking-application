package com.kisanbank.banking.repository;

import com.kisanbank.banking.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);

    Boolean existsByEmail(String email);

    Boolean existsByAadhaar(String aadhaar);

    Boolean existsByPan(String pan);

    Boolean existsByPhone(String phone);
}
