import { useInView } from '../hooks/useInView'
import SectionHeading from './SectionHeading'

const ITEMS = [
  { time: '08:00', title: 'Đón khách', desc: 'Check-in, chụp ảnh lưu niệm cùng cô dâu & chú rể' },
  { time: '09:00', title: 'Khai tiệc', desc: 'MC giới thiệu, hai họ ra mắt quan khách' },
  { time: '09:30', title: 'Nghi lễ trên sân khấu', desc: 'Trao nhẫn, cắt bánh, bỏ ống heo đất' },
  { time: '10:00', title: 'Dùng tiệc', desc: 'Thưởng thức tiệc cùng chương trình văn nghệ, mini game cơ hội nhận quà siêu giá trị đến từ cô dâu và chú rể' },
  { time: '11:30', title: 'Bế mạc', desc: 'Cô dâu & chú rể cảm ơn và tiễn khách ra về' },
]

export default function Schedule() {
  const ref = useInView<HTMLDivElement>()
  return (
    <section id="schedule" className="inv-section">
      <SectionHeading eyebrow="Chương trình" title="Lịch Trình Ngày Cưới" script />
      <div ref={ref} className="fade-in-section tl">
        {ITEMS.map((it) => (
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
