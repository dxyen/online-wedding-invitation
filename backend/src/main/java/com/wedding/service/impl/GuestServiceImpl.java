package com.wedding.service.impl;

import com.wedding.dto.request.GuestRequest;
import com.wedding.dto.response.GuestResponse;
import com.wedding.dto.response.PublicGuestResponse;
import com.wedding.entity.Guest;
import com.wedding.entity.Wedding;
import com.wedding.exception.ResourceNotFoundException;
import com.wedding.mapper.GuestMapper;
import com.wedding.repository.GuestRepository;
import com.wedding.repository.WeddingRepository;
import com.wedding.service.GuestService;
import com.wedding.util.GuestCodes;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@Transactional
public class GuestServiceImpl implements GuestService {

    private final GuestRepository guestRepository;
    private final WeddingRepository weddingRepository;
    private final GuestMapper mapper;

    public GuestServiceImpl(GuestRepository guestRepository, WeddingRepository weddingRepository, GuestMapper mapper) {
        this.guestRepository = guestRepository;
        this.weddingRepository = weddingRepository;
        this.mapper = mapper;
    }

    @Override
    @Transactional(readOnly = true)
    public List<GuestResponse> listByWedding(Long weddingId) {
        return guestRepository.findByWeddingIdOrderByFullNameAsc(weddingId).stream().map(mapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public GuestResponse getById(Long id) {
        return mapper.toResponse(findOrThrow(id));
    }

    @Override
    public GuestResponse create(Long weddingId, GuestRequest request) {
        Wedding wedding = weddingRepository.findById(weddingId)
                .orElseThrow(() -> new ResourceNotFoundException("Wedding not found: " + weddingId));
        Guest guest = Guest.builder()
                .wedding(wedding).fullName(request.getFullName()).code(uniqueCode())
                .phone(request.getPhone())
                .email(request.getEmail()).groupName(request.getGroupName())
                .invitedCount(request.getInvitedCount() != null ? request.getInvitedCount() : 1)
                .notes(request.getNotes()).build();
        return mapper.toResponse(guestRepository.save(guest));
    }

    @Override
    public List<GuestResponse> createBulk(Long weddingId, List<String> names) {
        Wedding wedding = weddingRepository.findById(weddingId)
                .orElseThrow(() -> new ResourceNotFoundException("Wedding not found: " + weddingId));
        List<Guest> guests = new ArrayList<>();
        // Code sinh trong cung mot dot chua luu DB nen phai nho rieng
        // de hai khach trong dot khong trung code nhau.
        java.util.Set<String> batchCodes = new java.util.HashSet<>();
        if (names != null) {
            for (String line : names) {
                if (line == null || line.isBlank()) continue;
                // Dinh dang moi dong: "Ten khach" hoac "Ten khach | so nguoi".
                String[] parts = line.split("\\|", 2);
                String name = parts[0].trim();
                if (name.isEmpty()) continue;
                if (name.length() > 150) name = name.substring(0, 150);
                int count = 1;
                if (parts.length > 1) {
                    try {
                        count = Integer.parseInt(parts[1].trim());
                    } catch (NumberFormatException ignored) {
                        count = 1;
                    }
                    count = Math.max(1, Math.min(count, 10));
                }
                guests.add(Guest.builder()
                        .wedding(wedding).fullName(name).code(uniqueCode(batchCodes))
                        .invitedCount(count).build());
            }
        }
        return guestRepository.saveAll(guests).stream().map(mapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PublicGuestResponse resolvePublicGuest(String slug, String code) {
        Guest guest = guestRepository.findByWedding_SlugAndCode(slug, code == null ? "" : code.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("Guest not found"));
        return PublicGuestResponse.builder()
                .fullName(guest.getFullName())
                .invitedCount(guest.getInvitedCount())
                .build();
    }

    // Code ngau nhien chua bi dung (cot code co rang buoc duy nhat).
    private String uniqueCode() {
        return uniqueCode(new java.util.HashSet<>());
    }

    private String uniqueCode(java.util.Set<String> reserved) {
        String code;
        do {
            code = GuestCodes.generate();
        } while (reserved.contains(code) || guestRepository.existsByCode(code));
        reserved.add(code);
        return code;
    }

    @Override
    public GuestResponse update(Long id, GuestRequest request) {
        Guest guest = findOrThrow(id);
        guest.setFullName(request.getFullName());
        guest.setPhone(request.getPhone());
        guest.setEmail(request.getEmail());
        guest.setGroupName(request.getGroupName());
        if (request.getInvitedCount() != null) guest.setInvitedCount(request.getInvitedCount());
        guest.setNotes(request.getNotes());
        return mapper.toResponse(guestRepository.save(guest));
    }

    @Override
    public void delete(Long id) {
        guestRepository.delete(findOrThrow(id));
    }

    private Guest findOrThrow(Long id) {
        return guestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Guest not found: " + id));
    }
}
