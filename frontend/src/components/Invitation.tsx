import { useInView } from '../hooks/useInView'
import type { Wedding, WeddingEvent } from '../lib/types'
import SectionHeading from './SectionHeading'
import CalendarMonth from './CalendarMonth'

export default function Invitation({ wedding, events }: { wedding: Wedding; events?: WeddingEvent[] }) {
  const ref = useInView<HTMLDivElement>()
  // Ten le lay tu su kien le (CEREMONY): nha gai "Lễ Vu Quy", nha trai "Lễ Tân Hôn".
  const list = events || wedding.events || []
  const ceremony = list.find((e) => e.eventType === 'CEREMONY') || list[0]
  const ceremonyName = ceremony?.title || 'Lễ Vu Quy'
  return (
    <section id="invitation" className="inv-section">
      <SectionHeading eyebrow="Trân trọng kính mời" title="Lời Mời" script />
      <div ref={ref} className="fade-in-section">
        <p className="sub">Gia đình xin trân trọng kính mời Quý khách đến tham dự</p>
        <p className="inv-for">{ceremonyName} của</p>
        <p className="inv-names">
          <span>{wedding.brideName}</span>
          <span className="inv-names-amp">&amp;</span>
          <span>{wedding.groomName}</span>
        </p>
        <p className="sub">Sự hiện diện của Quý khách là niềm vinh hạnh lớn của gia đình.</p>
        <CalendarMonth weddingDate={wedding.weddingDate} />
      </div>
    </section>
  )
}
