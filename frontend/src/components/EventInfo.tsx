import { useInView } from '../hooks/useInView'
import type { Wedding, WeddingEvent } from '../lib/types'
import { GROOM_SLUG } from '../lib/fallback'
import SectionHeading from './SectionHeading'

export const MAP_URL = 'https://maps.app.goo.gl/DGPB7o7WHyMbqfGv9?g_st=ifm'
export const GROOM_MAP_URL = 'https://maps.app.goo.gl/cMCaBVEWuq1ozpsA8?g_st=ifm'

// Link ban do cua dam cuoi: uu tien mapUrl tu API, neu chua co thi chon theo
// ben (nha trai: Hoa Thuan — Cua hang VTNN Thanh Hung, V8FX+WH8).
export function weddingMapUrl(wedding: Wedding): string {
  if (wedding.mapUrl) return wedding.mapUrl
  return wedding.slug === GROOM_SLUG ? GROOM_MAP_URL : MAP_URL
}

const VI_WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy']

function formatEventTime(ev: WeddingEvent): string {
  if (ev.time) return ev.time
  return ev.startTime ? ev.startTime.slice(0, 5) : '08:00'
}

function addMinutes(time: string, mins: number): string {
  const [h, m] = time.split(':').map(Number)
  const total = (h || 0) * 60 + (m || 0) + mins
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

// 'Chủ Nhật ✦ 27 · 12 · 2026' — như thẻ sự kiện trên bản artifact.
// Trả về từng phần để dấu ✦ được vẽ nhỏ màu vàng (11px #c2a077) như bản app.
function formatEventDateParts(ev: WeddingEvent, wedding: Wedding): { weekday: string; date: string } {
  const raw = ev.date || ev.eventDate || wedding.weddingDate
  const fallback = { weekday: 'Chủ Nhật', date: '27 · 12 · 2026' }
  if (!raw) return fallback
  let d: Date | null = null
  let m = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (m) d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  else {
    m = raw.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
    if (m) d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]))
  }
  if (!d || Number.isNaN(d.getTime())) return fallback
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  return { weekday: VI_WEEKDAYS[d.getDay()], date: `${dd} · ${mm} · ${d.getFullYear()}` }
}

function toUtc(dateStr: string, timeStr: string): string {
  // Gio Viet Nam (UTC+7) -> UTC: tru 7 gio, xu ly tran ngay bang Date UTC.
  const m = (dateStr || '').match(/^(\d{4})-(\d{2})-(\d{2})$/)
  const t = (timeStr || '08:00').slice(0, 5).split(':').map(Number)
  if (!m) return '20261227T010000Z'
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), (t[0] || 0) - 7, t[1] || 0))
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}T${p(d.getUTCHours())}${p(d.getUTCMinutes())}00Z`
}

function toIsoDate(raw?: string): string {
  if (!raw) return ''
  const m = raw.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  return m ? `${m[3]}-${m[2]}-${m[1]}` : raw
}

function downloadIcs(wedding: Wedding, events: WeddingEvent[]) {
  // Mot VEVENT cho moi the su kien, gio lay tu du lieu (khong ghi cung):
  // nha gai Le Vu Quy 08:00–08:30 + Tiec 09:00–11:30 ngay 27/12/2026,
  // nha trai Le Tan Hon 08:00–08:30 + Tiec 10:00–12:30 ngay 1/1/2027.
  // DTSTAMP/PRODID/tên file giữ nguyên.
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Thanh Truc Xuan Yen//Wedding//VI'
  ]
  const mapUrl = weddingMapUrl(wedding)
  events.forEach((ev) => {
    const date = toIsoDate(ev.eventDate || ev.date) || wedding.weddingDate
    const uid = `${(ev.title || 'event').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}@thanh-truc-xuan-yen`
    lines.push(
      'BEGIN:VEVENT',
      `UID:${uid}`,
      'DTSTAMP:20251201T000000Z',
      `DTSTART:${toUtc(date, ev.startTime || ev.time || '08:00')}`,
      `DTEND:${toUtc(date, ev.endTime || ev.time || '08:00')}`,
      `SUMMARY:${ev.title} ${wedding.brideName} & ${wedding.groomName}`,
      `LOCATION:${ev.location || wedding.venueName || 'Tư gia'} — ${ev.address || wedding.venueAddress || ''}`,
      `DESCRIPTION:${ev.description || ''} Bản đồ: ${mapUrl}`,
      'END:VEVENT'
    )
  })
  lines.push('END:VCALENDAR')
  const ics = lines.join('\r\n')
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'tiec-cuoi-thanh-truc-xuan-yen.ics'
  a.click()
  URL.revokeObjectURL(url)
}

// Thẻ gộp "Lễ Thành Hôn & Tiệc Cưới" cũ được tách thành hai thẻ riêng:
// Lễ Vu Quy 08:00 và Tiệc Cưới 09:00. DB cũ chỉ có một sự kiện gộp
// (DataSeeder chỉ seed khi DB trống) nên tách ở frontend để trang live
// hiện hai thẻ ngay sau rebuild; DB mới seed sẵn hai sự kiện riêng
// (DataSeeder) thì hiển thị trực tiếp, không cần tách.
function splitMergedEvent(ev: WeddingEvent): WeddingEvent[] {
  if (ev.title !== 'Lễ Thành Hôn & Tiệc Cưới') return [ev]
  return [
    { ...ev, title: 'Lễ Vu Quy', time: formatEventTime(ev), description: 'Lễ vu quy được tổ chức tại tư gia — nghi lễ truyền thống cùng hai họ.' },
    { ...ev, title: 'Tiệc Cưới', time: '09:00', description: 'Tiệc mừng chung vui cùng gia đình và quan khách.' },
  ]
}

export default function EventInfo({ wedding, events }: { wedding: Wedding; events: WeddingEvent[] }) {
  const ref = useInView<HTMLDivElement>()
  const list = events.length > 0 ? events : (wedding.events || [])
  const display = list.flatMap(splitMergedEvent)
  // Gio don khach: nha gai = gio le (08:00); nha trai 08:00 ruoc dau + le
  // Tan Hon nen 09:00 moi don khach (Yen xac nhan 11/12).
  const ceremony = (wedding.ceremonyTime || '08:00').slice(0, 5)
  const welcomeTime = wedding.slug === GROOM_SLUG ? addMinutes(ceremony, 60) : ceremony
  return (
    <section id="info" className="inv-section">
      <SectionHeading eyebrow="Thông tin" title="Lễ & Tiệc Cưới" script />
      <div ref={ref} className="fade-in-section">
        {display.map((ev, i) => {
          const parts = formatEventDateParts(ev, wedding)
          return (
          <div key={ev.id ?? i} className="event-card">
            <p className="event-orn" aria-hidden="true">❦</p>
            <h3>{ev.title}</h3>
            <p className="event-time">{formatEventTime(ev)}</p>
            {i === 0 && <p className="event-when">Đón khách từ {welcomeTime}</p>}
            <p className="event-date">
              <span>{parts.weekday}</span>
              <span className="event-star" aria-hidden="true">✦</span>
              <span>{parts.date}</span>
            </p>
            <div className="event-divider" aria-hidden="true">
              <span className="event-div-line" /><span>♥</span><span className="event-div-line" />
            </div>
            {ev.description && <p className="event-desc">{ev.description}</p>}
          </div>
          )
        })}
        <div className="inv-actions">
          <a className="inv-btn inv-btn-small" href={weddingMapUrl(wedding)} target="_blank" rel="noreferrer">Xem Bản Đồ</a>
          <button type="button" onClick={() => downloadIcs(wedding, display)} className="inv-btn inv-btn-small inv-btn-ghost">Thêm Vào Lịch</button>
        </div>
      </div>
    </section>
  )
}
