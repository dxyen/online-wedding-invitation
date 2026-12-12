import { useEffect, useState } from 'react'
import { useInView } from '../hooks/useInView'
import { getErrorMessage, publicApi } from '../lib/api'
import type { Wish } from '../lib/types'
import SectionHeading from './SectionHeading'

function formatWishDate(raw?: string): string {
  if (!raw) return ''
  const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})/)
  return m ? `${m[3]}/${m[2]}/${m[1]}` : raw
}

export default function WishBook({ slug, wishes, onSent, groomFirst = false }: { slug: string; wishes: Wish[]; onSent?: () => void; groomFirst?: boolean }) {
  const ref = useInView<HTMLDivElement>()
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showAll, setShowAll] = useState(false)

  useEffect(() => {
    if (!showAll) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setShowAll(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [showAll])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(''); setSent(false)
    if (!name.trim() || !message.trim()) { setError('Bạn vui lòng điền tên và lời chúc nhé.'); return }
    setLoading(true)
    try {
      await publicApi.sendWish(slug, { senderName: name.trim(), message: message.trim() })
      setSent(true)
      setName(''); setMessage('')
      onSent?.()
    } catch (err) {
      setError(getErrorMessage(err, 'Gửi lời chúc thất bại. Vui lòng thử lại sau.'))
    } finally { setLoading(false) }
  }

  const renderWish = (w: Wish, i: number) => (
    <article key={w.id ?? i} className="wish">
      <div className="wish-who">
        <b>{w.guestName || w.senderName}</b>
        {w.createdAt && <time>{formatWishDate(w.createdAt)}</time>}
      </div>
      <p>“{w.message}”</p>
    </article>
  )

  return (
    <section id="wishes" className="inv-section">
      <SectionHeading eyebrow="Sổ Lưu Bút" title="Lời Chúc Từ Bạn Bè" script />
      <div ref={ref} className="fade-in-section">
        <div className="wishes">
          {wishes.slice(0, 6).map(renderWish)}
          {wishes.length === 0 && <p className="count-note">Chưa có lời chúc nào. Hãy là người đầu tiên gửi lời chúc nhé!</p>}
        </div>
        {wishes.length > 6 && (
          <button type="button" className="wish-more" onClick={() => setShowAll(true)}>
            Xem thêm {wishes.length - 6} lời chúc nữa
          </button>
        )}
        <form onSubmit={submit} className="inv-form">
          <div>
            <label className="inv-label" htmlFor="wish-name">Tên của bạn *</label>
            <input id="wish-name" className="inv-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ví dụ: Khánh Linh" />
          </div>
          <div>
            <label className="inv-label" htmlFor="wish-msg">Lời chúc *</label>
            <textarea id="wish-msg" className="inv-input" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Viết lời chúc hạnh phúc…" />
          </div>
          {error && <p className="inv-error">{error}</p>}
          {sent && (
            <div className="inv-done">
              <svg className="inv-done-heart" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="#f06292" />
              </svg>
              <p className="inv-done-big">Cảm ơn quý khách đã gửi lời chúc đến {groomFirst ? 'Yên và Trúc' : 'Trúc và Yên'}</p>
            </div>
          )}
          <button type="submit" disabled={loading} className="inv-btn inv-btn-block">{loading ? 'Đang gửi…' : 'Gửi Lời Chúc'}</button>
        </form>
      </div>
      {showAll && (
        <div className="wish-modal" onClick={() => setShowAll(false)} role="dialog" aria-label="Tất cả lời chúc">
          <div className="wish-panel" onClick={(e) => e.stopPropagation()}>
            <div className="wish-panel-head">
              <h3>Tất cả lời chúc ({wishes.length})</h3>
              <button type="button" onClick={() => setShowAll(false)} className="wish-panel-close" aria-label="Đóng">✕</button>
            </div>
            <div className="wishes">
              {wishes.map(renderWish)}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
