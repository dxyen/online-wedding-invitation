import { useInView } from '../hooks/useInView'
import type { Wedding } from '../lib/types'
import SectionHeading from './SectionHeading'

function addMinutes(time: string, mins: number): string {
  const [h, m] = time.split(':').map(Number)
  const total = (h || 0) * 60 + (m || 0) + mins
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

// Lich trinh suy ra tu gio le + gio tiec cua dam cuoi: Don khach = gio le,
// Khai tiec = gio tiec, Nghi le = tiec +30p, Dung tiec = tiec +60p,
// Be mac = tiec +2h30p. Nha gai (le 08:00, tiec 09:00) ra dung lich cu;
// nha trai (le 08:00, tiec 10:00) ra 08:00 / 10:00 / 10:30 / 11:00 / 12:30.
export default function Schedule({ wedding }: { wedding: Wedding }) {
  const ref = useInView<HTMLDivElement>()
  const ceremony = (wedding.ceremonyTime || '08:00').slice(0, 5)
  const reception = (wedding.receptionTime || '09:00').slice(0, 5)
  const items = [
    { time: ceremony, title: 'Đón khách', desc: 'Check-in, chụp ảnh lưu niệm cùng cô dâu & chú rể' },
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
