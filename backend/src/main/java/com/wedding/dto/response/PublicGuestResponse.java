package com.wedding.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Thong tin khach tra ve cho trang public khi mo link rieng (?khach=<code>).
 * Chi gom ten + so nguoi duoc moi de hien tren bia va dien san RSVP —
 * khong lo so dien thoai/email/ghi chu cua khach.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PublicGuestResponse {
    private String fullName;
    private int invitedCount;
}
