import { useEffect, useState } from 'react'
import { adminApi, getErrorMessage } from '../lib/api'
import type { Rsvp, Wedding } from '../lib/types'
import DataTable from '../components/admin/DataTable'
import LoadingSpinner from '../components/LoadingSpinner'
import { FALLBACK_SLUG, GROOM_SLUG } from '../lib/fallback'

function formatDate(raw?: string): string {
  if (!raw) return ''
  const p = raw.split('-')
  return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : raw
}

// Xac nhan tham du TACH RIENG theo ben: nha gai / nha trai (moi ben la mot
// dam cuoi rieng, RSVP luu theo weddingId). Mac dinh mo ben nha gai.
export default function AdminRsvps() {
  const [rows, setRows] = useState<Rsvp[]>([])
  const [weddings, setWeddings] = useState<Wedding[]>([])
  const [side, setSide] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadSide = (wedding: Wedding) => {
    setSide(wedding.slug)
    setLoading(true)
    adminApi.listRsvps(wedding.id)
      .then((data) => setRows(data as Rsvp[]))
      .catch((err) => setError(getErrorMessage(err, 'Không tải được danh sách RSVP.')))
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
      .catch((err) => { setError(getErrorMessage(err, 'Không tải được danh sách RSVP.')); setLoading(false) })
  }, [])

  if (loading && rows.length === 0 && weddings.length === 0) return <LoadingSpinner text="Đang tải RSVP…" />
  const attending = rows.filter((r) => r.attending).reduce((s, r) => s + (r.guestCount || 1), 0)
  const sideLabel = (w: Wedding) => w.slug === GROOM_SLUG
    ? `Nhà trai · ${formatDate(w.weddingDate)}`
    : `Nhà gái · ${formatDate(w.weddingDate)}`
  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-brown-dark">Xác nhận tham dự (RSVP)</h1>
      <p className="mt-1 text-sm text-brown/70">{rows.length} xác nhận · Tổng số khách tham dự dự kiến: {attending} người</p>
      {weddings.length > 1 && (
        <div className="mt-4 flex gap-2">
          {weddings.map((w) => (
            <button
              key={w.slug}
              type="button"
              onClick={() => loadSide(w)}
              className={`rounded-full px-4 py-2 text-sm font-medium ${side === w.slug ? 'bg-brown text-cream' : 'text-brown hover:bg-cream-dark'}`}
            >
              {sideLabel(w)}
            </button>
          ))}
        </div>
      )}
      {error && <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">{error}</p>}
      {loading && <p className="mt-4 text-sm text-brown/70">Đang tải…</p>}
      <div className="card mt-6">
        <DataTable<Rsvp>
          rows={rows}
          columns={[
            { key: 'name', label: 'Tên', render: (r) => r.guestName },
            { key: 'phone', label: 'Điện thoại', render: (r) => r.phone || '—' },
            { key: 'att', label: 'Tham dự', render: (r) => (r.attending ? '✅ Có' : '❌ Không') },
            { key: 'count', label: 'Số khách', render: (r) => String(r.guestCount) },
            { key: 'msg', label: 'Lời nhắn', render: (r) => r.message || '—' },
            { key: 'at', label: 'Ngày gửi', render: (r) => r.createdAt || '—' }
          ]}
        />
      </div>
    </div>
  )
}
