package com.wedding.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.time.LocalDateTime;

@Entity
@Table(name = "guests")
@Data
// Loai 'wedding' khoi equals/hashCode/toString: lien ket hai chieu voi
// Wedding, de mac dinh se de quy vo han -> StackOverflowError.
@EqualsAndHashCode(exclude = "wedding")
@ToString(exclude = "wedding")
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Guest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "wedding_id", nullable = false)
    private Wedding wedding;

    @Column(nullable = false, length = 150)
    private String fullName;

    // Ma rieng cua khach de tao link moi nguoi mot link (?khach=<code>):
    // link khong lo ten khach, code map ve ten qua API public.
    @Column(unique = true, length = 20)
    private String code;

    @Column(length = 30)
    private String phone;

    @Column(length = 150)
    private String email;

    @Column(length = 100)
    private String groupName;

    @Builder.Default
    private int invitedCount = 1;

    @Column(columnDefinition = "TEXT")
    private String notes;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = createdAt;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
