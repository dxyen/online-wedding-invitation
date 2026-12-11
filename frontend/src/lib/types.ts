export interface Couple {
  brideName: string
  groomName: string
  brideParents?: string
  groomParents?: string
  brideBio?: string
  groomBio?: string
  bridePhoto?: string
  groomPhoto?: string
}

export interface WeddingEvent {
  id?: number | string
  title: string
  time?: string
  date?: string
  description?: string
  venueName?: string
  venueAddress?: string
  // API shape (WeddingEventResponse): startTime/eventDate/location/address
  startTime?: string
  endTime?: string
  eventDate?: string
  eventType?: string
  location?: string
  address?: string
}

export interface Wedding {
  id: number | string
  slug: string
  title?: string
  brideName: string
  groomName: string
  weddingDate: string
  venueName: string
  venueAddress: string
  mapUrl?: string
  ceremonyTime?: string
  receptionTime?: string
  invitationText?: string
  couple?: Couple
  events?: WeddingEvent[]
  coverPhoto?: string
  musicEnabled?: boolean
}

export interface TimelineItem {
  id?: number | string
  title: string
  date: string
  description: string
  imageUrl?: string
}

export interface AlbumPhoto {
  id?: number | string
  imageUrl: string
  caption?: string
  sortOrder?: number
  // Bo cuc khung trong album: 'portrait' (2:3, mac dinh), 'wide' (3:2,
  // chiem 2 cot) cho anh doc, 'single' (2:3, 1 anh can giua o hang cuoi).
  layout?: 'portrait' | 'wide' | 'single'
}

export interface Wish {
  id?: number | string
  guestName: string
  // API shape (WishResponse) dùng senderName thay cho guestName
  senderName?: string
  message: string
  approved?: boolean
  status?: string
  createdAt?: string
}

export interface GiftAccount {
  id?: number | string
  ownerName: string
  bankName: string
  accountNumber: string
  accountHolder: string
  role: 'GROOM' | 'BRIDE' | string
  // API shape (GiftAccountResponse) dùng side thay cho role
  side?: string
  qrCodeUrl?: string
  // Chuỗi payload VietQR (EMVCo) — frontend vẽ mã QR từ chuỗi này,
  // không cần file ảnh nhị phân.
  qrPayload?: string
}

export interface RsvpRequest {
  guestName: string
  phone?: string
  attending: boolean | string
  guestCount: number
  event?: string
  message?: string
}

export interface WishRequest {
  // API (WishRequest) dùng senderName — gửi guestName sẽ bị backend bỏ qua
  // và lỗi "senderName: Sender name is required".
  senderName: string
  message: string
}

export interface Stats {
  totalGuests?: number
  totalRsvps?: number
  attendingCount?: number
  notAttendingCount?: number
  totalWishes?: number
  pendingWishes?: number
  totalPhotos?: number
  [key: string]: number | undefined
}

export interface AuthResponse {
  token: string
  email?: string
  name?: string
}

export interface Guest {
  id: number
  weddingId: number
  fullName: string
  // Code tren link rieng (?khach=<code>) — code map ve ten khach.
  code?: string
  phone?: string
  email?: string
  groupName?: string
  invitedCount: number
  notes?: string
}

// Thong tin khach tra ve tu link rieng (chi ten + so nguoi duoc moi).
export interface PublicGuest {
  fullName: string
  invitedCount: number
}

export interface Rsvp {
  id?: number | string
  guestName: string
  phone?: string
  attending: boolean
  guestCount: number
  message?: string
  createdAt?: string
}
