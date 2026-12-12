import { useInView } from '../hooks/useInView'
import type { Wedding, WeddingEvent } from '../lib/types'
import { GROOM_SLUG } from '../lib/fallback'
import SectionHeading from './SectionHeading'
import CalendarMonth from './CalendarMonth'

export default function Invitation({ wedding, events }: { wedding: Wedding; events?: WeddingEvent[] }) {
  const ref = useInView<HTMLDivElement>()
  // Ten le lay tu su kien le (CEREMONY): nha gai "Lễ Vu Quy", nha trai "Lễ Tân Hôn".
  const list = events || wedding.events || []
  const ceremony = list.find((e) => e.eventType === 'CEREMONY') || list[0]
  const rawName = ceremony?.title || 'Lễ Vu Quy'
  // DB cu chi co mot su kien gop "Lễ Thành Hôn & Tiệc Cưới" (EventInfo tach
  // thanh hai the de hien thi); ten le o Loi Moi cung phai doi ve ten dung
  // theo tung ben: nha gai "Lễ Vu Quy", nha trai "Lễ Tân Hôn".
  const ceremonyName =
    rawName === 'Lễ Thành Hôn & Tiệc Cưới' || rawName === 'Lễ Thành Hôn'
      ? (wedding.slug === GROOM_SLUG ? 'Lễ Tân Hôn' : 'Lễ Vu Quy')
      : rawName
  return (
    <section id="invitation" className="inv-section">
      <SectionHeading eyebrow="Trân trọng kính mời" title="Lời Mời" script />
      <div ref={ref} className="fade-in-section">
        <p className="sub">Gia đình xin trân trọng kính mời Quý khách đến tham dự</p>
        <p className="inv-for">{ceremonyName} của</p>
        <p className="inv-names">
          <span>{wedding.slug === GROOM_SLUG ? wedding.groomName : wedding.brideName}</span>
          <span className="inv-names-amp">&amp;</span>
          <span>{wedding.slug === GROOM_SLUG ? wedding.brideName : wedding.groomName}</span>
        </p>
        <p className="sub">Sự hiện diện của Quý khách là niềm vinh hạnh lớn của gia đình.</p>
        <CalendarMonth weddingDate={wedding.weddingDate} />
      </div>
    </section>
  )
}
