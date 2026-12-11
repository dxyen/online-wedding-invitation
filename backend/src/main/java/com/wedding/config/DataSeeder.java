package com.wedding.config;

import com.wedding.entity.*;
import com.wedding.repository.*;
import com.wedding.util.GuestCodes;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/**
 * Seeds the DB only when it is empty.
 * Admin accounts (only 2): yendx (Xuan Yen) and trucvtt (Thanh Truc),
 * both with password 08102002 — hashed here at runtime with BCrypt
 * PasswordEncoder; only the hash is stored in the DB. Login uses the
 * account name (no @email needed). Any other admin account
 * (e.g. the old admin@wedding.local) is removed on startup so that
 * only these two accounts remain.
 * Seed wedding: Thanh Truc &amp; Xuan Yen, slug thanh-truc-xuan-yen-2712
 * (nha gai, 27/12) va thanh-truc-xuan-yen-0101 (nha trai, 01/01),
 * 27/12/2026, Le Vu Quy 08:00 va Tiec Cuoi 09:00 (don khach 08:00),
 * tai tu gia — Thach Hung, An Giang (ban do: https://maps.app.goo.gl/DGPB7o7WHyMbqfGv9).
 * Tai khoan hop qua la SO THAT (TPBank, VietQR).
 * All seed values are editable later via the Admin API.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final WeddingRepository weddingRepository;
    private final WishRepository wishRepository;
    private final GuestRepository guestRepository;
    private final PasswordEncoder passwordEncoder;

    // Link Google Maps cua tung ben (dia chi nha gai / nha trai).
    private static final String BRIDE_MAP_URL = "https://maps.app.goo.gl/DGPB7o7WHyMbqfGv9?g_st=ifm";
    private static final String GROOM_MAP_URL = "https://maps.app.goo.gl/cMCaBVEWuq1ozpsA8?g_st=ifm";

    // Slug (duong link) cua tung thiep: nha gai -2712 (27/12), nha trai
    // -0101 (01/01) — Yen chot 11/12. Slug cu chi dung de doi ten cho DB
    // da seed tu truoc.
    private static final String BRIDE_SLUG = "thanh-truc-xuan-yen-2712";
    private static final String GROOM_SLUG = "thanh-truc-xuan-yen-0101";
    private static final String OLD_BRIDE_SLUG = "thanh-truc-xuan-yen";
    private static final String OLD_GROOM_SLUG = "thanh-truc-xuan-yen-nha-trai";

    public DataSeeder(UserRepository userRepository, WeddingRepository weddingRepository,
                      WishRepository wishRepository, GuestRepository guestRepository,
                      PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.weddingRepository = weddingRepository;
        this.wishRepository = wishRepository;
        this.guestRepository = guestRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        // Chi co 2 tai khoan admin duy nhat: yendx (Xuan Yen) va trucvtt (Thanh Truc),
        // cung mat khau 08102002. Tao neu chua co; xoa cac tai khoan khac
        // (vd admin@wedding.local cu) de chi con 2 tai khoan nay.
        ensureAdmin("yendx", "Xuân Yên");
        ensureAdmin("trucvtt", "Thanh Trúc");
        userRepository.findAll().stream()
                .filter(u -> !"yendx".equals(u.getEmail()) && !"trucvtt".equals(u.getEmail()))
                .forEach(userRepository::delete);

        // Doi slug cu -> slug moi cho DB da seed tu truoc (nha gai -2712,
        // nha trai -0101). Chay TRUOC cac buoc seed/sua ben duoi de khong
        // seed trung thiep nha trai va cac lookup dung slug moi.
        renameSlug(OLD_BRIDE_SLUG, BRIDE_SLUG);
        renameSlug(OLD_GROOM_SLUG, GROOM_SLUG);

        // Khach them tu truoc chua co code (link rieng ?khach=<code>) thi
        // cap code ngay khi khoi dong de admin lay link gui khach duoc.
        guestRepository.findByCodeIsNull().forEach(g -> {
            String code;
            do {
                code = GuestCodes.generate();
            } while (guestRepository.existsByCode(code));
            g.setCode(code);
            guestRepository.save(g);
        });

        if (weddingRepository.count() == 0) {
            Wedding wedding = Wedding.builder()
                    .slug(BRIDE_SLUG)
                    .title("Thanh Trúc & Xuân Yên")
                    .weddingDate(LocalDate.of(2026, 12, 27))
                    .ceremonyTime(LocalTime.of(8, 0))
                    .receptionTime(LocalTime.of(9, 0))
                    .venueName("Tư gia")
                    .venueAddress("Thạnh Hưng, An Giang")
                    .mapUrl(BRIDE_MAP_URL)
                    .template("thiep-cuoi-hien-dai")
                    .greetingMessage("Trân trọng kính mời quý khách đến dự lễ cưới của chúng tôi.")
                    .build();

            Couple couple = Couple.builder()
                    .wedding(wedding)
                    .brideName("Thanh Trúc")
                    .groomName("Xuân Yên")
                    .monogram("T ♥ Y")
                    .displayName("Thanh Trúc & Xuân Yên")
                    .build();
            wedding.setCouple(couple);

            // Lễ Vu Quy 08:00 và Tiệc Cưới 09:00 — hai thẻ riêng tại tư gia.
            wedding.getEvents().add(WeddingEvent.builder()
                    .wedding(wedding).title("Lễ Vu Quy").eventType("CEREMONY")
                    .eventDate(LocalDate.of(2026, 12, 27)).startTime(LocalTime.of(8, 0))
                    .endTime(LocalTime.of(8, 30))
                    .location("Tư gia").address("Thạnh Hưng, An Giang")
                    .description("Lễ vu quy được tổ chức tại tư gia — nghi lễ truyền thống cùng hai họ.").sortOrder(1).build());
            wedding.getEvents().add(WeddingEvent.builder()
                    .wedding(wedding).title("Tiệc Cưới").eventType("RECEPTION")
                    .eventDate(LocalDate.of(2026, 12, 27)).startTime(LocalTime.of(9, 0))
                    .endTime(LocalTime.of(11, 30))
                    .location("Tư gia").address("Thạnh Hưng, An Giang")
                    .description("Tiệc mừng chung vui cùng gia đình và quan khách.").sortOrder(2).build());

            wedding.getTimelineItems().add(TimelineItem.builder()
                    .wedding(wedding).title("Lần đầu gặp nhau")
                    .description("Câu chuyện của Thanh Trúc & Xuân Yên bắt đầu từ đây.")
                    .sortOrder(1).build());
            wedding.getTimelineItems().add(TimelineItem.builder()
                    .wedding(wedding).title("Lời cầu hôn")
                    .description("Và rồi một ngày, Xuân Yên đã ngỏ lời.")
                    .sortOrder(2).build());
            wedding.getTimelineItems().add(TimelineItem.builder()
                    .wedding(wedding).title("Ngày cưới 27/12/2026")
                    .description("Chúng tôi chính thức về chung một nhà.")
                    .eventDate(LocalDate.of(2026, 12, 27)).sortOrder(3).build());

            wedding.getAlbumPhotos().add(AlbumPhoto.builder()
                    .wedding(wedding).imageUrl("https://www.aylesburyvale.biz/wp-content/uploads/2021/05/couple-wed.png").caption("Thanh Trúc & Xuân Yên").sortOrder(1).build());
            wedding.getAlbumPhotos().add(AlbumPhoto.builder()
                    .wedding(wedding).imageUrl("https://cdn.prod.website-files.com/664d394ae6b5833c6ed82777/69717dbe6e831ed276d4c20b_thumb.jpg").caption("Khoảnh khắc yêu thương").sortOrder(2).build());

            // Tài khoản hộp quà THẬT (TPBank, VietQR) — qrPayload là chuỗi
            // payload VietQR giải mã từ mã QR thật; frontend vẽ mã QR từ chuỗi này.
            wedding.getGiftAccounts().add(GiftAccount.builder()
                    .wedding(wedding).accountHolder("VO THI THANH TRUC").bankName("TPBank")
                    .accountNumber("0000 0846 416").side("BRIDE")
                    .qrPayload("0002010102111531397007040052044600000000084641638550010A000000727012500069704230111000008464160208QRIBFTTA5204513753037045802VN5917VO THI THANH TRUC6006Ha Noi8707CLASSIC63040E47")
                    .sortOrder(1).build());
            wedding.getGiftAccounts().add(GiftAccount.builder()
                    .wedding(wedding).accountHolder("DO XUAN YEN").bankName("TPBank")
                    .accountNumber("3719 1472 484").side("GROOM")
                    .qrPayload("0002010102111531397007040052044600003719147248438530010A000000727012300069704230109doxuanyen0208QRIBFTTA5204513753037045802VN5911DO XUAN YEN6006Ha Noi8707CLASSIC63045EFF")
                    .sortOrder(2).build());

            weddingRepository.save(wedding);
        }

        // Thiep nha trai (groom's side): cung cap doi, cung mau — chi khac
        // ngay/gio va ten le. Lech 1/1/2027 (Thu Sau): Le Tan Hon 08:00–08:30,
        // Tiec Cuoi 10:00–12:30. Chay rieng khi slug chua co nen cung seed duoc
        // cho DB da co thiep nha gai tu truoc.
        if (weddingRepository.findBySlug(GROOM_SLUG).isEmpty()) {
            Wedding groomWedding = Wedding.builder()
                    .slug(GROOM_SLUG)
                    .title("Thanh Trúc & Xuân Yên")
                    .weddingDate(LocalDate.of(2027, 1, 1))
                    .ceremonyTime(LocalTime.of(8, 0))
                    .receptionTime(LocalTime.of(10, 0))
                    .venueName("Tư gia")
                    .venueAddress("Hòa Thuận, An Giang")
                    .mapUrl(GROOM_MAP_URL)
                    .template("thiep-cuoi-hien-dai")
                    .greetingMessage("Trân trọng kính mời quý khách đến dự lễ cưới của chúng tôi.")
                    .build();

            Couple groomCouple = Couple.builder()
                    .wedding(groomWedding)
                    .brideName("Thanh Trúc")
                    .groomName("Xuân Yên")
                    .monogram("T ♥ Y")
                    .displayName("Thanh Trúc & Xuân Yên")
                    .build();
            groomWedding.setCouple(groomCouple);

            groomWedding.getEvents().add(WeddingEvent.builder()
                    .wedding(groomWedding).title("Lễ Tân Hôn").eventType("CEREMONY")
                    .eventDate(LocalDate.of(2027, 1, 1)).startTime(LocalTime.of(8, 0))
                    .endTime(LocalTime.of(8, 30))
                    .location("Tư gia").address("Hòa Thuận, An Giang")
                    .description("Lễ tân hôn được tổ chức tại tư gia — nghi lễ truyền thống cùng hai họ.").sortOrder(1).build());
            groomWedding.getEvents().add(WeddingEvent.builder()
                    .wedding(groomWedding).title("Tiệc Cưới").eventType("RECEPTION")
                    .eventDate(LocalDate.of(2027, 1, 1)).startTime(LocalTime.of(10, 0))
                    .endTime(LocalTime.of(12, 30))
                    .location("Tư gia").address("Hòa Thuận, An Giang")
                    .description("Tiệc mừng chung vui cùng gia đình và quan khách.").sortOrder(2).build());

            groomWedding.getTimelineItems().add(TimelineItem.builder()
                    .wedding(groomWedding).title("Lần đầu gặp nhau")
                    .description("Câu chuyện của Thanh Trúc & Xuân Yên bắt đầu từ đây.")
                    .sortOrder(1).build());
            groomWedding.getTimelineItems().add(TimelineItem.builder()
                    .wedding(groomWedding).title("Lời cầu hôn")
                    .description("Và rồi một ngày, Xuân Yên đã ngỏ lời.")
                    .sortOrder(2).build());
            groomWedding.getTimelineItems().add(TimelineItem.builder()
                    .wedding(groomWedding).title("Ngày cưới 01/01/2027")
                    .description("Chúng tôi chính thức về chung một nhà.")
                    .eventDate(LocalDate.of(2027, 1, 1)).sortOrder(3).build());

            groomWedding.getAlbumPhotos().add(AlbumPhoto.builder()
                    .wedding(groomWedding).imageUrl("https://www.aylesburyvale.biz/wp-content/uploads/2021/05/couple-wed.png").caption("Thanh Trúc & Xuân Yên").sortOrder(1).build());
            groomWedding.getAlbumPhotos().add(AlbumPhoto.builder()
                    .wedding(groomWedding).imageUrl("https://cdn.prod.website-files.com/664d394ae6b5833c6ed82777/69717dbe6e831ed276d4c20b_thumb.jpg").caption("Khoảnh khắc yêu thương").sortOrder(2).build());

            // Tai khoan hop qua THẬT (TPBank, VietQR) — giong thiep nha gai.
            groomWedding.getGiftAccounts().add(GiftAccount.builder()
                    .wedding(groomWedding).accountHolder("VO THI THANH TRUC").bankName("TPBank")
                    .accountNumber("0000 0846 416").side("BRIDE")
                    .qrPayload("0002010102111531397007040052044600000000084641638550010A000000727012500069704230111000008464160208QRIBFTTA5204513753037045802VN5917VO THI THANH TRUC6006Ha Noi8707CLASSIC63040E47")
                    .sortOrder(1).build());
            groomWedding.getGiftAccounts().add(GiftAccount.builder()
                    .wedding(groomWedding).accountHolder("DO XUAN YEN").bankName("TPBank")
                    .accountNumber("3719 1472 484").side("GROOM")
                    .qrPayload("0002010102111531397007040052044600003719147248438530010A000000727012300069704230109doxuanyen0208QRIBFTTA5204513753037045802VN5911DO XUAN YEN6006Ha Noi8707CLASSIC63045EFF")
                    .sortOrder(2).build());

            weddingRepository.save(groomWedding);
        }

        // Sua du lieu cu cho DB da seed tu truoc: dam cuoi nha gai co
        // receptionTime 08:00 (le ra 09:00 — lich trinh suy ra tu gio nay)
        // va chua co mapUrl; thiep nha trai seed truoc co dia chi Thach Hung
        // cu. Cap nhat neu khac de du lieu dung ngay ca khi hang da co.
        weddingRepository.findBySlug(BRIDE_SLUG).ifPresent(bw -> {
            boolean touched = false;
            if (bw.getReceptionTime() == null || !LocalTime.of(9, 0).equals(bw.getReceptionTime())) {
                bw.setReceptionTime(LocalTime.of(9, 0));
                touched = true;
            }
            if (!BRIDE_MAP_URL.equals(bw.getMapUrl())) { bw.setMapUrl(BRIDE_MAP_URL); touched = true; }
            if (touched) weddingRepository.save(bw);
        });
        weddingRepository.findBySlug(GROOM_SLUG).ifPresent(gw -> {
            boolean touched = false;
            if (!GROOM_MAP_URL.equals(gw.getMapUrl())) { gw.setMapUrl(GROOM_MAP_URL); touched = true; }
            if (!"Hòa Thuận, An Giang".equals(gw.getVenueAddress())) { gw.setVenueAddress("Hòa Thuận, An Giang"); touched = true; }
            for (WeddingEvent ev : gw.getEvents()) {
                if (!"Hòa Thuận, An Giang".equals(ev.getAddress())) { ev.setAddress("Hòa Thuận, An Giang"); touched = true; }
            }
            if (touched) weddingRepository.save(gw);
        });

        // Sổ lưu bút: 3 lời chúc như bản app (cô dâu, chú rể, Phương Thảo).
        // Chạy riêng khi bảng wishes còn trống nên cũng bổ sung cho DB đã seed
        // từ trước (khi backend khởi động lại sau khi pull).
        if (wishRepository.count() == 0) {
            weddingRepository.findBySlug(BRIDE_SLUG).ifPresent(wedding -> {
                wishRepository.save(Wish.builder()
                        .wedding(wedding).senderName("Thanh Trúc")
                        .message("Cảm ơn anh đã đến bên em và cùng em đi qua bao ngày nắng mưa. Từ hôm nay, em chính thức là vợ anh — cùng nhau xây một mái nhà bình yên, nắm tay nhau đi hết những mùa hoa nhé!")
                        .approved(true).createdAt(LocalDateTime.of(2025, 10, 21, 10, 0)).build());
                wishRepository.save(Wish.builder()
                        .wedding(wedding).senderName("Xuân Yên")
                        .message("Cảm ơn em đã chọn anh giữa bao người. Anh hứa sẽ yêu thương, chở che em suốt đời — từ hôm nay, chúng ta là một gia đình.")
                        .approved(true).createdAt(LocalDateTime.of(2025, 10, 21, 9, 0)).build());
                wishRepository.save(Wish.builder()
                        .wedding(wedding).senderName("Phương Thảo")
                        .message("Trúc xinh quá đi! Chúc hai bạn một đời bình an, nắm tay nhau đi hết những mùa hoa.")
                        .approved(true).createdAt(LocalDateTime.of(2025, 10, 20, 10, 0)).build());
            });
        }
    }

    // Doi slug cua dam cuoi da co trong DB (chi khi slug moi chua ton tai,
    // tranh trung khoa duy nhat neu DB da co ca hai).
    private void renameSlug(String oldSlug, String newSlug) {
        if (weddingRepository.findBySlug(newSlug).isPresent()) return;
        weddingRepository.findBySlug(oldSlug).ifPresent(w -> {
            w.setSlug(newSlug);
            weddingRepository.save(w);
        });
    }

    private void ensureAdmin(String username, String fullName) {
        if (userRepository.findByEmail(username).isEmpty()) {
            userRepository.save(User.builder()
                    .email(username)
                    .password(passwordEncoder.encode("08102002"))
                    .fullName(fullName)
                    .role("ROLE_ADMIN")
                    .enabled(true)
                    .build());
        }
    }
}
