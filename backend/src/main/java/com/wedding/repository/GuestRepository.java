package com.wedding.repository;

import com.wedding.entity.Guest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface GuestRepository extends JpaRepository<Guest, Long> {
    List<Guest> findByWeddingIdOrderByFullNameAsc(Long weddingId);
    long countByWeddingId(Long weddingId);

    // Tra khach theo slug thiep + code tren link (?khach=<code>).
    Optional<Guest> findByWedding_SlugAndCode(String slug, String code);

    boolean existsByCode(String code);

    // Khach cu chua co code (them truoc khi co tinh nang link rieng).
    List<Guest> findByCodeIsNull();
}
