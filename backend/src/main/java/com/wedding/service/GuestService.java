package com.wedding.service;

import com.wedding.dto.request.GuestRequest;
import com.wedding.dto.response.GuestResponse;
import com.wedding.dto.response.PublicGuestResponse;

import java.util.List;

public interface GuestService {
    List<GuestResponse> listByWedding(Long weddingId);
    GuestResponse getById(Long id);
    GuestResponse create(Long weddingId, GuestRequest request);
    // Them nhieu khach mot luc tu danh sach ten (moi dong mot khach,
    // co the kem "| so nguoi" o cuoi dong, vd "Anh Tuan | 2").
    List<GuestResponse> createBulk(Long weddingId, List<String> names);
    GuestResponse update(Long id, GuestRequest request);
    void delete(Long id);
    // Tra ten khach tu code tren link rieng (?khach=<code>).
    PublicGuestResponse resolvePublicGuest(String slug, String code);
}
