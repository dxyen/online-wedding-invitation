package com.wedding.repository;

import com.wedding.entity.Wish;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WishRepository extends JpaRepository<Wish, Long> {
    List<Wish> findByWeddingIdOrderByCreatedAtDesc(Long weddingId);
    List<Wish> findByWeddingIdAndApprovedOrderByCreatedAtDesc(Long weddingId, boolean approved);
    // So luu but DUNG CHUNG cho ca thiep nha gai va nha trai: doc/ghi chung
    // mot pool loi chuc thay vi tach theo tung dam cuoi.
    List<Wish> findByApprovedOrderByCreatedAtDesc(boolean approved);
    List<Wish> findAllByOrderByCreatedAtDesc();
    long countByWeddingId(Long weddingId);
    long countByWeddingIdAndApproved(Long weddingId, boolean approved);
}
