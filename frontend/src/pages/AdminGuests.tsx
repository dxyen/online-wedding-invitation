import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { adminApi, getErrorMessage } from '../lib/api'
import type { Guest, Wedding } from '../lib/types'
import LoadingSpinner from '../components/LoadingSpinner'
import { FALLBACK_SLUG, GROOM_SLUG } from '../lib/fallback'

function formatDate(raw?: string): string {
  if (!raw) return ''
  const p = raw.split('-')
  return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : raw
}

// Khach moi + link rieng tung nguoi: moi khach co mot code (?khach=<code>),
// link khong lo ten, mo link thi bia thiep hien dung ten khach do.
// Tach rieng theo ben nha gai / nha trai nhu trang RSVP.
export default function AdminGuests() {
  const [guests, setGuests] = useState<Guest[]>([])
  const [weddings, setWeddings] = useState<Wedding[]>([])
  const [current, setCurrent] = useState<Wedding | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [namesText, setNamesText] = useState('')
  const [adding, setAdding] = useState(false)
  const [search, setSearch] = useState('')
  const [copiedId, setCopiedId] = useState<number | string>('')
  const [copiedAll, setCopiedAll] = useState(false)
  // Anh QR dang xem: tieu de tren the, dong phu, link va ten file khi tai.
  const [qrTarget, setQrTarget] = useState<{ title: string; link: string; fileName: string } | null>(null)
  const [qrImg, setQrImg] = useState('')
  const [copiedImg, setCopiedImg] = useState(false)
  const [qrError, setQrError] = useState('')
  const [canShareImg, setCanShareImg] = useState(false)
  const qrBlobRef = useRef<Blob | null>(null)

  const loadSide = (wedding: Wedding) => {
    setCurrent(wedding)
    setLoading(true)
    setError('')
    adminApi.listGuests(wedding.id)
      .then((data) => setGuests(data))
      .catch((err) => setError(getErrorMessage(err, 'Không tải được danh sách khách mời.')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    adminApi.listWeddings()
      .then((list) => {
        setWeddings(list)
        const first = list.find((w) => w.slug === FALLBACK_SLUG) || list[0]
        if (first) loadSide(first)
        else setLoading(false)
      })
      .catch((err) => { setError(getErrorMessage(err, 'Không tải được danh sách khách mời.')); setLoading(false) })
  }, [])

  const guestLink = (g: Guest) => `${window.location.origin}/w/${current?.slug}?khach=${g.code || ''}`

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Trinh duyet cu / khong co quyen clipboard: dung cach du phong.
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      let ok = false
      try { ok = document.execCommand('copy') } catch { ok = false }
      document.body.removeChild(ta)
      return ok
    }
  }

  const escapeHtml = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

  // Copy link dang chu bam duoc: "Thân mời <tên khách>" (an URL di).
  // Dan vao Gmail/Word/Google Docs se hien chu dep; Zalo/Messenger chi
  // nhan text thuong nen se dan URL goc (gioi han cua cac app do).
  const copyRich = async (html: string, plain: string) => {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/html': new Blob([html], { type: 'text/html' }),
          'text/plain': new Blob([plain], { type: 'text/plain' })
        })
      ])
      return true
    } catch {
      return copyText(plain)
    }
  }

  const guestAnchor = (g: Guest) =>
    `<a href="${escapeHtml(guestLink(g))}">Thân mời ${escapeHtml(g.fullName)}</a>`

  // Loi moi viet lien kem link de dan vao Zalo/Messenger (chi nhan chu thuong).
  const guestMessage = (g: Guest) =>
    `Thân mời ${g.fullName} 💌\n${guestLink(g)}`

  const copyLink = async (g: Guest) => {
    if (await copyRich(guestAnchor(g), guestMessage(g))) {
      setCopiedId(g.id)
      window.setTimeout(() => setCopiedId(''), 1800)
    }
  }

  const copyAll = async () => {
    const html = guests.map(guestAnchor).join('<br>')
    const plain = guests.map((g) => `${g.fullName} — ${guestLink(g)}`).join('\n')
    if (await copyRich(html, plain)) {
      setCopiedAll(true)
      window.setTimeout(() => setCopiedAll(false), 1800)
    }
  }

  const addGuests = async () => {
    if (!current) return
    const names = namesText.split('\n').map((s) => s.trim()).filter(Boolean)
    if (names.length === 0) { setError('Anh nhập ít nhất một tên khách nhé.'); return }
    setAdding(true)
    setError('')
    setNotice('')
    try {
      const created = await adminApi.createGuestsBulk(current.id, names)
      const list = Array.isArray(created) ? created : []
      setGuests((prev) => [...prev, ...list].sort((a, b) => a.fullName.localeCompare(b.fullName, 'vi')))
      setNamesText('')
      setNotice(`Đã thêm ${list.length} khách, mỗi người một link riêng ở danh sách dưới.`)
    } catch (err) {
      setError(getErrorMessage(err, 'Thêm khách thất bại. Vui lòng thử lại.'))
    } finally {
      setAdding(false)
    }
  }

  const removeGuest = async (g: Guest) => {
    if (!window.confirm(`Xóa khách "${g.fullName}"? Link riêng của khách này sẽ không dùng được nữa.`)) return
    try {
      await adminApi.deleteGuest(g.id)
      setGuests((prev) => prev.filter((x) => x.id !== g.id))
    } catch (err) {
      setError(getErrorMessage(err, 'Xóa khách thất bại. Vui lòng thử lại.'))
    }
  }

  // Ve the QR dep de gui/in: ten hai vo chong, ma QR, loi moi theo ten khach.
  useEffect(() => {
    if (!qrTarget) { setQrImg(''); return }
    setQrError('')
    setCopiedImg(false)
    let alive = true
    let objectUrl = ''
    ;(async () => {
      try {
        await document.fonts.load('64px "Dancing Script"')
        await document.fonts.load('54px "Dancing Script"')
      } catch { /* font chua tai xong thi dung font du phong */ }
      const qrCanvas = document.createElement('canvas')
      await QRCode.toCanvas(qrCanvas, qrTarget.link, {
        width: 600,
        margin: 2,
        color: { dark: '#3e2b1d', light: '#ffffff' }
      })
      const W = 900
      const H = 1180
      const canvas = document.createElement('canvas')
      canvas.width = W
      canvas.height = H
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.fillStyle = '#fffaf2'
      ctx.fillRect(0, 0, W, H)
      ctx.strokeStyle = '#c2a077'
      ctx.lineWidth = 3
      ctx.strokeRect(28, 28, W - 56, H - 56)
      ctx.textAlign = 'center'
      ctx.fillStyle = '#8a6a51'
      ctx.font = '600 30px sans-serif'
      ctx.fillText('T H I Ệ P   M Ờ I   C Ư Ớ I', W / 2, 118)
      ctx.fillStyle = '#6f4e37'
      ctx.font = '72px "Dancing Script", cursive'
      // The QR nha trai: ten chu re truoc, co dau sau.
      ctx.fillText(current?.slug === GROOM_SLUG ? 'Xuân Yên & Thanh Trúc' : 'Thanh Trúc & Xuân Yên', W / 2, 208)
      if (current?.weddingDate) {
        const [y, m, d] = current.weddingDate.split('-')
        ctx.fillStyle = '#c2a077'
        ctx.font = '34px sans-serif'
        ctx.fillText(`${d} · ${m} · ${y}`, W / 2, 262)
      }
      // Khung trang quanh QR
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(W / 2 - 320, 300, 640, 640)
      ctx.strokeStyle = '#e7d8c3'
      ctx.lineWidth = 2
      ctx.strokeRect(W / 2 - 320, 300, 640, 640)
      ctx.drawImage(qrCanvas, W / 2 - 300, 320, 600, 600)
      ctx.fillStyle = '#6f4e37'
      ctx.font = '58px "Dancing Script", cursive'
      ctx.fillText(qrTarget.title, W / 2, 1032)
      ctx.fillStyle = '#8a6a51'
      ctx.font = '30px sans-serif'
      ctx.fillText('Quét mã QR để mở thiệp cưới', W / 2, 1096)
      // Tao san Blob + URL tam ngay khi ve xong: luc bam nut tai/copy/chia se
      // phai lam dong bo trong cu cham, dien thoai (nhat la Safari) chan cac
      // thao tac nay neu phai cho xu ly bat dong bo truoc.
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
      if (!alive) return
      if (!blob) { setQrError('Không tạo được ảnh QR. Anh đóng rồi mở lại nhé.'); return }
      qrBlobRef.current = blob
      objectUrl = URL.createObjectURL(blob)
      setQrImg(objectUrl)
      try {
        const file = new File([blob], qrTarget.fileName, { type: 'image/png' })
        setCanShareImg(typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] }))
      } catch { setCanShareImg(false) }
    })().catch(() => { if (alive) setQrError('Không tạo được mã QR. Vui lòng thử lại.') })
    return () => {
      alive = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
      qrBlobRef.current = null
    }
  }, [qrTarget, current])

  const openGuestQr = (g: Guest) =>
    setQrTarget({ title: `Thân mời ${g.fullName}`, link: guestLink(g), fileName: `qr-thiep-${g.code || g.id}.png` })

  const openGeneralQr = () => {
    if (!current) return
    setQrTarget({
      title: 'Trân trọng kính mời',
      link: `${window.location.origin}/w/${current.slug}`,
      fileName: `qr-thiep-chung-${current.slug}.png`
    })
  }

  const downloadQr = () => {
    if (!qrImg || !qrTarget) return
    setQrError('')
    try {
      // qrImg la Blob URL tao san tu truoc, bam la tai ngay trong cu cham.
      const a = document.createElement('a')
      a.href = qrImg
      a.download = qrTarget.fileName
      document.body.appendChild(a)
      a.click()
      a.remove()
    } catch {
      setQrError('Không tải được ảnh QR. Anh nhấn giữ vào ảnh rồi chọn lưu ảnh nhé.')
    }
  }

  const copyQrImage = async () => {
    const blob = qrBlobRef.current
    if (!blob) return
    setQrError('')
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      setCopiedImg(true)
      window.setTimeout(() => setCopiedImg(false), 1800)
    } catch {
      setQrError('Trình duyệt không cho copy ảnh. Anh bấm "Chia sẻ ảnh" hoặc "Tải ảnh QR" nhé.')
    }
  }

  // Tren dien thoai, chia se qua bang chia se cua may (luu anh / gui Zalo)
  // la cach chac an nhat, khong phu thuoc quyen tai file hay clipboard.
  const shareQrImage = async () => {
    const blob = qrBlobRef.current
    if (!blob || !qrTarget) return
    setQrError('')
    try {
      const file = new File([blob], qrTarget.fileName, { type: 'image/png' })
      await navigator.share({ files: [file], title: qrTarget.title })
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return
      setQrError('Không chia sẻ được ảnh. Anh nhấn giữ vào ảnh rồi chọn lưu/chia sẻ nhé.')
    }
  }

  if (loading && guests.length === 0 && weddings.length === 0) return <LoadingSpinner text="Đang tải khách mời…" />
  const sideLabel = (w: Wedding) => w.slug === GROOM_SLUG
    ? `Nhà trai · ${formatDate(w.weddingDate)}`
    : `Nhà gái · ${formatDate(w.weddingDate)}`
  const filtered = guests.filter((g) => g.fullName.toLowerCase().includes(search.trim().toLowerCase()))
  const totalInvited = guests.reduce((s, g) => s + (g.invitedCount || 1), 0)
  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-brown-dark">Khách mời & link riêng</h1>
      <p className="mt-1 text-sm text-brown/70">
        {guests.length} khách · Tổng số người được mời: {totalInvited}. Mỗi khách một link riêng, mở link là bìa thiệp hiện đúng tên khách.
      </p>
      {weddings.length > 1 && (
        <div className="mt-4 flex gap-2">
          {weddings.map((w) => (
            <button
              key={w.slug}
              type="button"
              onClick={() => loadSide(w)}
              className={`rounded-full px-4 py-2 text-sm font-medium ${current?.slug === w.slug ? 'bg-brown text-cream' : 'text-brown hover:bg-cream-dark'}`}
            >
              {sideLabel(w)}
            </button>
          ))}
        </div>
      )}
      {error && <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">{error}</p>}
      {notice && <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}

      <div className="card mt-6 p-4">
        <label className="label" htmlFor="guest-names">Thêm khách (mỗi dòng một người)</label>
        <textarea
          id="guest-names"
          className="input mt-1 min-h-32 w-full"
          value={namesText}
          onChange={(e) => setNamesText(e.target.value)}
          placeholder={'Anh Tuấn\nGia đình chị Lan | 4\nCô Năm'}
        />
        <p className="mt-1 text-xs text-brown/60">
          Mời cả gia đình thì thêm <b>| số người</b> ở cuối dòng, ví dụ: <i>Gia đình chị Lan | 4</i>. Không ghi thì mặc định 1 người.
        </p>
        <button type="button" onClick={addGuests} disabled={adding} className="btn-gold mt-3 disabled:opacity-60">
          {adding ? 'Đang tạo link…' : 'Thêm khách & tạo link'}
        </button>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <input
          className="input max-w-xs"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm khách…"
        />
        <button type="button" onClick={copyAll} disabled={guests.length === 0} className="rounded-full border border-brown/30 px-4 py-2 text-sm text-brown hover:bg-cream-dark disabled:opacity-50">
          {copiedAll ? 'Đã copy tất cả ✓' : 'Copy tất cả link'}
        </button>
        <button type="button" onClick={openGeneralQr} disabled={!current} className="rounded-full border border-brown/30 px-4 py-2 text-sm text-brown hover:bg-cream-dark disabled:opacity-50">
          QR thiệp chung
        </button>
        {loading && <span className="text-sm text-brown/70">Đang tải…</span>}
      </div>
      <p className="mt-2 text-xs text-brown/60">
        Copy link rồi dán vào Zalo/Messenger sẽ ra sẵn lời mời <i>“Thân mời tên khách 💌…”</i> kèm link.
        Dán vào Gmail, Word, Teams… sẽ hiện chữ <i>“Thân mời tên khách”</i> bấm được, không lộ URL.
      </p>

      <div className="card mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-brown/10 text-brown/70">
              <th className="px-4 py-3 font-medium">Tên khách</th>
              <th className="px-4 py-3 font-medium">Số người</th>
              <th className="px-4 py-3 font-medium">Link riêng</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((g) => (
              <tr key={g.id} className="border-b border-brown/5">
                <td className="px-4 py-3 font-medium text-brown-dark">{g.fullName}</td>
                <td className="px-4 py-3">{g.invitedCount}</td>
                <td className="max-w-64 truncate px-4 py-3 text-brown/70" title={guestLink(g)}>{guestLink(g)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <button type="button" onClick={() => copyLink(g)} className="rounded-full border border-brown/30 px-3 py-1 text-xs text-brown hover:bg-cream-dark">
                    {copiedId === g.id ? 'Đã copy ✓' : 'Copy link'}
                  </button>
                  <button type="button" onClick={() => openGuestQr(g)} className="ml-2 rounded-full border border-brown/30 px-3 py-1 text-xs text-brown hover:bg-cream-dark">
                    Mã QR
                  </button>
                  <button type="button" onClick={() => removeGuest(g)} className="ml-2 rounded-full border border-red-200 px-3 py-1 text-xs text-red-600 hover:bg-red-50">
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-brown/60">
                  {guests.length === 0 ? 'Chưa có khách nào. Thêm danh sách ở khung trên nhé.' : 'Không tìm thấy khách nào khớp.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {qrTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
          onClick={() => setQrTarget(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Mã QR thiệp cưới"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
            {qrImg ? (
              <img src={qrImg} alt={`Mã QR ${qrTarget.title}`} className="w-full rounded-xl" />
            ) : (
              <p className="py-16 text-center text-sm text-brown/70">Đang tạo mã QR…</p>
            )}
            <p className="mt-3 break-all text-center text-xs text-brown/60">{qrTarget.link}</p>
            {qrError && <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-center text-sm text-amber-800">{qrError}</p>}
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {canShareImg && (
                <button type="button" onClick={shareQrImage} disabled={!qrImg} className="btn-gold disabled:opacity-60">
                  Chia sẻ ảnh
                </button>
              )}
              <button type="button" onClick={downloadQr} disabled={!qrImg} className="btn-gold disabled:opacity-60">
                Tải ảnh QR
              </button>
              <button type="button" onClick={copyQrImage} disabled={!qrImg} className="rounded-full border border-brown/30 px-4 py-2 text-sm text-brown hover:bg-cream-dark disabled:opacity-50">
                {copiedImg ? 'Đã copy ảnh ✓' : 'Copy ảnh'}
              </button>
              <button type="button" onClick={() => setQrTarget(null)} className="rounded-full border border-brown/30 px-4 py-2 text-sm text-brown hover:bg-cream-dark">
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
