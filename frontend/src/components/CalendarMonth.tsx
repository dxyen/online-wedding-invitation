import { useInView } from '../hooks/useInView'
import { LUNAR_DATES } from '../lib/fallback'

const VI_WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy']

// Lich thang cua ngay cuoi, danh dau ngay cuoi bang trai tim do — hien thi
// trong muc Loi Moi, ngay truoc the su kien (nhu ban artifact). Tinh tu
// weddingDate nen dung duoc cho ca thiep nha gai (12/2026) va nha trai (1/2027).
export default function CalendarMonth({ weddingDate }: { weddingDate: string }) {
  const ref = useInView<HTMLDivElement>()
  const m = (weddingDate || '2026-12-27').match(/^(\d{4})-(\d{2})-(\d{2})$/)
  const year = m ? Number(m[1]) : 2026
  const month = m ? Number(m[2]) : 12
  const day = m ? Number(m[3]) : 27
  const daysInMonth = new Date(year, month, 0).getDate()
  // Tuan bat dau thu Hai: offset = (thu cua ngay 1 + 6) % 7 (Chu Nhat -> 6).
  const offset = (new Date(year, month - 1, 1).getDay() + 6) % 7
  const cells: (number | null)[] = [...Array(offset).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]
  while (cells.length % 7 !== 0) cells.push(null)
  const weekdays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
  const weekday = VI_WEEKDAYS[new Date(year, month - 1, day).getDay()]
  const lunar = LUNAR_DATES[weddingDate]
  return (
    <div ref={ref} className="fade-in-section cal">
      <p className="cal-month">THÁNG {month} · {year}</p>
      <div className="cal-grid">
        {weekdays.map((d) => (
          <div key={d} className="cal-weekday">{d}</div>
        ))}
        {cells.map((d, i) =>
          d === null ? (
            <div key={i} className="cal-day cal-day-dim" />
          ) : d === day ? (
            <div key={i} className="cal-day cal-wed">
              <span className="cal-heart" aria-hidden="true">♥</span>
              <b>{d}</b>
            </div>
          ) : (
            <div key={i} className="cal-day">{d}</div>
          )
        )}
      </div>
      <p className="cal-note">♥ {weekday}, ngày {day} tháng {month} năm {year}</p>
      {lunar && <p className="cal-note cal-lunar">(Nhằm ngày {lunar})</p>}
    </div>
  )
}
