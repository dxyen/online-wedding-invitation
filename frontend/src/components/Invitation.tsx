import { useInView } from '../hooks/useInView'
import type { Wedding } from '../lib/types'
import SectionHeading from './SectionHeading'
import CalendarMonth from './CalendarMonth'

export default function Invitation({ wedding }: { wedding: Wedding }) {
  const ref = useInView<HTMLDivElement>()
  return (
    <section id="invitation" className="inv-section">
      <SectionHeading eyebrow="Trân trọng kính mời" title="Lời Mời" script />
      <div ref={ref} className="fade-in-section">
        <p className="sub">Gia đình xin trân trọng kính mời Quý khách đến tham dự</p>
        <p className="inv-for">Lễ Vu Quy của</p>
        <p className="inv-names">
          <span>{wedding.brideName}</span>
          <span className="inv-names-amp">&amp;</span>
          <span>{wedding.groomName}</span>
        </p>
        <p className="sub">Sự hiện diện của Quý khách là niềm vinh hạnh lớn của hai bên gia đình.</p>
        <CalendarMonth />
      </div>
    </section>
  )
}
