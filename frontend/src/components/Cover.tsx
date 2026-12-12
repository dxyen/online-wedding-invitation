import type { Wedding } from '../lib/types'
import { GROOM_SLUG, handleImgError } from '../lib/fallback'
import Petals from './Petals'

export default function Cover({ wedding, coverPhoto, guestName, onOpen }: { wedding: Wedding; coverPhoto?: string; guestName?: string; onOpen: () => void }) {
  const [y, m, d] = (wedding.weddingDate || '2026-12-27').split('-')
  // Thiep nha trai: ten chu re truoc, co dau sau. Nha gai nguoc lai.
  const groomFirst = wedding.slug === GROOM_SLUG
  const firstName = groomFirst ? wedding.groomName : wedding.brideName
  const secondName = groomFirst ? wedding.brideName : wedding.groomName
  return (
    <section className="cover-overlay" aria-label="Bìa thiệp cưới">
      <Petals />
      <div className="cover-card">
        <p className="kicker">Thiệp Mời Cưới</p>
        <p className="cover-orn" aria-hidden="true">
          <span className="orn-line" /><span>❦</span><span className="orn-line" />
        </p>
        <h1 className="cover-names">
          {firstName} <span className="amp">&amp;</span> {secondName}
        </h1>
        <p className="cover-date">{d} · {m} · {y}</p>
        <div className="arch">
          {coverPhoto ? (
            <img src={coverPhoto} alt={`${firstName} & ${secondName}`} onError={(e) => handleImgError(e, 0)} />
          ) : null}
        </div>
        <div className="cover-guest">
          <p className="lbl">Thân Mời</p>
          {/* Ten khach theo link (?khach=...): moi nguoi mot link rieng.
              Khong co ten thi giu "Quý khách" nhu cu. */}
          <p className="name">{guestName || 'Quý khách'}</p>
          <p>Đến dự buổi tiệc chung vui cùng gia đình</p>
        </div>
        <button type="button" onClick={onOpen} className="inv-btn cover-btn">
          Mở Thiệp
        </button>
      </div>
    </section>
  )
}
