import { useInView } from '../hooks/useInView'
import type { Wedding } from '../lib/types'
import { GROOM_SLUG } from '../lib/fallback'
import SectionHeading from './SectionHeading'

function addMinutes(time: string, mins: number): string {
  const [h, m] = time.split(':').map(Number)
  const total = (h || 0) * 60 + (m || 0) + mins
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

// Lich trinh suy ra tu gio le + gio tiec cua dam cuoi: Khai tiec = gio tiec,
// Nghi le = tiec +30p, Dung tiec = tiec +60p, Be mac = tiec +2h30p.
// Mo dau khac nhau theo ben:
// - Nha gai: Don khach = gio le (08:00).
// - Nha trai: 08:00 ruoc dau + le Tan Hon, 09:00 moi don khach
//   (Yen xac nhan 11/12), roi 10:00 khai tiec.
export default function Schedule({ wedding }: { wedding: Wedding }) {
  const ref = useInView<HTMLDivElement>()
  const ceremony = (wedding.ceremonyTime || '08:00').slice(0, 5)
  const reception = (wedding.receptionTime || '09:00').slice(0, 5)
  const opening = wedding.slug === GROOM_SLUG
    ? [
        { time: ceremony, title: 'Rước dâu & Lễ Tân Hôn', desc: 'Rước dâu về tư gia, nghi lễ Tân Hôn cùng hai họ' },
        { time: addMinutes(ceremony, 60), title: 'Đón khách', desc: 'Check-in, chụp ảnh lưu niệm cùng cô dâu & chú rể' },
      ]
    : [
        { time: ceremony, title: 'Đón khách', desc: 'Check-in, chụp ảnh lưu niệm cùng cô dâu & chú rể' },
      ]
  const items = [
    ...opening,
    { time: reception, title: 'Khai tiệc', desc: 'MC giới thiệu, hai họ ra mắt quan khách' },
    { time: addMinutes(reception, 30), title: 'Nghi lễ trên sân khấu', desc: 'Trao nhẫn, cắt bánh, bỏ ống heo đất' },
    { time: addMinutes(reception, 60), title: 'Dùng tiệc', desc: 'Thưởng thức tiệc cùng chương trình văn nghệ, mini game cơ hội nhận iphone 18prm đến từ cô dâu và chú rể' },
    { time: addMinutes(reception, 150), title: 'Bế mạc', desc: 'Cô dâu & chú rể cảm ơn và tiễn khách ra về' },
  ]
  return (
    <section id="schedule" className="inv-section">
      <SectionHeading eyebrow="Chương trình" title="Lịch Trình Ngày Cưới" script />
      <div ref={ref} className="fade-in-section tl">
        {items.map((it) => (
          <div key={it.time} className="tl-row">
            <span className="tl-time">{it.time}</span>
            <span className="tl-dot" aria-hidden="true" />
            <div className="tl-body">
              <b>{it.title}</b>
              <span>{it.desc}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
