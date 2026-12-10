// DỮ LIỆU FALLBACK CHỈ CHO DEV — dùng khi API chưa chạy / fetch lỗi.
// Production path phải dùng API thật. Khi đang dùng fallback, UI hiển thị
// banner "Chế độ xem trước — API chưa kết nối" để người xem biết rõ.
import type { AlbumPhoto, GiftAccount, TimelineItem, Wedding, WeddingEvent, Wish } from './types'
import type { SyntheticEvent } from 'react'

export const FALLBACK_SLUG = 'thanh-truc-xuan-yen'
export const GROOM_SLUG = 'thanh-truc-xuan-yen-nha-trai'

// Ngay am cho tung dam cuoi (da kiem chung: 27/12/2026 = 19/11 Binh Ngo,
// 1/1/2027 = 24/11 Binh Ngo). Ngay nao khong co trong bang thi an dong am lich.
export const LUNAR_DATES: Record<string, string> = {
  '2026-12-27': '19 tháng 11 năm Bính Ngọ',
  '2027-01-01': '24 tháng 11 năm Bính Ngọ'
}

// Ảnh cưới mẫu (cô dâu & chú rể thật, đã kiểm chứng tải được) dùng khi ảnh album
// từ API tải lỗi — vd: seed cũ trong DB trỏ tới /images/album/*.jpg vốn không
// tồn tại trên frontend nên khung ảnh trống. Ảnh thật up qua Admin sẽ thay thế.
export const PLACEHOLDER_PHOTOS = [
  'https://www.aylesburyvale.biz/wp-content/uploads/2021/05/couple-wed.png',
  'https://cdn.prod.website-files.com/664d394ae6b5833c6ed82777/69717dbe6e831ed276d4c20b_thumb.jpg'
]

export function handleImgError(e: SyntheticEvent<HTMLImageElement>, index = 0): void {
  const img = e.currentTarget
  if (img.dataset.fallbackApplied) return
  img.dataset.fallbackApplied = '1'
  img.src = PLACEHOLDER_PHOTOS[index % PLACEHOLDER_PHOTOS.length]
}

export const fallbackWedding: Wedding = {
  id: 1,
  slug: FALLBACK_SLUG,
  brideName: 'Thanh Trúc',
  groomName: 'Xuân Yên',
  weddingDate: '2026-12-27',
  venueName: 'Tư gia',
  venueAddress: 'Thạnh Hưng, An Giang',
  mapUrl: 'https://maps.app.goo.gl/DGPB7o7WHyMbqfGv9?g_st=ifm',
  ceremonyTime: '08:00',
  receptionTime: '09:00',
  invitationText:
    'Trân trọng kính mời Quý khách đến dự Lễ Thành Hôn và Tiệc Cưới của chúng tôi. Sự hiện diện của Quý khách là niềm vinh hạnh và món quà ý nghĩa nhất dành cho hai gia đình.',
  couple: {
    brideName: 'Thanh Trúc',
    groomName: 'Xuân Yên',
    brideParents: 'Ông: … · Bà: …',
    groomParents: 'Ông: … · Bà: …',
    brideBio: 'Cô dâu xinh đẹp, dịu dàng — một nửa yêu thương của Xuân Yên.',
    groomBio: 'Chú rể hiền lành, chân thành — một nửa còn lại của Thanh Trúc.'
  },
  events: [
    { id: 1, title: 'Lễ Vu Quy', time: '08:00', date: '27/12/2026', eventType: 'CEREMONY', description: 'Lễ vu quy được tổ chức tại tư gia — nghi lễ truyền thống cùng hai họ.', venueName: 'Tư gia', venueAddress: 'Thạnh Hưng, An Giang' },
    { id: 2, title: 'Tiệc Cưới', time: '09:00', date: '27/12/2026', eventType: 'RECEPTION', description: 'Tiệc mừng chung vui cùng gia đình và quan khách.', venueName: 'Tư gia', venueAddress: 'Thạnh Hưng, An Giang' }
  ]
}

export const fallbackEvents: WeddingEvent[] = fallbackWedding.events || []

// Thiep nha trai (groom) DUNG KHI API CHUA CO — vd backend cu chua seed
// thiep nha trai thi /w/thanh-truc-xuan-yen-nha-trai van hien dung
// Le Tan Hon 1/1/2027 thay vi roi ve thiep nha gai.
export const fallbackGroomWedding: Wedding = {
  id: 2,
  slug: GROOM_SLUG,
  brideName: 'Thanh Trúc',
  groomName: 'Xuân Yên',
  weddingDate: '2027-01-01',
  venueName: 'Tư gia',
  venueAddress: 'Hòa Thuận, An Giang',
  mapUrl: 'https://maps.app.goo.gl/cMCaBVEWuq1ozpsA8?g_st=ifm',
  ceremonyTime: '08:00',
  receptionTime: '10:00',
  invitationText:
    'Trân trọng kính mời Quý khách đến dự Lễ Tân Hôn và Tiệc Cưới của chúng tôi. Sự hiện diện của Quý khách là niềm vinh hạnh và món quà ý nghĩa nhất dành cho hai gia đình.',
  couple: {
    brideName: 'Thanh Trúc',
    groomName: 'Xuân Yên',
    brideParents: 'Ông: … · Bà: …',
    groomParents: 'Ông: … · Bà: …',
    brideBio: 'Cô dâu xinh đẹp, dịu dàng — một nửa yêu thương của Xuân Yên.',
    groomBio: 'Chú rể hiền lành, chân thành — một nửa còn lại của Thanh Trúc.'
  },
  events: [
    { id: 3, title: 'Lễ Tân Hôn', time: '08:00', date: '01/01/2027', eventType: 'CEREMONY', description: 'Lễ tân hôn được tổ chức tại tư gia — nghi lễ truyền thống cùng hai họ.', venueName: 'Tư gia', venueAddress: 'Hòa Thuận, An Giang' },
    { id: 4, title: 'Tiệc Cưới', time: '10:00', date: '01/01/2027', eventType: 'RECEPTION', description: 'Tiệc mừng chung vui cùng gia đình và quan khách.', venueName: 'Tư gia', venueAddress: 'Hòa Thuận, An Giang' }
  ]
}

export const fallbackGroomEvents: WeddingEvent[] = fallbackGroomWedding.events || []

export const fallbackTimeline: TimelineItem[] = [
  { id: 1, title: 'Lần đầu gặp nhau', date: '2021', description: 'Một buổi chiều tình cờ, hai người xa lạ bỗng trở nên quen thuộc.', imageUrl: 'https://picsum.photos/seed/love1/800/600' },
  { id: 2, title: 'Lời tỏ tình', date: '2022', description: 'Dưới ánh đèn vàng, Xuân Yên nói lời yêu thương đầu tiên.', imageUrl: 'https://picsum.photos/seed/love2/800/600' },
  { id: 3, title: 'Cùng nhau trưởng thành', date: '2023 — 2025', description: 'Cùng nhau đi qua những ngày bình yên và cả những thử thách.', imageUrl: 'https://picsum.photos/seed/love3/800/600' },
  { id: 4, title: 'Lời cầu hôn', date: '2025', description: '“Em đồng ý làm vợ anh nhé?” — và Thanh Trúc đã mỉm cười gật đầu.', imageUrl: 'https://picsum.photos/seed/love4/800/600' }
]

// Album anh that (file cuc bo trong frontend/public/images/album/).
// Moi anh giu nguyen ti le goc (chan dung 2:3, anh Le Thanh Hon doc 3:2)
// nen khung tile dung ti le do — anh hien tron ven, khong bi cat.
// Bo cuc 8 anh: 4 anh chan dung (2 hang) -> 1 anh doc Le Thanh Hon rong
// (chiem 2 cot) -> cap anh solo co dau + chu re (1 hang) -> 1 anh doc
// Le Thanh Hon rong khac ket album (anh 06 doc cu da duoc thay bang anh
// ngang 5818 cho hop khung rong hon).
// Thu tu TRON MAU (khong gom theo mau): xam - hong - hong - xam - do -
// hong - hong - do. Hai anh solo hong ke nhau la cap co dau/chu re co y,
// khong phai gom mau.
export const fallbackAlbum: AlbumPhoto[] = [
  { id: 1, imageUrl: '/images/album/album-02-xam.jpg', caption: 'Tay trong tay', layout: 'portrait' },
  { id: 2, imageUrl: '/images/album/album-04-hong-hoa.jpg', caption: 'Mãi bên nhau', layout: 'portrait' },
  { id: 3, imageUrl: '/images/album/album-03-hong-vui.jpg', caption: 'Nụ cười hạnh phúc', layout: 'portrait' },
  { id: 4, imageUrl: '/images/album/album-01-nhan.jpg', caption: 'Trao nhau lời hẹn ước', layout: 'portrait' },
  { id: 5, imageUrl: '/images/album/album-05-le-thanh-hon.jpg', caption: 'Lễ Thành Hôn', layout: 'wide' },
  { id: 6, imageUrl: '/images/album/album-07-co-dau.jpg', caption: 'Cô dâu rạng rỡ', layout: 'portrait' },
  { id: 7, imageUrl: '/images/album/album-08-chu-re.jpg', caption: 'Chú rể lịch lãm', layout: 'portrait' },
  { id: 8, imageUrl: '/images/album/album-09-le-thanh-hon-3.jpg', caption: 'Ngày vui trọn vẹn', layout: 'wide' }
]

export const fallbackWishes: Wish[] = [
  { id: 1, guestName: 'Thanh Trúc', message: 'Cảm ơn anh đã đến bên em và cùng em đi qua bao ngày nắng mưa. Từ hôm nay, em chính thức là vợ anh — cùng nhau xây một mái nhà bình yên, nắm tay nhau đi hết những mùa hoa nhé!', approved: true, createdAt: '2025-10-21' },
  { id: 2, guestName: 'Xuân Yên', message: 'Cảm ơn em đã chọn anh giữa bao người. Anh hứa sẽ yêu thương, chở che em suốt đời — từ hôm nay, chúng ta là một gia đình.', approved: true, createdAt: '2025-10-21' },
  { id: 3, guestName: 'Phương Thảo', message: 'Trúc xinh quá đi! Chúc hai bạn một đời bình an, nắm tay nhau đi hết những mùa hoa.', approved: true, createdAt: '2025-10-20' }
]

// SỐ TÀI KHOẢN THẬT của cô dâu và chú rể (TPBank, VietQR).
// qrPayload là chuỗi payload VietQR giải mã từ mã QR thật do hai bạn cung cấp;
// frontend vẽ mã QR từ chuỗi này nên không cần file ảnh nhị phân.
export const fallbackGiftAccounts: GiftAccount[] = [
  { id: 1, ownerName: 'Thanh Trúc', bankName: 'TPBank', accountNumber: '0000 0846 416', accountHolder: 'VO THI THANH TRUC', role: 'BRIDE', qrPayload: '0002010102111531397007040052044600000000084641638550010A000000727012500069704230111000008464160208QRIBFTTA5204513753037045802VN5917VO THI THANH TRUC6006Ha Noi8707CLASSIC63040E47' },
  { id: 2, ownerName: 'Xuân Yên', bankName: 'TPBank', accountNumber: '3719 1472 484', accountHolder: 'DO XUAN YEN', role: 'GROOM', qrPayload: '0002010102111531397007040052044600003719147248438530010A000000727012300069704230109doxuanyen0208QRIBFTTA5204513753037045802VN5911DO XUAN YEN6006Ha Noi8707CLASSIC63045EFF' }
]
