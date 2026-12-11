import { useState } from 'react'
import { useInView } from '../hooks/useInView'
import { getErrorMessage, publicApi } from '../lib/api'
import SectionHeading from './SectionHeading'

export default function RsvpForm({ slug, initialName, initialCount }: { slug: string; initialName?: string; initialCount?: number }) {
  const ref = useInView<HTMLDivElement>()
  // Ten + so nguoi duoc moi tu link rieng (?khach=<code>) dien san.
  const [name, setName] = useState(initialName || '')
  const [phone, setPhone] = useState('')
  const [attending, setAttending] = useState('yes')
  const [guestCount, setGuestCount] = useState(Math.min(Math.max(initialCount || 1, 1), 4))
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitted, setSubmitted] = useState<{ name: string; guestCount: number; attending: boolean } | null>(null)
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(''); setSuccess('')
    if (!name.trim()) { setError('Bạn vui lòng cho chúng mình biết họ tên nhé.'); return }
    if (!attending) { setError('Vui lòng chọn bạn có tham dự hay không.'); return }
    const isAttending = attending === 'yes'
    // Chi kiem tra so khach khi tham du; nguoi khong den khong co so khach.
    if (isAttending && (guestCount < 1 || guestCount > 4)) { setError('Số khách phải từ 1 đến 4 người.'); return }
    setLoading(true)
    try {
      // Nguoi khong den gui guestCount = 1 (backend bat buoc >= 1) de khong
      // luu nham so khach cu da chon truoc khi doi sang "khong the den".
      await publicApi.sendRsvp(slug, { guestName: name.trim(), phone: phone.trim() || undefined, attending: isAttending, guestCount: isAttending ? guestCount : 1 })
      setSuccess(isAttending
        ? 'Cảm ơn bạn đã xác nhận! Gia đình rất mong được đón tiếp bạn trong ngày cưới.'
        : 'Cảm ơn bạn đã xác nhận! Hẹn gặp bạn vào dịp khác nhé.')
      setSubmitted({ name: name.trim(), guestCount, attending: isAttending })
      setName(''); setPhone(''); setAttending('yes'); setGuestCount(1)
    } catch (err) {
      setError(getErrorMessage(err, 'Gửi xác nhận thất bại. Vui lòng thử lại sau.'))
    } finally { setLoading(false) }
  }

  return (
    <section id="rsvp" className="inv-section">
      <SectionHeading
        eyebrow="Xác Nhận Tham Dự"
        title="Bạn Sẽ Đến Chứ?"
        script
        subtitle={<>Vui lòng xác nhận trước ngày <strong>20/12/2026</strong> để chúng tôi chuẩn bị đón tiếp chu đáo nhất.</>}
      />
      <div ref={ref} className="fade-in-section">
        {success ? (
          <div className="inv-done">
            <p className="inv-done-big">Cảm ơn bạn!</p>
            <p>{success}</p>
            {submitted && (
              <div className="inv-done-summary">
                <p><b>{submitted.name}</b></p>
                {submitted.attending && (
                  <p>Số khách: {submitted.guestCount === 1 ? 'Chỉ mình tôi' : `${submitted.guestCount} người`}</p>
                )}
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={submit} className="inv-form">
            <div>
              <label className="inv-label" htmlFor="rsvp-name">Họ tên của bạn *</label>
              <input id="rsvp-name" className="inv-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ví dụ: Nguyễn Văn A" />
            </div>
            <div>
              <label className="inv-label" htmlFor="rsvp-phone">Số điện thoại</label>
              <input id="rsvp-phone" className="inv-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="09xx xxx xxx" />
            </div>
            <div>
              <span className="inv-label">Bạn sẽ tham dự?</span>
              <div className="inv-pills">
                <button type="button" aria-pressed={attending === 'yes'} onClick={() => setAttending('yes')} className="inv-pill">✓ Sẽ tham dự</button>
                <button type="button" aria-pressed={attending === 'no'} onClick={() => setAttending('no')} className="inv-pill">Rất tiếc, không thể đến</button>
              </div>
            </div>
            {attending === 'yes' && (
              <div>
                <label className="inv-label" htmlFor="rsvp-count">Số lượng khách đi cùng</label>
                <select id="rsvp-count" className="inv-input" value={guestCount} onChange={(e) => setGuestCount(Number(e.target.value))}>
                  <option value={1}>Chỉ mình tôi</option>
                  <option value={2}>2 người</option>
                  <option value={3}>3 người</option>
                  <option value={4}>4 người</option>
                </select>
              </div>
            )}
            {error && <p className="inv-error">{error}</p>}
            <button type="submit" disabled={loading} className="inv-btn inv-btn-block">{loading ? 'Đang gửi…' : 'Gửi Xác Nhận'}</button>
          </form>
        )}
      </div>
    </section>
  )
}
